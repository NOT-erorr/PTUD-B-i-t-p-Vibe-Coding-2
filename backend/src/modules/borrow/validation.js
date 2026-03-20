const { z } = require('zod');

const createBorrowSchema = z.object({
  readerId: z.number().int().positive('Reader ID is required'),
  copyId: z.number().int().positive('Book copy ID is required'),
});

const returnBorrowSchema = z.object({
  copyStatus: z.enum(['AVAILABLE', 'DAMAGED']).optional().default('AVAILABLE'),
});

module.exports = { createBorrowSchema, returnBorrowSchema };
