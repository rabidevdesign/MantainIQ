import { Copy, Download, ExternalLink, Printer, QrCode as QrIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import type { AssetRecord } from '../../types/asset'

interface QRCodeCardProps {
  asset: AssetRecord
}

export function QRCodeCard({ asset }: QRCodeCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState('')

  useEffect(() => {
    QRCode.toDataURL(asset.code, { width: 220, margin: 1 }).then((url: string) => setQrDataUrl(url))
  }, [asset.code])

  const publicUrl = `https://maintainiq.app/assets/${asset.code}`

  const handleCopy = async () => {
    await navigator.clipboard.writeText(publicUrl)
  }

  const handleDownload = () => {
    const link = document.createElement('a')
    link.href = qrDataUrl
    link.download = `${asset.code}.png`
    link.click()
  }

  const handlePrint = () => {
    const printWindow = window.open('', '_blank', 'width=700,height=900')
    if (!printWindow) return

    printWindow.document.write(`
      <html>
        <head><title>${asset.name} Label</title></head>
        <body style="font-family: Arial, sans-serif; padding: 24px;">
          <div style="border: 1px solid #cbd5e1; border-radius: 16px; padding: 24px; max-width: 420px; margin: auto;">
            <h2 style="margin: 0 0 8px; font-size: 22px;">${asset.name}</h2>
            <p style="margin: 0 0 16px; color: #475569;">${asset.category} • ${asset.location}</p>
            <p style="margin: 0 0 8px;"><strong>Organization:</strong> MaintainIQ</p>
            <p style="margin: 0 0 8px;"><strong>Asset Code:</strong> ${asset.code}</p>
            <p style="margin: 0 0 8px;"><strong>Location:</strong> ${asset.location}</p>
            <p style="margin: 0 0 8px;"><strong>Assigned Technician:</strong> ${asset.assignedTechnician}</p>
            <img src="${qrDataUrl}" alt="QR code" style="width:220px; margin: 16px 0;" />
            <p style="margin: 8px 0 0; font-size: 13px; color: #64748b;">Scan instructions: Open the public asset page or scan with the maintenance app.</p>
          </div>
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.focus()
    printWindow.print()
  }

  return (
    <div className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-cyan-100 p-3 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300">
          <QrIcon size={18} />
        </div>
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">QR preview</p>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{asset.name}</h3>
        </div>
      </div>

      <div className="mt-5 flex flex-col items-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-950/60">
        {qrDataUrl ? <img src={qrDataUrl} alt="Asset QR code" className="h-56 w-56 rounded-2xl" /> : null}
        <p className="mt-4 text-center text-sm text-slate-600 dark:text-slate-300">{asset.code}</p>
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        <button onClick={handleDownload} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200">
          <Download size={15} /> Download QR
        </button>
        <button onClick={handleCopy} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200">
          <Copy size={15} /> Copy public URL
        </button>
        <a href={publicUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200">
          <ExternalLink size={15} /> Open public page
        </a>
        <button onClick={handlePrint} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200">
          <Printer size={15} /> Print asset label
        </button>
      </div>
    </div>
  )
}
