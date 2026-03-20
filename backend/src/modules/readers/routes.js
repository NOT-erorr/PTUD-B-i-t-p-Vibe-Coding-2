const { Router } = require('express');
const readerController = require('./controller');
const validate = require('../../middleware/validate');
const { createReaderSchema, updateReaderSchema } = require('./validation');
const { authenticate } = require('../../middleware/auth');

const router = Router();

router.use(authenticate);

router.get('/', readerController.getAll);
router.get('/:id', readerController.getById);
router.post('/', validate(createReaderSchema), readerController.create);
router.put('/:id', validate(updateReaderSchema), readerController.update);
router.delete('/:id', readerController.delete);

module.exports = router;
