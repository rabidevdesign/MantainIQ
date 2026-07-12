import { createTransport, type SentMessageInfo, type Transporter } from 'nodemailer'
import { logger } from '../utils/logger'

export type EmailTemplateType = 'issue-assigned' | 'issue-resolved' | 'maintenance-reminder' | 'forgot-password' | 'reset-password'

export interface EmailPayload {
  to: string
  subject: string
  html: string
  text?: string
}

interface MailerConfig {
  host: string
  port: number
  secure: boolean
  user: string
  pass: string
  from: string
}

interface QueueItem {
  id: string
  payload: EmailPayload
  retries: number
}

const queue: QueueItem[] = []
let transporter: Transporter | null = null

function getMailerConfig(): MailerConfig | null {
  const host = process.env.SMTP_HOST?.trim()
  const port = Number(process.env.SMTP_PORT ?? '587')
  const user = process.env.SMTP_USER?.trim() ?? ''
  const pass = process.env.SMTP_PASS?.trim() ?? ''
  const from = process.env.SMTP_FROM?.trim() ?? 'no-reply@maintainiq.local'

  if (!host || !user || !pass) {
    return null
  }

  return { host, port, secure: port === 465, user, pass, from }
}

function ensureTransport() {
  if (transporter) return transporter

  const config = getMailerConfig()
  if (!config) {
    transporter = createTransport({
      jsonTransport: true,
    })
    return transporter
  }

  transporter = createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  })

  return transporter
}

function baseHtml(title: string, body: string, ctaLabel = 'View update', ctaUrl = 'https://maintainiq.local') {
  return `<!doctype html>
  <html lang="en">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>${title}</title>
    </head>
    <body style="margin:0;padding:0;background:#f4f7fb;font-family:Arial,sans-serif;color:#14213d;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f4f7fb;padding:24px 0;">
        <tr>
          <td align="center">
            <table role="presentation" width="640" cellspacing="0" cellpadding="0" border="0" style="max-width:640px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 10px 30px rgba(20,33,61,0.08);">
              <tr>
                <td style="background:linear-gradient(135deg,#2563eb,#0f766e);padding:28px 32px;color:#ffffff;">
                  <h1 style="margin:0;font-size:24px;">${title}</h1>
                  <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">MaintainIQ operations center</p>
                </td>
              </tr>
              <tr>
                <td style="padding:32px;">
                  <p style="margin:0 0 16px;font-size:16px;line-height:1.6;">${body}</p>
                  <p style="margin:24px 0 0;">
                    <a href="${ctaUrl}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;padding:12px 18px;border-radius:999px;font-weight:600;">${ctaLabel}</a>
                  </p>
                </td>
              </tr>
              <tr>
                <td style="padding:0 32px 32px;color:#64748b;font-size:12px;line-height:1.5;">
                  This message was sent by MaintainIQ. If you believe this was sent in error, please ignore it.
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>`
}

export function getEmailTemplateId(type: EmailTemplateType): string {
  switch (type) {
    case 'issue-assigned':
      return 'issue-assigned'
    case 'issue-resolved':
      return 'issue-resolved'
    case 'maintenance-reminder':
      return 'maintenance-reminder'
    case 'forgot-password':
      return 'forgot-password'
    case 'reset-password':
      return 'reset-password'
    default:
      return 'general'
  }
}

export function buildEmailTemplate(type: EmailTemplateType, data: Record<string, string | undefined>) {
  switch (type) {
    case 'issue-assigned': {
      const recipientName = data.recipientName ?? 'there'
      const issueNumber = data.issueNumber ?? 'N/A'
      const issueTitle = data.issueTitle ?? 'your issue'
      const ctaUrl = data.actionUrl ?? 'https://maintainiq.local/issues'
      return baseHtml('Issue Assigned', `${recipientName}, a new issue has been assigned to you. <strong>${issueNumber}</strong> — ${issueTitle}.`, 'Open issue', ctaUrl)
    }
    case 'issue-resolved': {
      const recipientName = data.recipientName ?? 'there'
      const issueNumber = data.issueNumber ?? 'N/A'
      const ctaUrl = data.actionUrl ?? 'https://maintainiq.local/issues'
      return baseHtml('Issue Resolved', `${recipientName}, issue <strong>${issueNumber}</strong> has been resolved successfully.`, 'View details', ctaUrl)
    }
    case 'maintenance-reminder': {
      const recipientName = data.recipientName ?? 'there'
      const assetName = data.assetName ?? 'your asset'
      const ctaUrl = data.actionUrl ?? 'https://maintainiq.local/maintenance'
      return baseHtml('Maintenance Reminder', `${recipientName}, this is a reminder that ${assetName} is due for maintenance.`, 'Review maintenance', ctaUrl)
    }
    case 'forgot-password': {
      const recipientName = data.recipientName ?? 'there'
      const resetUrl = data.actionUrl ?? 'https://maintainiq.local/reset-password'
      return baseHtml('Forgot Password', `${recipientName}, we received a request to reset your password. Use the secure link below to continue.`, 'Reset password', resetUrl)
    }
    case 'reset-password': {
      const recipientName = data.recipientName ?? 'there'
      return baseHtml('Password Reset Successful', `${recipientName}, your password was reset successfully. If this wasn’t you, please contact support immediately.`, 'Sign in', 'https://maintainiq.local/login')
    }
    default:
      return baseHtml('MaintainIQ Update', 'A new update is available for your account.', 'View update', 'https://maintainiq.local')
  }
}

function createQueueItem(payload: EmailPayload): QueueItem {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    payload,
    retries: 0,
  }
}

async function deliverQueuedEmail(item: QueueItem): Promise<void> {
  const transport = ensureTransport()
  const info = await transport.sendMail({
    from: process.env.SMTP_FROM ?? 'no-reply@maintainiq.local',
    to: item.payload.to,
    subject: item.payload.subject,
    text: item.payload.text ?? 'MaintainIQ notification',
    html: item.payload.html,
  }) as SentMessageInfo

  logger.info('Email delivered', { messageId: info.messageId, to: item.payload.to })
}

export const emailService = {
  async enqueue(payload: EmailPayload): Promise<string> {
    const item = createQueueItem(payload)
    queue.push(item)
    void this.processQueue().catch((error) => {
      logger.error('Email queue processing failed', { error: error instanceof Error ? error.message : String(error) })
    })
    return item.id
  },

  async processQueue(): Promise<void> {
    while (queue.length > 0) {
      const item = queue.shift()
      if (!item) break

      try {
        await deliverQueuedEmail(item)
      } catch (error) {
        const nextRetries = item.retries + 1
        if (nextRetries <= 3) {
          logger.warn('Email delivery failed; retrying', { retries: nextRetries, to: item.payload.to, error: error instanceof Error ? error.message : String(error) })
          item.retries = nextRetries
          queue.push(item)
        } else {
          logger.error('Email delivery failed permanently', { to: item.payload.to, error: error instanceof Error ? error.message : String(error) })
        }
      }
    }
  },

  async send(payload: EmailPayload): Promise<void> {
    await deliverQueuedEmail(createQueueItem(payload))
  },

  async sendTemplated(type: EmailTemplateType, to: string, data: Record<string, string | undefined>): Promise<void> {
    const payload: EmailPayload = {
      to,
      subject: `${getEmailTemplateId(type).replace(/-/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())}`,
      html: buildEmailTemplate(type, data),
      text: 'MaintainIQ notification',
    }
    await this.enqueue(payload)
  },
}
