const { sequelize } = require('../config/database');
const User = require('./User');
const Alert = require('./Alert');
const EmergencyContact = require('./EmergencyContact');
const Location = require('./Location');
const Notification = require('./Notification');

// Define relationships
User.hasMany(Alert, { foreignKey: 'user_id', as: 'alerts' });
Alert.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Alert.belongsTo(User, { foreignKey: 'responder_id', as: 'responder' });

User.hasMany(EmergencyContact, { foreignKey: 'user_id', as: 'emergencyContacts' });
EmergencyContact.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Location, { foreignKey: 'user_id', as: 'locations' });
Location.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Alert.hasMany(Location, { foreignKey: 'alert_id', as: 'locations' });
Location.belongsTo(Alert, { foreignKey: 'alert_id', as: 'alert' });

User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Alert.hasMany(Notification, { foreignKey: 'alert_id', as: 'notifications' });
Notification.belongsTo(Alert, { foreignKey: 'alert_id', as: 'alert' });

module.exports = {
  sequelize,
  User,
  Alert,
  EmergencyContact,
  Location,
  Notification
};
