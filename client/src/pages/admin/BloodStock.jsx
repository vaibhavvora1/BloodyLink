import React, { useCallback, useEffect, useState } from 'react';
import api from '../../services/api';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StockSkeleton from '../../components/stock/StockSkeleton';
import Pagination from '../../components/Pagination';
import Alert from '../../components/Alert';

const adminNavItems = [
  { label: 'Dashboard', icon: 'bi-speedometer2', to: '/admin/dashboard?section=dashboard' },
  { label: 'Requests & Matches', icon: 'bi-diagram-3', to: '/admin/dashboard?section=requests' },
  { label: 'Donors', icon: 'bi-heart-pulse', to: '/admin/dashboard?section=donors' },
  { label: 'Patients', icon: 'bi-person-vcard', to: '/admin/dashboard?section=patients' },
  { label: 'Blood Bank', icon: 'bi-droplet-half', to: '/admin/blood-stock', active: (location) => location.pathname === '/admin/blood-stock' },
  { label: 'Hospitals', icon: 'bi-hospital', to: '/admin/dashboard?section=hospitals' },
  { label: 'Messages', icon: 'bi-chat-left-text', to: '/admin/dashboard?section=messages' },
  { label: 'Settings', icon: 'bi-gear', to: '/admin/dashboard?section=settings' },
  { label: 'Navbar Manager', icon: 'bi-list', to: '/admin/site/navbar' },
  { label: 'Footer Manager', icon: 'bi-layout-text-window', to: '/admin/site/footer' },
  { label: 'Site Config', icon: 'bi-sliders', to: '/admin/site/settings' }
];

const groups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const emptyForm = { bloodGroup: '', units: '' };

