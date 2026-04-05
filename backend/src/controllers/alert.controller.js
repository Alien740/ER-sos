const { Alert, User, Location } = require('../models');
const { Op } = require('sequelize');
const notificationService = require('../services/notification.service');
const mapsService = require('../services/maps.service');
const { getIO } = require('../socket');

// Create new alert
exports.createAlert = async (req, res) => {
  try {
    const { type, description, latitude, longitude, address, priority } = req.body;
    const userId = req.user.id;
    const resolvedAddress = address || await mapsService.reverseGeocode(latitude, longitude);

    // Create alert
    const alert = await Alert.create({
      user_id: userId,
      type,
      description,
      latitude,
      longitude,
      address: resolvedAddress,
      priority: priority || 'high',
      status: 'pending'
    });

    // Create initial location entry
    await Location.create({
      user_id: userId,
      alert_id: alert.id,
      latitude,
      longitude,
      timestamp: new Date()
    });

    // Fetch alert with user details
    const alertWithUser = await Alert.findByPk(alert.id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email', 'phone'] }
      ]
    });

    // Trigger notifications, but do not block alert creation if providers fail.
    const notificationResult = await notificationService.processNewAlertNotification(alertWithUser);

    try {
      const io = getIO();
      io.emit('alert:created', { alert: alertWithUser });
    } catch (socketError) {
      console.error('Socket emit alert:created failed:', socketError.message);
    }

    res.status(201).json({
      success: true,
      message: 'Alert created successfully',
      data: {
        alert: alertWithUser,
        notifications: notificationResult.summary || null
      }
    });
  } catch (error) {
    console.error('Create alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating alert'
    });
  }
};

// Get all alerts for current user
exports.getAlerts = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, type, limit = 50 } = req.query;

    const whereClause = { user_id: userId };
    if (status) whereClause.status = status;
    if (type) whereClause.type = type;

    const alerts = await Alert.findAll({
      where: whereClause,
      include: [
        { model: User, as: 'responder', attributes: ['id', 'name', 'phone'] }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit)
    });

    res.status(200).json({
      success: true,
      data: { alerts, count: alerts.length }
    });
  } catch (error) {
    console.error('Get alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching alerts'
    });
  }
};

// Get alert by ID
exports.getAlertById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const whereClause = { id };
    
    // Regular users can only see their own alerts
    // Responders and admins can see all alerts
    if (userRole === 'user') {
      whereClause.user_id = userId;
    }

    const alert = await Alert.findOne({
      where: whereClause,
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email', 'phone'] },
        { model: User, as: 'responder', attributes: ['id', 'name', 'phone'] },
        { model: Location, as: 'locations', order: [['timestamp', 'DESC']] }
      ]
    });

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { alert }
    });
  } catch (error) {
    console.error('Get alert by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching alert'
    });
  }
};

// Update alert status
exports.updateAlertStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;

    if (!['pending', 'acknowledged', 'in_progress', 'resolved', 'cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }

    const alert = await Alert.findByPk(id);
    
    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    // Only responders/admins can acknowledge/update alerts
    // Users can only cancel their own alerts
    if (userRole === 'user') {
      if (alert.user_id !== userId || status !== 'cancelled') {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to update this alert'
        });
      }
    }

    // Update alert
    alert.status = status;
    
    if (status === 'acknowledged' && !alert.acknowledged_at) {
      alert.acknowledged_at = new Date();
      alert.responder_id = userId;
    }
    
    if (status === 'resolved' && !alert.resolved_at) {
      alert.resolved_at = new Date();
    }

    await alert.save();

    await notificationService.processAlertStatusNotification(alert.id, status);

    try {
      const io = getIO();
      io.emit('alert:updated', { alertId: alert.id, status, alert });
    } catch (socketError) {
      console.error('Socket emit alert:updated failed:', socketError.message);
    }

    res.status(200).json({
      success: true,
      message: 'Alert status updated successfully',
      data: { alert }
    });
  } catch (error) {
    console.error('Update alert status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating alert status'
    });
  }
};

// Cancel alert
exports.cancelAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const alert = await Alert.findOne({
      where: { id, user_id: userId }
    });

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    if (['resolved', 'cancelled'].includes(alert.status)) {
      return res.status(400).json({
        success: false,
        message: 'Alert is already resolved or cancelled'
      });
    }

    alert.status = 'cancelled';
    await alert.save();

    await notificationService.processAlertStatusNotification(alert.id, 'cancelled');

    try {
      const io = getIO();
      io.emit('alert:updated', { alertId: alert.id, status: 'cancelled', alert });
    } catch (socketError) {
      console.error('Socket emit alert:updated failed:', socketError.message);
    }

    res.status(200).json({
      success: true,
      message: 'Alert cancelled successfully',
      data: { alert }
    });
  } catch (error) {
    console.error('Cancel alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while cancelling alert'
    });
  }
};

// Get active alerts (for responders)
exports.getActiveAlerts = async (req, res) => {
  try {
    // Only responders and admins can access this
    if (!['responder', 'admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const alerts = await Alert.findAll({
      where: {
        status: {
          [Op.in]: ['pending', 'acknowledged', 'in_progress']
        }
      },
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'phone'] },
        { model: User, as: 'responder', attributes: ['id', 'name'] }
      ],
      order: [
        ['priority', 'DESC'],
        ['created_at', 'ASC']
      ]
    });

    res.status(200).json({
      success: true,
      data: { alerts, count: alerts.length }
    });
  } catch (error) {
    console.error('Get active alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching active alerts'
    });
  }
};
