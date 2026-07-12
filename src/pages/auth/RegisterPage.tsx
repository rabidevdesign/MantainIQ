import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Mail, LockKeyhole, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { AuthFormField } from '../../components/auth/AuthFormField'
import { Button } from '../../components/ui/button'
import { useAuth } from '../../contexts/auth-context'
import type { AuthUser, UserRole } from '../../types/auth'

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(8, 'Please confirm your password'),
    role: z.enum(['Admin', 'Technician']),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

type RegisterFormValues = z.infer<typeof registerSchema>

export function RegisterPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [feedback, setFeedback] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema), defaultValues: { role: 'Technician' } })

  const onSubmit = async (values: RegisterFormValues) => {
    setFeedback('')
    await new Promise((resolve) => setTimeout(resolve, 900))
    const user: AuthUser = {
      id: crypto.randomUUID(),
      name: values.name,
      email: values.email,
      role: values.role as UserRole,
      avatar: values.name.slice(0, 2).toUpperCase(),
    }
    login(user)
    setFeedback('Account created successfully. Redirecting...')
    setTimeout(() => navigate('/'), 700)
  }

  return (
    <AuthLayout title="Create your account" subtitle="Register as an admin or technician to start managing assets.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <AuthFormField
          label="Full name"
          icon={<UserRound size={16} />}
          placeholder="Jordan Lee"
          error={errors.name?.message}
          {...register('name')}
        />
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
          placeholder="Create a strong password"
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

        <label className="block space-y-2 text-sm font-medium text-slate-700">
          <span>Role</span>
          <select
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-500/20"
            {...register('role')}
          >
            <option value="Technician">Technician</option>
            <option value="Admin">Admin</option>
          </select>
          {errors.role?.message ? <p className="text-sm text-rose-600">{errors.role.message}</p> : null}
        </label>

        {feedback ? <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{feedback}</div> : null}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </Button>

        <p className="text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-cyan-700 hover:text-cyan-800">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
