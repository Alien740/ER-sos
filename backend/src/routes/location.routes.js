const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const locationController = require('../controllers/location.controller');

// All routes require authentication
router.use(authMiddleware);

router.post('/update', locationController.updateLocation);
router.get('/:userId', locationController.getCurrentLocation);
router.get('/history/:userId', locationController.getLocationHistory);
router.post('/nearby', locationController.getNearbyIncidents);

module.exports = router;
