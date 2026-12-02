import { escapeHtml, renderEmailLayout, sanitizeHref } from './emailBase';

export function EmailVerificationEmail({
  name = 'Member',
  role = 'donor',
  bloodGroup = 'O+',
  verifyUrl = 'https://bloodlink.org/verify-email?token=sample-token'
} = {}) {
  const safeName = escapeHtml(name);
  const safeRole = escapeHtml(role);
  const safeGroup = escapeHtml(bloodGroup);
  const safeUrl = sanitizeHref(verifyUrl);

  const bodyHtml = `
    <h1 style="margin:0 0 12px 0;font-size:22px;color:#1B1B1F;">Verify your email address</h1>
    <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#44444C;">
      Hi ${safeName}, please confirm your email address to activate your Bloodlink <strong>${safeRole}</strong> profile (Blood Group: <strong>${safeGroup}</strong>).
    </p>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px auto;">
      <tr>
        <td style="border-radius:8px;background-color:#B3122B;border:1px solid #8A0D20;">
          <a href="${safeUrl}" style="display:inline-block;padding:13px 28px;font-size:15px;font-weight:700;color:#FFFFFF;text-decoration:none;">Verify your email</a>
        </td>
      </tr>
    </table>
    <p style="margin:0;font-size:13px;line-height:1.6;color:#6B6B76;">
      If the button does not work, copy and paste this link into your browser:<br />
      <a href="${safeUrl}" style="color:#B3122B;word-break:break-all;">${safeUrl}</a>
    </p>`;

  return renderEmailLayout({
    title: 'Verify your Bloodlink email',
    preheader: 'Confirm your email address to activate your Bloodlink account.',
    bodyHtml
  });
}
