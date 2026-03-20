const { z } = require('zod');

const createReaderSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  className: z.string().min(1, 'Class is required'),
  dob: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid date format' }),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
});

const updateReaderSchema = z.object({
  fullName: z.string().min(2).optional(),
  className: z.string().min(1).optional(),
  dob: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid date format' }).optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
});

module.exports = { createReaderSchema, updateReaderSchema };
