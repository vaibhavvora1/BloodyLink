import ActivityLog from '../models/ActivityLog.js';

export async function recordActivity({ userId = null, role, action, req }) {
  if (!['donor', 'patient', 'admin'].includes(role)) throw new TypeError('Activity role is invalid.');
  return ActivityLog.create({
    userId,
    role,
    action,
    ip: String(req?.ip || '').slice(0, 64),
    userAgent: String(req?.get?.('user-agent') || '').slice(0, 300)
  });
}

export function trackAdminActions(req, res, next) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();
  res.once('finish', () => {
    if (res.statusCode < 200 || res.statusCode >= 400) return;
    recordActivity({ userId: req.user.id, role: 'admin', action: `admin.${req.method.toLowerCase()} ${req.baseUrl}${req.path}`.slice(0, 80), req })
      .catch((error) => console.error(`Admin activity log failed: ${error.message}`));
  });
  return next();
}
