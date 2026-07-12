import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Mail, LockKeyhole } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { AuthFormField } from '../../components/auth/AuthFormField'
import { Button } from '../../components/ui/button'
import { useAuth } from '../../contexts/auth-context'
import type { AuthUser } from '../../types/auth'

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

type LoginFormValues = z.infer<typeof loginSchema>

export function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [submitState, setSubmitState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [feedback, setFeedback] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitState('loading')
    setFeedback('')

    await new Promise((resolve) => setTimeout(resolve, 900))

    const mockUser: AuthUser = {
      id: 'usr-1',
      name: values.email.includes('admin') ? 'Ava Carter' : 'Luis Moreno',
      email: values.email,
      role: values.email.includes('admin') ? 'Admin' : 'Technician',
      avatar: values.email.includes('admin') ? 'AC' : 'LM',
    }

    login(mockUser)
    setSubmitState('success')
    setFeedback('Welcome back. Redirecting to the dashboard...')
    setTimeout(() => navigate('/'), 700)
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to access your maintenance workspace.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <AuthFormField
          label="Email"
          type="email"
          icon={<Mail size={16} />}
          placeholder="you@maintainiq.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <AuthFormField
          label="Password"
          type="password"
          icon={<LockKeyhole size={16} />}
          placeholder="Enter your password"
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="flex items-center justify-between text-sm">
          <Link to="/forgot-password" className="text-cyan-700 hover:text-cyan-800">
            Forgot password?
          </Link>
          <Link to="/register" className="text-slate-600 hover:text-slate-800">
            Create account
          </Link>
        </div>

        {feedback ? (
          <div className={`rounded-2xl px-4 py-3 text-sm ${submitState === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
            {feedback}
          </div>
        ) : null}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>
    </AuthLayout>
  )
}
