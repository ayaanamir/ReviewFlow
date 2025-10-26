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
<html lang="en" style="margin:0;padding:0;">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="x-apple-disable-message-reformatting" />
  <title>Rate Your Experience</title>
  <style>
    body { margin:0; padding:0; background:#0A0A0A; -webkit-text-size-adjust:100%; }
    table { border-collapse:collapse; }
    img { display:block; border:0; outline:none; text-decoration:none; }
    a { text-decoration:none; }
    .container { width:600px; max-width:100%; }
    .brandbar { background:#000; color:#fff; }
    .section { background:#111; color:#eaeaea; }
    .divider { height:2px; line-height:2px; background:#FFFFFF; opacity:.15; }
    .headline { font-family:Arial,Helvetica,sans-serif; color:#FFFFFF; font-size:22px; font-weight:800; }
    .copy { font-family:Arial,Helvetica,sans-serif; color:#EDEDED; font-size:14px; line-height:1.7; }
    .star { font-size:36px; line-height:1; display:inline-block; padding:8px; color:#ffffff; }
    .btn-alt { display:inline-block; background:#1c1c1c; color:#ffffff; padding:12px 16px; border-radius:8px; font-weight:700; border:1px solid #3a3a3a; }
    @media (max-width:600px){
      .container { width:100% !important; }
      .stack { display:block !important; width:100% !important; margin-bottom:8px !important; }
    }
  </style>
</head>
<body>
  <!-- Preheader (hidden) -->
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">
    How was your ${businessName} visit? Tap a star to leave a quick rating.
  </div>

  <table role="presentation" width="100%" bgcolor="#0A0A0A">
    <tr>
      <td align="center" style="padding:24px;">
        <table role="presentation" class="container">

          <!-- Brand header -->
          <tr>
            <td class="brandbar" style="padding:20px; border-radius:12px 12px 0 0;">
              <table role="presentation" width="100%">
                <tr>
                  ${logoUrl ? `<td align="left">
                    <img src="${logoUrl}" alt="${businessName}" width="56" height="56">
                  </td>` : ''}
                  <td align="right" style="font-family:Arial,Helvetica,sans-serif; font-size:18px; font-weight:800; letter-spacing:.5px; color:#ffffff;">
                    ${businessName.toUpperCase()}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr><td class="divider"></td></tr>

          <!-- Title & copy -->
          <tr>
            <td class="section" style="padding:24px;">
              <div class="headline">Rate Your Experience</div>
              <div class="copy" style="margin-top:8px;">
                Hi ${customerName}, thanks for visiting! Your feedback helps us keep
                the <strong>${service || 'experience'}</strong> elite. Tap a star below:
              </div>
            </td>
          </tr>

          <!-- Five Star Row -->
          <tr>
            <td class="section" align="center" style="padding:8px 24px 16px 24px;">
              <a href="${getStarUrl(1)}" class="star" aria-label="1 star">★</a>
              <a href="${getStarUrl(2)}" class="star" aria-label="2 stars">★</a>
              <a href="${getStarUrl(3)}" class="star" aria-label="3 stars">★</a>
              <a href="${getStarUrl(4)}" class="star" aria-label="4 stars">★</a>
              <a href="${getStarUrl(5)}" class="star" aria-label="5 stars">★</a>

              <div class="copy" style="margin-top:10px; color:#bdbdbd; font-size:12px;">
                Tapping a star submits your rating instantly.
              </div>
            </td>
          </tr>

          <!-- Optional comment link -->
          <tr>
            <td class="section" align="center" style="padding:0 24px 24px 24px;">
              <a class="btn-alt stack" href="${reviewUrl}">Add a quick comment</a>
              <div class="copy" style="margin-top:10px; color:#BDBDBD; font-size:12px;">
                If anything wasn't 5★, we want to make it right. Reply to this email${supportEmail ? ` or
                <a href="mailto:${supportEmail}" style="color:#ffffff;text-decoration:underline;">contact support</a>` : ''}.
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr><td class="divider"></td></tr>
          <tr>
            <td class="brandbar" style="padding:14px 24px; border-radius:0 0 12px 12px;">
              <table role="presentation" width="100%">
                <tr>
                  <td style="font-family:Arial,Helvetica,sans-serif; font-size:12px; color:#DCDCDC;">
                    ${businessName}${contactPhone ? ` • ${contactPhone}` : ''}${contactAddress ? ` • <span style="text-decoration:underline; color:#FFFFFF;">${contactAddress}</span>` : ''}
                  </td>
                  <td align="right" style="font-family:Arial,Helvetica,sans-serif; font-size:11px; color:#9F9F9F;">
                    Thank you for helping us improve.
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
