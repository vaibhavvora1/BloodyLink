const rawNumber = String(import.meta.env.VITE_WHATSAPP_NUMBER || '').trim();
const sanitizedDigits = rawNumber.replace(/\D/g, '');
const isValidWhatsAppNumber = /^\d{7,15}$/.test(sanitizedDigits);

const DEFAULT_MESSAGE =
  import.meta.env.VITE_WHATSAPP_MESSAGE ||
  'Hello BloodLink Team! I need assistance regarding your blood donation platform. Can you please help me?';

export const WHATSAPP_CONFIG = Object.freeze({
  number: sanitizedDigits,
  isConfigured: isValidWhatsAppNumber,
  tooltip: 'Chat with BloodLink',
  ariaLabel: 'Contact BloodLink on WhatsApp',
  url: isValidWhatsAppNumber
    ? `https://wa.me/${sanitizedDigits}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`
    : ''
});

const adminLoginPath = import.meta.env.VITE_ADMIN_LOGIN_PATH || '/portal-x7k2';

export const WHATSAPP_HIDDEN_PREFIXES = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/admin',
  '/maintenance',
  adminLoginPath
];
