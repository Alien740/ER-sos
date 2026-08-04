const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const userController = require('../controllers/user.controller');

// All routes require authentication
router.use(authMiddleware);

// User profile routes
router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);

// Emergency contacts routes
router.get('/emergency-contacts', userController.getEmergencyContacts);
router.post('/emergency-contacts', userController.addEmergencyContact);
router.put('/emergency-contacts/:id', userController.updateEmergencyContact);
router.delete('/emergency-contacts/:id', userController.deleteEmergencyContact);

// Admin user management routes
router.get('/', roleMiddleware('admin'), userController.getUsers);
router.post('/', roleMiddleware('admin'), userController.createUser);
router.get('/:id', roleMiddleware('admin'), userController.getUserById);
router.put('/:id', roleMiddleware('admin'), userController.updateUser);
router.delete('/:id', roleMiddleware('admin'), userController.deleteUser);

module.exports = router;
