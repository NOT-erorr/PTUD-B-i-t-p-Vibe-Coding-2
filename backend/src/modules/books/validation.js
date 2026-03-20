const { z } = require('zod');

// Category schemas
const createCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required'),
});

const updateCategorySchema = z.object({
  name: z.string().min(1).optional(),
});

// Book title schemas
const createBookTitleSchema = z.object({
  name: z.string().min(1, 'Book name is required'),
  author: z.string().min(1, 'Author is required'),
  publisher: z.string().min(1, 'Publisher is required'),
  pages: z.number().int().positive('Pages must be a positive integer'),
  size: z.string().optional(),
  categoryId: z.number().int().positive('Category ID is required'),
});

const updateBookTitleSchema = z.object({
  name: z.string().min(1).optional(),
  author: z.string().min(1).optional(),
  publisher: z.string().min(1).optional(),
  pages: z.number().int().positive().optional(),
  size: z.string().optional(),
  categoryId: z.number().int().positive().optional(),
});

// Book copy schemas
const createBookCopySchema = z.object({
  bookTitleId: z.number().int().positive('Book title ID is required'),
});

const updateBookCopyStatusSchema = z.object({
  status: z.enum(['AVAILABLE', 'BORROWED', 'DAMAGED']),
});

module.exports = {
  createCategorySchema,
  updateCategorySchema,
  createBookTitleSchema,
  updateBookTitleSchema,
  createBookCopySchema,
  updateBookCopyStatusSchema,
};
