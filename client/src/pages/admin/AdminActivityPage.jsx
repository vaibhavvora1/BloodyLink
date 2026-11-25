import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StockSkeleton from '../../components/stock/StockSkeleton';
import api from '../../services/api';

const initial = { role: '', action: '', from: '', to: '', page: 1, limit: 50 };
const navItems = [
  { label: 'Dashboard', icon: 'bi-speedometer2', to: '/admin/dashboard' },
  { label: 'Users', icon: 'bi-people', to: '/admin/users' },
  { label: 'Activity', icon: 'bi-clock-history', to: '/admin/activity' },
  { label: 'Analytics', icon: 'bi-bar-chart', to: '/admin/analytics' },
  { label: 'Site Settings', icon: 'bi-sliders', to: '/admin/settings' },
  { label: 'Navbar Manager', icon: 'bi-list', to: '/admin/site/navbar' },
  { label: 'Footer Manager', icon: 'bi-layout-text-window', to: '/admin/site/footer' },
  { label: 'Site Config', icon: 'bi-sliders', to: '/admin/site/settings' }
];
const csvCell = (value) => {
  let text = String(value ?? '');
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

function downloadCsv(rows, truncated) {
  const headings = ['Timestamp', 'User ID', 'Role', 'Action', 'IP address', 'User agent'];
  const records = rows.map((row) => [row.createdAt, row.userId, row.role, row.action, row.ip, row.userAgent]);
  const content = [headings, ...records].map((record) => record.map(csvCell).join(',')).join('\r\n');
  const file = new Blob([`${content}${truncated ? '\r\n"Export limited to the first 5,000 matching events"' : ''}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'bloodlink-activity.csv';
  link.click();
  URL.revokeObjectURL(url);
}

export default function AdminActivityPage() {
  const [filters, setFilters] = useState(initial);
  const [result, setResult] = useState({ items: [], total: 0, pages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try { setResult((await api.getAdminActivity(filters)).data); }
    catch (requestError) { setError(requestError.response?.data?.message || 'Unable to load activity.'); }
    finally { setLoading(false); }
  }, [filters]);
  useEffect(() => { load(); }, [load]);

  const exportCsv = async () => {
    setExporting(true);
    try {
      const { data } = await api.exportAdminActivity({ ...filters, page: 1, limit: 5000 });
      downloadCsv(data.items || [], data.truncated);
    } catch (requestError) { toast.error(requestError.response?.data?.message || 'Unable to export activity.'); }
    finally { setExporting(false); }
  };
  const change = (key, value) => setFilters((current) => ({ ...current, [key]: value, page: key === 'page' ? value : 1 }));

  return <DashboardLayout title="Activity" roleLabel="Admin workspace" navItems={navItems} onRefresh={load} loading={loading}>
    <section className="premium-card mb-3">
      <div className="row g-2 align-items-end">
        <div className="col-12 col-md-2"><label className="form-label" htmlFor="activity-role">Role</label><select id="activity-role" className="form-select" value={filters.role} onChange={(event) => change('role', event.target.value)}><option value="">All roles</option>{['donor', 'patient', 'admin'].map((role) => <option key={role}>{role}</option>)}</select></div>
        <div className="col-12 col-md-4"><label className="form-label" htmlFor="activity-action">Action</label><input id="activity-action" className="form-control" maxLength={80} value={filters.action} onChange={(event) => change('action', event.target.value)} /></div>
        <div className="col-6 col-md-2"><label className="form-label" htmlFor="activity-from">From</label><input id="activity-from" type="date" className="form-control" value={filters.from} onChange={(event) => change('from', event.target.value)} /></div>
        <div className="col-6 col-md-2"><label className="form-label" htmlFor="activity-to">To</label><input id="activity-to" type="date" className="form-control" value={filters.to} onChange={(event) => change('to', event.target.value)} /></div>
        <div className="col-12 col-md-2"><button type="button" className="btn btn-outline-danger w-100" disabled={exporting} onClick={exportCsv}>{exporting ? 'Exporting…' : 'Export CSV'}</button></div>
      </div>
    </section>
    {error && <div className="alert alert-danger" role="alert">{error}<button type="button" className="btn btn-sm btn-outline-danger ms-2" onClick={load}>Retry</button></div>}
    {loading ? <StockSkeleton count={4} /> : <section className="premium-card">
      <div className="d-flex justify-content-between mb-3"><h2 className="h5 mb-0">Security activity</h2><span className="text-muted">{result.total} events</span></div>
      {!result.items.length ? <div className="empty-state">No activity for the selected filters.</div> : <div className="table-responsive"><table className="table align-middle">
        <thead><tr><th>Timestamp</th><th>User</th><th>Role</th><th>Action</th><th>IP</th><th>Browser / device</th></tr></thead>
        <tbody>{result.items.map((row) => <tr key={row._id}><td>{new Date(row.createdAt).toLocaleString()}</td><td>{row.userId || 'Unknown'}</td><td>{row.role}</td><td>{row.action}</td><td>{row.ip || '—'}</td><td className="small text-muted">{row.userAgent || '—'}</td></tr>)}</tbody>
      </table></div>}
      <div className="d-flex justify-content-between align-items-center mt-3"><span className="small text-muted">Page {result.page || 1} of {result.pages || 1} · Logs retained for 180 days</span><div className="btn-group"><button className="btn btn-sm btn-outline-secondary" disabled={filters.page <= 1} onClick={() => change('page', filters.page - 1)}>Previous</button><button className="btn btn-sm btn-outline-secondary" disabled={filters.page >= result.pages} onClick={() => change('page', filters.page + 1)}>Next</button></div></div>
    </section>}
  </DashboardLayout>;
}
