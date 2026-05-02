const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Location = sequelize.define('Location', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  alert_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'alerts',
      key: 'id'
    }
  },
  latitude: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: false
  },
  longitude: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: false
  },
  accuracy: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  altitude: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  speed: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  heading: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  timestamp: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'locations',
  timestamps: false,
  indexes: [
    { fields: ['user_id'] },
    { fields: ['alert_id'] },
    { fields: ['timestamp'] }
  ]
});

module.exports = Location;
