import { body } from 'express-validator'

export const nameValidator = body('name').trim().notEmpty().withMessage('Name is required')
export const emailValidator = body('email').isEmail().withMessage('A valid email is required')
export const passwordValidator = body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
export const roleValidator = body('role')
  .optional()
  .isIn(['Admin', 'Technician', 'Supervisor'])
  .withMessage('Role must be Admin, Technician, or Supervisor')
export const resetTokenValidator = body('token').trim().notEmpty().withMessage('Reset token is required')
