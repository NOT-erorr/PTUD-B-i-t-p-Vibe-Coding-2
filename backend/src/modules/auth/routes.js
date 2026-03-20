const { Router } = require('express');
const authController = require('./controller');
const validate = require('../../middleware/validate');
const { loginSchema } = require('./validation');
const { authenticate } = require('../../middleware/auth');

const router = Router();

router.post('/login', validate(loginSchema), authController.login);
router.get('/me', authenticate, authController.me);

module.exports = router;
