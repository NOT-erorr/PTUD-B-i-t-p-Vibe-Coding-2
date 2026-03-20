const { Router } = require('express');
const borrowController = require('./controller');
const validate = require('../../middleware/validate');
const { createBorrowSchema, returnBorrowSchema } = require('./validation');
const { authenticate } = require('../../middleware/auth');

const router = Router();

router.use(authenticate);

router.get('/', borrowController.getAll);
router.get('/:id', borrowController.getById);
router.post('/', validate(createBorrowSchema), borrowController.borrow);
router.put('/:id/return', validate(returnBorrowSchema), borrowController.returnBook);

module.exports = router;
