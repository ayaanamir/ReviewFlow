export interface EmailTemplateData {
  customerName: string;
  service: string;
  appointmentId: string;
  reviewUrl: string;
  businessName: string;
  logoUrl?: string;
  supportEmail?: string;
  contactPhone?: string;
  contactAddress?: string;
}

export function generateReviewEmailHTML(data: EmailTemplateData): string {
  const {
    customerName,
    service,
    appointmentId,
    reviewUrl,
    businessName,
    logoUrl,
    supportEmail,
    contactPhone,
    contactAddress
  } = data;

  // Generate star rating URLs that point to our review endpoint with pre-selected rating
  const getStarUrl = (rating: number) => `${reviewUrl}?rating=${rating}`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Rate Your Experience</title>
  <style>
    body { margin:0; padding:0; font-family:Arial,Helvetica,sans-serif; background:#f5f5f5; }
    .container { max-width:500px; margin:40px auto; background:#ffffff; padding:40px; text-align:center; }
    .greeting { font-size:18px; color:#333333; margin-bottom:30px; }
    .star { font-size:48px; line-height:1; display:inline-block; padding:0 8px; color:#ffa500; text-decoration:none; }
    .star:hover { transform:scale(1.1); }
    .footer { margin-top:30px; font-size:12px; color:#999999; }
  </style>
</head>
<body>
  <div class="container">
    <div class="greeting">
      Hi ${customerName},<br/>
      How would you rate your experience with Transformation Lab?
    </div>
    
    <div>
      <a href="${getStarUrl(1)}" class="star" aria-label="1 star">★</a>
      <a href="${getStarUrl(2)}" class="star" aria-label="2 stars">★</a>
      <a href="${getStarUrl(3)}" class="star" aria-label="3 stars">★</a>
      <a href="${getStarUrl(4)}" class="star" aria-label="4 stars">★</a>
      <a href="${getStarUrl(5)}" class="star" aria-label="5 stars">★</a>
    </div>
    
    <div class="footer">
      Click a star to submit your rating
    </div>
  </div>
</body>
</html>`;
}
