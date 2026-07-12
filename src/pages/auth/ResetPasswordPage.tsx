import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, LockKeyhole } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { AuthFormField } from '../../components/auth/AuthFormField'
import { Button } from '../../components/ui/button'

const resetSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(8, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

type ResetFormValues = z.infer<typeof resetSchema>

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [feedback, setFeedback] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetFormValues>({ resolver: zodResolver(resetSchema) })

  const onSubmit = async () => {
    setFeedback('')
    await new Promise((resolve) => setTimeout(resolve, 900))
    setFeedback('Password updated successfully. Redirecting to sign in...')
    setTimeout(() => navigate('/login'), 800)
  }

  return (
    <AuthLayout title="Reset your password" subtitle="Choose a fresh password for your account.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <AuthFormField
          label="New password"
          type="password"
          icon={<LockKeyhole size={16} />}
          placeholder="Create a new password"
          error={errors.password?.message}
          {...register('password')}
        />
        <AuthFormField
          label="Confirm password"
          type="password"
          icon={<LockKeyhole size={16} />}
          placeholder="Repeat your password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        {feedback ? <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{feedback}</div> : null}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {isSubmitting ? 'Updating password...' : 'Reset password'}
        </Button>

        <p className="text-center text-sm text-slate-600">
          <Link to="/login" className="font-medium text-cyan-700 hover:text-cyan-800">
            Return to login
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
