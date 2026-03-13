const twilio = require('twilio');

class SmsService {
  constructor() {
    this.accountSid = process.env.TWILIO_ACCOUNT_SID;
    this.authToken = process.env.TWILIO_AUTH_TOKEN;
    this.fromPhone = process.env.TWILIO_PHONE_NUMBER;
    this.enabled = Boolean(this.accountSid && this.authToken && this.fromPhone);

    if (this.enabled) {
      this.client = twilio(this.accountSid, this.authToken);
    }
  }

  async sendSMS(to, message) {
    if (!to || !message) {
      return {
        status: 'failed',
        error: 'Missing recipient phone number or message body'
      };
    }

    if (!this.enabled) {
      return {
        status: 'pending',
        error: 'Twilio is not configured. Skipping SMS send.'
      };
    }

    try {
      const response = await this.client.messages.create({
        body: message,
        from: this.fromPhone,
        to
      });

      return {
        status: 'sent',
        providerMessageId: response.sid
      };
    } catch (error) {
      return {
        status: 'failed',
        error: error.message || 'SMS send failed'
      };
    }
  }
}

module.exports = new SmsService();
