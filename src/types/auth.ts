export type UserRole = 'Admin' | 'Technician'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  avatar: string
}

export interface AuthFormValues {
  name?: string
  email: string
  password: string
  confirmPassword?: string
}
