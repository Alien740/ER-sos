const sendgrid = require('@sendgrid/mail');

class EmailService {
  constructor() {
    this.apiKey = process.env.SENDGRID_API_KEY;
    this.fromEmail = process.env.SENDGRID_FROM_EMAIL;
    this.enabled = Boolean(this.apiKey && this.fromEmail);

    if (this.enabled) {
      sendgrid.setApiKey(this.apiKey);
    }
  }

  async sendEmail(to, subject, message) {
    if (!to || !subject || !message) {
      return {
        status: 'failed',
        error: 'Missing email recipient, subject, or message body'
      };
    }

    if (!this.enabled) {
      return {
        status: 'pending',
        error: 'SendGrid is not configured. Skipping email send.'
      };
    }

    try {
      await sendgrid.send({
        to,
        from: this.fromEmail,
        subject,
        text: message,
        html: `<p>${message}</p>`
      });

      return {
        status: 'sent'
      };
    } catch (error) {
      return {
        status: 'failed',
        error: error.message || 'Email send failed'
      };
    }
  }
}

module.exports = new EmailService();
