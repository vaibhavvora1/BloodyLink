import { escapeHtml, renderEmailLayout, sanitizeHref } from './emailBase';

export function PatientWelcomeEmail({
  name = 'Patient',
  role = 'patient',
  bloodGroup = 'O+',
  verifyUrl = 'https://bloodlink.org/verify-email'
} = {}) {
  const safeName = escapeHtml(name);
  const safeGroup = escapeHtml(bloodGroup);
  const safeRole = escapeHtml(role);
  const safeUrl = sanitizeHref(verifyUrl);

  const bodyHtml = `
    <h1 style="margin:0 0 12px 0;font-size:22px;color:#1B1B1F;">Welcome to Bloodlink, ${safeName}</h1>
    <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#44444C;">
      Your <strong>${safeRole}</strong> account is now registered for blood group <span style="display:inline-block;padding:2px 8px;border-radius:12px;background-color:#FBEAEC;color:#B3122B;font-weight:700;">${safeGroup}</span>.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FBF9F7;border:1px solid #ECE7E2;border-radius:8px;margin:0 0 20px 0;">
      <tr>
        <td style="padding:16px;">
          <div style="font-size:14px;font-weight:700;color:#B3122B;margin-bottom:8px;">Your Next Steps</div>
          <ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.7;color:#44444C;">
            <li>Open your Patient Dashboard to track request status in real time.</li>
            <li>Submit or update hospital blood requests with urgency details.</li>
            <li>Verify your email address so coordinators can reach you.</li>
          </ul>
        </td>
      </tr>
    </table>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;">
      <tr>
        <td style="border-radius:8px;background-color:#B3122B;">
          <a href="${safeUrl}" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:700;color:#FFFFFF;text-decoration:none;">Verify your email</a>
        </td>
      </tr>
    </table>`;

  return renderEmailLayout({
    title: 'Welcome to Bloodlink — Patient Account',
    preheader: `Welcome ${name}! Your Bloodlink patient account is ready.`,
    bodyHtml
  });
}
