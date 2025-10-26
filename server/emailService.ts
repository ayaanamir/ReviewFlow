import sgMail from '@sendgrid/mail';
import { generateReviewEmailHTML } from './emailTemplate';
import type { Settings } from '../shared/schema';

let connectionSettings: any;

async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=sendgrid',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!connectionSettings || (!connectionSettings.settings.api_key || !connectionSettings.settings.from_email)) {
    throw new Error('SendGrid not connected');
  }
  return {apiKey: connectionSettings.settings.api_key, email: connectionSettings.settings.from_email};
}

// WARNING: Never cache this client.
// Access tokens expire, so a new client must be created each time.
// Always call this function again to get a fresh client.
export async function getUncachableSendGridClient() {
  const {apiKey, email} = await getCredentials();
  sgMail.setApiKey(apiKey);
  return {
    client: sgMail,
    fromEmail: email
  };
}

export interface ReviewEmailParams {
  toEmail: string;
  customerName: string;
  service: string;
  appointmentId: string;
  settings: Settings;
}

export async function sendReviewRequestEmail(params: ReviewEmailParams) {
  const { toEmail, customerName, service, appointmentId, settings } = params;
  
  try {
    const { client, fromEmail } = await getUncachableSendGridClient();
    
    // Generate the review link
    // Use REPLIT_DOMAINS for dev, REPLIT_DEPLOYMENT for production
    const baseUrl = process.env.REPLIT_DEPLOYMENT 
      ? `https://${process.env.REPLIT_DEPLOYMENT}`
      : process.env.REPLIT_DOMAINS
      ? `https://${process.env.REPLIT_DOMAINS}`
      : `http://localhost:5000`;
    
    const reviewUrl = `${baseUrl}/review/${appointmentId}`;
    
    // Generate HTML email using custom template
    const htmlContent = generateReviewEmailHTML({
      customerName,
      service,
      appointmentId,
      reviewUrl,
      businessName: settings.businessName || 'Transformation Lab',
      logoUrl: settings.logoUrl || undefined,
      supportEmail: settings.supportEmail || undefined,
      contactPhone: settings.contactPhone || undefined,
      contactAddress: settings.contactAddress || undefined,
    });
    
    // Create plain text version
    const textContent = `Hi ${customerName},

Thanks for visiting ${settings.businessName || 'Transformation Lab'}! Your feedback helps us keep the ${service || 'experience'} elite.

Please rate your experience by clicking the link below:
${reviewUrl}

${settings.supportEmail ? `If you have any questions, contact us at ${settings.supportEmail}` : ''}

Thank you for helping us improve!`;
    
    const msg = {
      to: toEmail,
      from: fromEmail,
      subject: `Rate Your ${settings.businessName || 'Transformation Lab'} Experience`,
      text: textContent,
      html: htmlContent,
    };
    
    await client.send(msg);
    console.log(`Review request email sent to ${toEmail}`);
    return { success: true };
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}