export default function BloodStock() {
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({ search: '', bloodGroup: '', status: '' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [totalItems, setTotalItems] = useState(0);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [stockAlert, setStockAlert] = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await api.getStockList({ ...filters, page, limit: pageSize });
      const data = response.data;
      const list = data?.items || (Array.isArray(data) ? data : []);
      const total = data?.total ?? list.length;
      setItems(list);
      setTotalItems(total);
      const maxPage = Math.max(1, Math.ceil(total / pageSize));
      if (page > maxPage) setPage(maxPage);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load blood stock.');
    } finally { setLoading(false); }
  }, [filters, page, pageSize]);

  useEffect(() => { load(); }, [load]);

  const onFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const submit = async (event) => {
    event.preventDefault(); setStockAlert(null);
    try {
      setSaving(true);
      const units = Number(form.units);
      if (editingId) await api.updateStock(editingId, { availableUnits: units });
      else await api.addStock({ bloodGroup: form.bloodGroup, units });
      setStockAlert({ type: 'success', message: editingId ? 'Available stock updated.' : 'Available units added.' });
      setForm(emptyForm); setEditingId(null);
      await load();
    } catch (err) {
      setStockAlert({ type: 'error', message: err.response?.data?.message || 'Could not save blood stock.' });
    } finally { setSaving(false); }
  };

  const edit = (item) => {
    setEditingId(item._id);
    setForm({ bloodGroup: item.bloodGroup, units: String(item.availableUnits) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clear = async (item) => {
    if (!window.confirm(`Clear available ${item.bloodGroup} stock? Incoming units will remain pending.`)) return;
    setStockAlert(null);
    try {
      await api.deleteStock(item._id);
      setStockAlert({ type: 'success', message: 'Available stock cleared.' });
      await load();
    } catch (err) {
      setStockAlert({ type: 'error', message: err.response?.data?.message || 'Could not clear available stock.' });
    }
  };

  return <DashboardLayout title="Blood bank inventory" roleLabel="Admin workspace" navItems={adminNavItems} onRefresh={load} loading={loading}>
    <div className="mb-4"><span className="text-uppercase small fw-bold text-danger">Admin workspace</span><h1 className="h3 fw-bold mb-1">Blood bank inventory</h1><p className="text-muted small mb-0">Incoming donations stay separate until an administrator marks them completed.</p></div>
    {stockAlert && <Alert type={stockAlert.type} message={stockAlert.message} onClose={() => setStockAlert(null)} autoDismiss={5000} />}
    <form className="premium-card mb-4" onSubmit={submit}>
      <h2 className="h5 fw-bold">{editingId ? `Set ${form.bloodGroup} available units` : 'Add available units'}</h2>
      <div className="row g-3 align-items-end">
        {!editingId && <div className="col-12 col-sm-5"><label className="form-label small fw-semibold" htmlFor="stock-blood-group">Blood group</label><select id="stock-blood-group" className="form-select" required value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}><option value="">Select blood group</option>{groups.map((group) => <option key={group}>{group}</option>)}</select></div>}
        <div className="col-12 col-sm-5"><label className="form-label small fw-semibold" htmlFor="stock-units">{editingId ? 'Available units' : 'Units to add'}</label><input id="stock-units" className="form-control" type="number" min={editingId ? 0 : 1} step="1" required value={form.units} onChange={(e) => setForm({ ...form, units: e.target.value })} /></div>
        <div className="col-12 col-sm-2 d-flex gap-2"><button className="btn btn-blood-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save' : 'Add'}</button>{editingId && <button className="btn btn-outline-secondary" type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}</div>
      </div>
    </form>
    <section className="premium-card">
      <div className="row g-2 mb-3">
        <div className="col-12 col-md-5"><label className="visually-hidden" htmlFor="stock-search">Search blood group</label><input id="stock-search" className="form-control" placeholder="Search blood group" value={filters.search} onChange={(e) => onFilterChange('search', e.target.value)} /></div>
        <div className="col-6 col-md-3"><select aria-label="Filter by blood group" className="form-select" value={filters.bloodGroup} onChange={(e) => onFilterChange('bloodGroup', e.target.value)}><option value="">All blood groups</option>{groups.map((g) => <option key={g}>{g}</option>)}</select></div>
        <div className="col-6 col-md-4"><select aria-label="Filter by stock level" className="form-select" value={filters.status} onChange={(e) => onFilterChange('status', e.target.value)}><option value="">All stock levels</option><option>Critical</option><option>Low</option><option>Available</option></select></div>
      </div>
      {loading ? <StockSkeleton count={5} type="table" /> : error ? <Alert type="error" onClose={() => setError('')}>{error}<button type="button" className="btn btn-sm btn-outline-danger ms-2" onClick={load}>Retry</button></Alert> : items.length === 0 ? <div className="empty-state">No blood stock records found.</div> : <>
        <div className="table-responsive">
          <table className="table align-middle">
            <thead><tr><th>Group</th><th>Available</th><th>Incoming</th><th>Level</th><th>Updated</th><th /></tr></thead>
            <tbody>{items.map((item) => <tr key={item._id}><td><span className="blood-badge">{item.bloodGroup}</span></td><td className="fw-bold">{item.availableUnits}</td><td>{item.incomingUnits}</td><td><span className={`badge ${item.status === 'Critical' ? 'bg-danger' : item.status === 'Low' ? 'bg-warning text-dark' : 'bg-success'}`}>{item.status}</span></td><td>{item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : '—'}</td><td><div className="d-flex gap-2"><button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => edit(item)}>Edit</button><button type="button" className="btn btn-sm btn-outline-danger" onClick={() => clear(item)}>Clear</button></div></td></tr>)}</tbody>
          </table>
        </div>
        <Pagination currentPage={page} totalItems={totalItems} pageSize={pageSize} onPageChange={(p) => setPage(p)} onPageSizeChange={(sz) => { setPageSize(sz); setPage(1); }} pageSizeOptions={[5, 10, 20]} />
      </>}
    </section>
  </DashboardLayout>;
}
