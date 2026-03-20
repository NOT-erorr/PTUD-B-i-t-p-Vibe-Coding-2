const { Router } = require('express');
const bookController = require('./controller');
const validate = require('../../middleware/validate');
const {
  createCategorySchema,
  updateCategorySchema,
  createBookTitleSchema,
  updateBookTitleSchema,
  createBookCopySchema,
  updateBookCopyStatusSchema,
} = require('./validation');
const { authenticate } = require('../../middleware/auth');

const router = Router();

router.use(authenticate);

// Category routes
router.get('/categories', bookController.getAllCategories);
router.get('/categories/:id', bookController.getCategoryById);
router.post('/categories', validate(createCategorySchema), bookController.createCategory);
router.put('/categories/:id', validate(updateCategorySchema), bookController.updateCategory);
router.delete('/categories/:id', bookController.deleteCategory);

// Book title routes
router.get('/titles', bookController.getAllBookTitles);
router.get('/titles/:id', bookController.getBookTitleById);
router.post('/titles', validate(createBookTitleSchema), bookController.createBookTitle);
router.put('/titles/:id', validate(updateBookTitleSchema), bookController.updateBookTitle);
router.delete('/titles/:id', bookController.deleteBookTitle);

// Book copy routes
router.post('/copies', validate(createBookCopySchema), bookController.createBookCopy);
router.put('/copies/:id/status', validate(updateBookCopyStatusSchema), bookController.updateBookCopyStatus);
router.delete('/copies/:id', bookController.deleteBookCopy);

module.exports = router;
