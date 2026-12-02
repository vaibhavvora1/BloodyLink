const LOGO_URL = 'https://bloodlink.org/logo.svg';
const SUPPORT_EMAIL = 'support@bloodlink.org';

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeHref(url) {
  const raw = String(url ?? '').trim();
  if (/^https?:\/\//i.test(raw)) return escapeHtml(raw);
  return 'https://bloodlink.org/verify-email';
}

export function renderEmailLayout({ title, preheader, bodyHtml }) {
  const safeTitle = escapeHtml(title);
  const safePreheader = escapeHtml(preheader);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#FBF9F7;font-family:Arial,Helvetica,sans-serif;color:#1B1B1F;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${safePreheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FBF9F7;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #ECE7E2;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="padding:24px 28px;border-bottom:3px solid #C9A24B;background-color:#FFFFFF;text-align:center;">
              <img src="${LOGO_URL}" alt="Bloodlink" width="44" height="44" style="display:inline-block;vertical-align:middle;border:0;" />
              <div style="font-size:20px;font-weight:700;color:#B3122B;margin-top:8px;">Bloodlink</div>
              <div style="font-size:12px;letter-spacing:0.6px;text-transform:uppercase;color:#C9A24B;font-weight:700;margin-top:2px;">share life, give blood</div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px;background-color:#F4F1EE;border-top:1px solid #ECE7E2;font-size:12px;line-height:1.5;color:#6B6B76;text-align:center;">
              <p style="margin:0 0 6px 0;">Need help? Contact us at <a href="mailto:${SUPPORT_EMAIL}" style="color:#B3122B;text-decoration:none;font-weight:600;">${SUPPORT_EMAIL}</a></p>
              <p style="margin:0;">You received this because you registered on Bloodlink.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
