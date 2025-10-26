import { storage } from './storage';
import { sendReviewRequestEmail } from './emailService';

export class EmailScheduler {
  private intervalId: NodeJS.Timeout | null = null;
  private isRunning = false;

  // Check for emails to send every 5 minutes
  private readonly CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutes in milliseconds

  start() {
    if (this.isRunning) {
      console.log('Email scheduler already running');
      return;
    }

    console.log('Starting email scheduler...');
    this.isRunning = true;

    // Run immediately on start
    this.processScheduledEmails();

    // Then run every 5 minutes
    this.intervalId = setInterval(() => {
      this.processScheduledEmails();
    }, this.CHECK_INTERVAL);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log('Email scheduler stopped');
  }

  private async processScheduledEmails() {
    try {
      console.log('Checking for scheduled emails to send...');
      
      // Get settings to know the email template
      const settings = await storage.getSettings();
      if (!settings) {
        console.log('No settings found, skipping email processing');
        return;
      }

      // Find appointments where:
      // 1. scheduledEmailDate is in the past (time to send)
      // 2. No email has been sent yet (no entry in emailLogs)
      const appointmentsDue = await storage.getAppointmentsDueForEmail();
      
      if (appointmentsDue.length === 0) {
        console.log('No emails to send at this time');
        return;
      }

      console.log(`Found ${appointmentsDue.length} review request(s) to send`);

      for (const appointment of appointmentsDue) {
        try {
          // Send the email
          await sendReviewRequestEmail({
            toEmail: appointment.customerEmail,
            customerName: appointment.customerName,
            service: appointment.service || 'service',
            appointmentId: appointment.id,
            settings: settings,
          });

          // Log that email was sent
          await storage.createEmailLog({
            appointmentId: appointment.id,
            status: 'sent',
          });

          console.log(`✓ Review request sent to ${appointment.customerEmail}`);
        } catch (emailError) {
          const errorMessage = emailError instanceof Error ? emailError.message : String(emailError);
          console.error(`Failed to send email to ${appointment.customerEmail}:`, errorMessage);
          
          // Log the failure with error message for debugging
          await storage.createEmailLog({
            appointmentId: appointment.id,
            status: 'failed',
            errorMessage,
          });
        }
      }
    } catch (error) {
      console.error('Error processing scheduled emails:', error);
    }
  }
}

// Export a singleton instance
export const emailScheduler = new EmailScheduler();
