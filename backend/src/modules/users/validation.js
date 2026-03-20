const { z } = require('zod');

const createUserSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  role: z.enum(['ADMIN', 'LIBRARIAN']).optional().default('LIBRARIAN'),
});

const updateUserSchema = z.object({
  username: z.string().min(3).optional(),
  password: z.string().min(6).optional(),
  fullName: z.string().min(2).optional(),
  role: z.enum(['ADMIN', 'LIBRARIAN']).optional(),
});

module.exports = { createUserSchema, updateUserSchema };
