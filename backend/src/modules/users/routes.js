const { Router } = require('express');
const userController = require('./controller');
const validate = require('../../middleware/validate');
const { createUserSchema, updateUserSchema } = require('./validation');
const { authenticate, authorize } = require('../../middleware/auth');

const router = Router();

// All user routes require ADMIN role
router.use(authenticate, authorize('ADMIN'));

router.get('/', userController.getAll);
router.get('/:id', userController.getById);
router.post('/', validate(createUserSchema), userController.create);
router.put('/:id', validate(updateUserSchema), userController.update);
router.delete('/:id', userController.delete);

module.exports = router;
