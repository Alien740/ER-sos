const { Location, Alert, User } = require('../models');
const { Op } = require('sequelize');

// Update user location
exports.updateLocation = async (req, res) => {
  try {
    const userId = req.user.id;
    const { latitude, longitude, accuracy, altitude, speed, heading, alert_id } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const location = await Location.create({
      user_id: userId,
      alert_id: alert_id || null,
      latitude,
      longitude,
      accuracy,
      altitude,
      speed,
      heading,
      timestamp: new Date()
    });

    res.status(201).json({
      success: true,
      message: 'Location updated successfully',
      data: { location }
    });
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating location'
    });
  }
};

// Get current location
exports.getCurrentLocation = async (req, res) => {
  try {
    const { userId } = req.params;

    const location = await Location.findOne({
      where: { user_id: userId },
      order: [['timestamp', 'DESC']]
    });

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'No location data found'
      });
    }

    res.status(200).json({
      success: true,
      data: { location }
    });
  } catch (error) {
    console.error('Get current location error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching location'
    });
  }
};

// Get location history
exports.getLocationHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 100, alert_id } = req.query;

    const whereClause = { user_id: userId };
    if (alert_id) whereClause.alert_id = alert_id;

    const locations = await Location.findAll({
      where: whereClause,
      order: [['timestamp', 'DESC']],
      limit: parseInt(limit)
    });

    res.status(200).json({
      success: true,
      data: { locations, count: locations.length }
    });
  } catch (error) {
    console.error('Get location history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching location history'
    });
  }
};

// Get nearby incidents (for responders)
exports.getNearbyIncidents = async (req, res) => {
  try {
    if (!['responder', 'admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const { latitude, longitude, radius = 10 } = req.body; // radius in km

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    // Haversine formula for calculating distance
    // Note: This is a simplified version. For production, consider using PostGIS
    const alerts = await Alert.findAll({
      where: {
        status: { [Op.in]: ['pending', 'acknowledged', 'in_progress'] }
      },
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'phone'] }
      ]
    });

    // Filter by distance (simplified calculation)
    const nearbyAlerts = alerts.filter(alert => {
      const distance = calculateDistance(
        latitude,
        longitude,
        parseFloat(alert.latitude),
        parseFloat(alert.longitude)
      );
      return distance <= radius;
    });

    res.status(200).json({
      success: true,
      data: { alerts: nearbyAlerts, count: nearbyAlerts.length }
    });
  } catch (error) {
    console.error('Get nearby incidents error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching nearby incidents'
    });
  }
};

// Helper function to calculate distance between two coordinates
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the Earth in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees) {
  return degrees * (Math.PI / 180);
}
