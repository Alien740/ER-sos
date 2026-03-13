const { Alert, EmergencyContact, Notification, User } = require('../models');
const smsService = require('./sms.service');
const emailService = require('./email.service');
const pushService = require('./push.service');

const buildAlertMessage = (alert, user) => {
  return `Emergency alert from ${user.name}. Type: ${alert.type}. Priority: ${alert.priority}. Location: ${alert.address || `${alert.latitude}, ${alert.longitude}`}.`;
};

const buildStatusMessage = (alert, status) => {
  return `Alert #${alert.id} status updated to ${status}.`;
};

const createNotificationLog = async ({
  userId,
  alertId,
  type,
  recipient,
  subject,
  message,
  status,
  error
}) => {
  try {
    await Notification.create({
      user_id: userId,
      alert_id: alertId,
      type,
      recipient,
      subject,
      message,
      status,
      sent_at: status === 'sent' ? new Date() : null,
      error_message: error || null
    });
  } catch (logError) {
    console.error('Failed to log notification:', logError.message);
  }
};

exports.processNewAlertNotification = async (alertPayload) => {
  const alert = alertPayload instanceof Alert ? alertPayload : await Alert.findByPk(alertPayload.id);

  if (!alert) {
    return {
      success: false,
      message: 'Alert not found for notification processing'
    };
  }

  const user = await User.findByPk(alert.user_id);
  if (!user) {
    return {
      success: false,
      message: 'User not found for alert notification'
    };
  }

  const message = buildAlertMessage(alert, user);
  const summary = {
    contactsNotified: 0,
    respondersNotified: 0,
    emailAttempts: 0,
    smsAttempts: 0
  };

  const contacts = await EmergencyContact.findAll({
    where: { user_id: user.id },
    order: [['priority', 'ASC']]
  });

  for (const contact of contacts) {
    const smsResult = await smsService.sendSMS(contact.phone, message);
    summary.smsAttempts += 1;
    if (smsResult.status === 'sent') {
      summary.contactsNotified += 1;
    }

    await createNotificationLog({
      userId: user.id,
      alertId: alert.id,
      type: 'sms',
      recipient: contact.phone,
      subject: `Emergency Alert #${alert.id}`,
      message,
      status: smsResult.status,
      error: smsResult.error
    });
  }

  const responders = await User.findAll({
    where: { role: 'responder', is_active: true },
    attributes: ['id', 'email', 'name', 'phone']
  });

  const responderSubject = `New emergency alert #${alert.id}`;
  for (const responder of responders) {
    if (responder.email) {
      const emailResult = await emailService.sendEmail(responder.email, responderSubject, message);
      summary.emailAttempts += 1;
      if (emailResult.status === 'sent') {
        summary.respondersNotified += 1;
      }

      await createNotificationLog({
        userId: user.id,
        alertId: alert.id,
        type: 'email',
        recipient: responder.email,
        subject: responderSubject,
        message,
        status: emailResult.status,
        error: emailResult.error
      });
    }
  }

  // Optional test token support until user-device token persistence is added.
  if (process.env.TEST_PUSH_DEVICE_TOKEN) {
    await pushService.sendToToken(
      process.env.TEST_PUSH_DEVICE_TOKEN,
      'New Emergency Alert',
      message,
      { alertId: String(alert.id) }
    );
  }

  return {
    success: true,
    summary
  };
};

exports.processAlertStatusNotification = async (alertId, status) => {
  const alert = await Alert.findByPk(alertId);
  if (!alert) {
    return {
      success: false,
      message: 'Alert not found for status notification'
    };
  }

  const user = await User.findByPk(alert.user_id);
  if (!user) {
    return {
      success: false,
      message: 'User not found for status notification'
    };
  }

  const message = buildStatusMessage(alert, status);
  const contacts = await EmergencyContact.findAll({
    where: { user_id: user.id },
    order: [['priority', 'ASC']]
  });

  let sent = 0;
  for (const contact of contacts) {
    const smsResult = await smsService.sendSMS(contact.phone, message);
    if (smsResult.status === 'sent') {
      sent += 1;
    }

    await createNotificationLog({
      userId: user.id,
      alertId: alert.id,
      type: 'sms',
      recipient: contact.phone,
      subject: `Alert #${alert.id} status update`,
      message,
      status: smsResult.status,
      error: smsResult.error
    });
  }

  return {
    success: true,
    summary: {
      contactsNotified: sent,
      smsAttempts: contacts.length
    }
  };
};
