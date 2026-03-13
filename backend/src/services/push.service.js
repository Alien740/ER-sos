const admin = require('firebase-admin');

class PushService {
  constructor() {
    this.initialized = false;
    this.enabled = Boolean(
      process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY
    );

    this.initialize();
  }

  initialize() {
    if (!this.enabled || admin.apps.length > 0) {
      return;
    }

    try {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n')
        })
      });

      this.initialized = true;
    } catch (error) {
      this.initialized = false;
      console.error('Push service initialization error:', error.message);
    }
  }

  async sendToToken(deviceToken, title, body, data = {}) {
    if (!deviceToken || !title || !body) {
      return {
        status: 'failed',
        error: 'Missing device token, title, or body'
      };
    }

    if (!this.enabled || !this.initialized) {
      return {
        status: 'pending',
        error: 'Firebase is not configured. Skipping push notification.'
      };
    }

    try {
      const response = await admin.messaging().send({
        token: deviceToken,
        notification: { title, body },
        data
      });

      return {
        status: 'sent',
        providerMessageId: response
      };
    } catch (error) {
      return {
        status: 'failed',
        error: error.message || 'Push notification send failed'
      };
    }
  }
}

module.exports = new PushService();
