import sgMail from '@sendgrid/mail';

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
  appointmentId: string;
  emailTemplate: string;
}

export async function sendReviewRequestEmail(params: ReviewEmailParams) {
  const { toEmail, customerName, appointmentId, emailTemplate } = params;
  
  try {
    const { client, fromEmail } = await getUncachableSendGridClient();
    
    // Generate the review link
    const reviewUrl = process.env.REPLIT_DEPLOYMENT 
      ? `https://${process.env.REPLIT_DEPLOYMENT}/review/${appointmentId}`
      : `http://localhost:5000/review/${appointmentId}`;
    
    // Replace template variables
    const personalizedMessage = emailTemplate
      .replace(/{name}/g, customerName)
      .replace(/{reviewLink}/g, reviewUrl);
    
    // Create HTML version with clickable link
    const htmlContent = personalizedMessage
      .replace(/\n/g, '<br>')
      .replace(reviewUrl, `<a href="${reviewUrl}">${reviewUrl}</a>`);
    
    const msg = {
      to: toEmail,
      from: fromEmail,
      subject: 'We\'d love your feedback!',
      text: personalizedMessage + `\n\nReview link: ${reviewUrl}`,
      html: htmlContent + `<br><br><a href="${reviewUrl}" style="display:inline-block;padding:12px 24px;background-color:#10b981;color:white;text-decoration:none;border-radius:6px;font-weight:600;">Leave a Review</a>`,
    };
    
    await client.send(msg);
    console.log(`Review request email sent to ${toEmail}`);
    return { success: true };
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}
