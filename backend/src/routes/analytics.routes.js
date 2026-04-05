const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const analyticsController = require('../controllers/analytics.controller');

router.use(authMiddleware);
router.use(roleMiddleware('responder', 'admin'));

router.get('/stats', analyticsController.getStats);
router.get('/incidents-by-type', analyticsController.getIncidentsByType);
router.get('/response-times', analyticsController.getResponseTimes);

module.exports = router;
