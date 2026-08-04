const { User, EmergencyContact } = require('../models');

// Get user profile
exports.getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findByPk(userId, {
      include: [
        { model: EmergencyContact, as: 'emergencyContacts' }
      ]
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { user }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching profile'
    });
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, phone, profile_picture } = req.body;

    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update allowed fields
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (profile_picture) user.profile_picture = profile_picture;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: { user }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating profile'
    });
  }
};

// Get emergency contacts
exports.getEmergencyContacts = async (req, res) => {
  try {
    const userId = req.user.id;

    const contacts = await EmergencyContact.findAll({
      where: { user_id: userId },
      order: [['priority', 'ASC']]
    });

    res.status(200).json({
      success: true,
      data: { contacts, count: contacts.length }
    });
  } catch (error) {
    console.error('Get emergency contacts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching emergency contacts'
    });
  }
};

// Add emergency contact
exports.addEmergencyContact = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, phone, relationship, priority } = req.body;

    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Name and phone are required'
      });
    }

    const contact = await EmergencyContact.create({
      user_id: userId,
      name,
      phone,
      relationship,
      priority: priority || 1
    });

    res.status(201).json({
      success: true,
      message: 'Emergency contact added successfully',
      data: { contact }
    });
  } catch (error) {
    console.error('Add emergency contact error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding emergency contact'
    });
  }
};

// Update emergency contact
exports.updateEmergencyContact = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { name, phone, relationship, priority } = req.body;

    const contact = await EmergencyContact.findOne({
      where: { id, user_id: userId }
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Emergency contact not found'
      });
    }

    if (name) contact.name = name;
    if (phone) contact.phone = phone;
    if (relationship !== undefined) contact.relationship = relationship;
    if (priority !== undefined) contact.priority = priority;

    await contact.save();

    res.status(200).json({
      success: true,
      message: 'Emergency contact updated successfully',
      data: { contact }
    });
  } catch (error) {
    console.error('Update emergency contact error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating emergency contact'
    });
  }
};

// Delete emergency contact
exports.deleteEmergencyContact = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const contact = await EmergencyContact.findOne({
      where: { id, user_id: userId }
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Emergency contact not found'
      });
    }

    await contact.destroy();

    res.status(200).json({
      success: true,
      message: 'Emergency contact deleted successfully'
    });
  } catch (error) {
    console.error('Delete emergency contact error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting emergency contact'
    });
  }
};

// Admin: list users
exports.getUsers = async (req, res) => {
  try {
    const { role, is_active, limit = 100, offset = 0 } = req.query;
    const whereClause = {};

    if (role) whereClause.role = role;
    if (is_active !== undefined) {
      whereClause.is_active = is_active === 'true';
    }

    const users = await User.findAll({
      where: whereClause,
      attributes: ['id', 'name', 'email', 'phone', 'role', 'is_active', 'created_at'],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit, 10),
      offset: parseInt(offset, 10)
    });

    res.status(200).json({
      success: true,
      data: {
        users,
        count: users.length
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching users'
    });
  }
};

// Admin: create new user
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, phone, role = 'user' } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required' });
    }

    // Check existing
    const existing = await require('../models').User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'User with this email already exists' });
    }

    const newUser = await require('../models').User.create({
      name,
      email,
      password_hash: password,
      phone,
      role
    });

    res.status(201).json({ success: true, message: 'User created', data: { user: newUser.toJSON() } });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ success: false, message: 'Server error while creating user' });
  }
};

// Admin: get user by id
exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id, {
      attributes: ['id', 'name', 'email', 'phone', 'role', 'is_active', 'created_at', 'updated_at']
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { user }
    });
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user details'
    });
  }
};

// Admin: update user
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, role, is_active } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (role !== undefined) user.role = role;
    if (is_active !== undefined) user.is_active = is_active;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: { user: user.toJSON() }
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating user'
    });
  }
};

// Admin: delete (deactivate) user
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.is_active = false;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'User deactivated successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting user'
    });
  }
};
