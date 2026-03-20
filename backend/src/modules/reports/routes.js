const { Router } = require('express');
const reportController = require('./controller');
const { authenticate } = require('../../middleware/auth');

const router = Router();

router.use(authenticate);

router.get('/top-borrowed', reportController.getTopBorrowed);
router.get('/unreturned', reportController.getUnreturned);
router.get('/dashboard', reportController.getDashboard);

module.exports = router;
