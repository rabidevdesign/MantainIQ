import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Mail } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { AuthFormField } from '../../components/auth/AuthFormField'
import { Button } from '../../components/ui/button'

const forgotSchema = z.object({
  email: z.string().email('Please enter a valid email'),
})

type ForgotFormValues = z.infer<typeof forgotSchema>

export function ForgotPasswordPage() {
  const [feedback, setFeedback] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotFormValues>({ resolver: zodResolver(forgotSchema) })

  const onSubmit = async (values: ForgotFormValues) => {
    setFeedback('')
    await new Promise((resolve) => setTimeout(resolve, 900))
    setFeedback(`A reset link has been prepared for ${values.email}.`)
  }

  return (
    <AuthLayout title="Forgot password" subtitle="Enter your email and we’ll guide you through a secure reset.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <AuthFormField
          label="Email"
          type="email"
          icon={<Mail size={16} />}
          placeholder="you@maintainiq.com"
          error={errors.email?.message}
          {...register('email')}
        />

        {feedback ? <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{feedback}</div> : null}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {isSubmitting ? 'Preparing reset...' : 'Send reset link'}
        </Button>

        <p className="text-center text-sm text-slate-600">
          <Link to="/login" className="font-medium text-cyan-700 hover:text-cyan-800">
            Back to login
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
