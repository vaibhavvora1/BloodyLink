import React, { useCallback, useEffect, useState } from 'react';
import { Dropdown } from 'react-bootstrap';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';
import StockSkeleton from '../../components/stock/StockSkeleton';
import UserConfirmModal from './UserConfirmModal';
import UserDetailsModal from './UserDetailsModal';
import UserEditModal from './UserEditModal';

const initialFilters = { q: '', role: '', status: '', bloodGroup: '', city: '', joinedAfter: '', joinedBefore: '', sort: 'createdAt', direction: 'desc', page: 1, limit: 20 };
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

function downloadExport(data, user) {
  const file = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = `bloodlink-user-export-${user.role}-${user._id}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function AdminUsersPage() {
  const [filters, setFilters] = useState(initialFilters);
  const [data, setData] = useState({ items: [], total: 0, pages: 0 });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [details, setDetails] = useState(null);
  const [activity, setActivity] = useState([]);
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.getAdminUsers(Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== '')));
      setData(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load users.');
    } finally { setLoading(false); }
  }, [filters]);
  useEffect(() => { load(); }, [load]);

  const openDetails = async (user) => {
    try {
      const [profile, timeline] = await Promise.all([api.getAdminUserDetails(user.role, user._id), api.getAdminUserActivity(user.role, user._id)]);
      setDetails(profile.data);
      setActivity(timeline.data || []);
    } catch (requestError) { toast.error(requestError.response?.data?.message || 'Unable to load user details.'); }
  };
  const openEdit = async (user) => {
    try { setEditing((await api.getAdminUserDetails(user.role, user._id)).data); }
    catch (requestError) { toast.error(requestError.response?.data?.message || 'Unable to load user details.'); }
  };
  const saveEdit = async (updates) => {
    setBusy(true);
    try {
      await api.updateAdminUser(editing.role, editing._id, updates);
      setEditing(null);
      toast.success('User details updated.');
      await load();
    } catch (requestError) { toast.error(requestError.response?.data?.message || 'Unable to update user.'); }
    finally { setBusy(false); }
  };
  const runAction = async (adminPassword) => {
    const { type, user } = confirm;
    setBusy(true);
    try {
      if (type === 'suspend' || type === 'reactivate') await api.updateAdminUserStatus(user.role, user._id, type);
      if (type === 'logout') await api.forceLogoutUser(user.role, user._id);
      if (type === 'reset') await api.sendUserPasswordReset(user.role, user._id);
      if (type === 'verify' || type === 'unverify') await api.verifyAdminUser(user.role, user._id, type === 'verify');
      if (type === 'delete') await api.deleteAdminUserData(user.role, user._id, adminPassword);
      setConfirm(null);
      toast.success(type === 'reset' ? 'Reset link sent.' : 'User action completed.');
      await load();
    } catch (requestError) { toast.error(requestError.response?.data?.message || 'Action failed.'); }
    finally { setBusy(false); }
  };
  const exportUser = async (user) => {
    try { downloadExport((await api.exportAdminUserData(user.role, user._id)).data, user); }
    catch (requestError) { toast.error(requestError.response?.data?.message || 'Unable to export user data.'); }
  };

  return <DashboardLayout title="Users" roleLabel="Admin workspace" navItems={navItems} onRefresh={load} loading={loading}>
    <form className="premium-card mb-3" onSubmit={(event) => { event.preventDefault(); setFilters((current) => ({ ...current, page: 1 })); load(); }}>
      <div className="row g-2 align-items-end">
        <div className="col-12 col-md-4"><label className="form-label" htmlFor="user-search">Search</label><input id="user-search" className="form-control" placeholder="Name, email, phone" value={filters.q} onChange={(event) => setFilters({ ...filters, q: event.target.value })} /></div>
        <div className="col-6 col-md-2"><label className="form-label" htmlFor="user-role">Role</label><select id="user-role" className="form-select" value={filters.role} onChange={(event) => setFilters({ ...filters, role: event.target.value, page: 1 })}><option value="">All</option><option value="donor">Donor</option><option value="patient">Patient</option></select></div>
        <div className="col-6 col-md-2"><label className="form-label" htmlFor="user-status">Status</label><select id="user-status" className="form-select" value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value, page: 1 })}><option value="">All</option><option value="active">Active</option><option value="suspended">Suspended</option><option value="deleted">Deleted</option></select></div>
        <div className="col-6 col-md-2"><label className="form-label" htmlFor="user-group">Blood group</label><select id="user-group" className="form-select" value={filters.bloodGroup} onChange={(event) => setFilters({ ...filters, bloodGroup: event.target.value, page: 1 })}><option value="">All</option>{['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => <option key={group}>{group}</option>)}</select></div>
        <div className="col-6 col-md-2"><label className="form-label" htmlFor="user-city">City</label><input id="user-city" className="form-control" value={filters.city} onChange={(event) => setFilters({ ...filters, city: event.target.value, page: 1 })} /></div>
        <div className="col-6 col-md-3"><label className="form-label" htmlFor="user-from">Joined after</label><input id="user-from" type="date" className="form-control" value={filters.joinedAfter} onChange={(event) => setFilters({ ...filters, joinedAfter: event.target.value, page: 1 })} /></div>
        <div className="col-6 col-md-3"><label className="form-label" htmlFor="user-to">Joined before</label><input id="user-to" type="date" className="form-control" value={filters.joinedBefore} onChange={(event) => setFilters({ ...filters, joinedBefore: event.target.value, page: 1 })} /></div>
        <div className="col-6 col-md-3"><label className="form-label" htmlFor="user-sort">Sort by</label><select id="user-sort" className="form-select" value={filters.sort} onChange={(event) => setFilters({ ...filters, sort: event.target.value, page: 1 })}><option value="createdAt">Date joined</option><option value="lastLoginAt">Last login</option><option value="name">Name</option><option value="role">Role</option></select></div>
        <div className="col-6 col-md-3"><label className="form-label" htmlFor="user-order">Order</label><select id="user-order" className="form-select" value={filters.direction} onChange={(event) => setFilters({ ...filters, direction: event.target.value, page: 1 })}><option value="desc">Newest first</option><option value="asc">Oldest first</option></select></div>
        <div className="col-12"><button className="btn btn-blood-primary" type="submit">Search users</button></div>
      </div>
    </form>
    {error && <div className="alert alert-danger">{error}<button className="btn btn-sm btn-outline-danger ms-2" onClick={load}>Retry</button></div>}
    {loading ? <StockSkeleton count={4} /> : <section className="premium-card">
      <div className="d-flex justify-content-between mb-3"><h2 className="h5 mb-0">Donors and patients</h2><span className="text-muted">{data.total} users</span></div>
      {!data.items.length ? <div className="empty-state">No users match these filters.</div> : <div className="table-responsive"><table className="table align-middle">
        <thead><tr><th>Name / Email</th><th>Phone</th><th>Role</th><th>Blood group</th><th>City</th><th>Status</th><th>Joined</th><th>Last login</th><th>Verified</th><th>Actions</th></tr></thead>
        <tbody>{data.items.map((user) => <tr key={`${user.role}-${user._id}`}>
          <td>{user.name}<small className="d-block text-muted">{user.email}</small></td><td>{user.phone || '—'}</td><td className="text-capitalize">{user.role}</td><td>{user.bloodGroup || '—'}</td><td>{user.city || '—'}</td><td><span className={`badge ${user.status === 'active' ? 'bg-success-subtle text-success' : user.status === 'deleted' ? 'bg-dark-subtle text-dark' : 'bg-warning-subtle text-warning-emphasis'}`}>{user.status}</span></td><td>{new Date(user.createdAt).toLocaleDateString()}</td><td>{user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString() : 'Never'}</td><td>{user.verified ? 'Yes' : 'No'}</td>
          <td><Dropdown align="end"><Dropdown.Toggle size="sm" variant="outline-secondary">Actions</Dropdown.Toggle><Dropdown.Menu>
            <Dropdown.Item onClick={() => openDetails(user)}>View details &amp; activity</Dropdown.Item><Dropdown.Item onClick={() => openEdit(user)}>Edit basic info</Dropdown.Item>
            <Dropdown.Item onClick={() => setConfirm({ type: user.verified ? 'unverify' : 'verify', user })}>{user.verified ? 'Remove verification' : 'Verify user'}</Dropdown.Item>
            <Dropdown.Item onClick={() => setConfirm({ type: user.status === 'suspended' ? 'reactivate' : 'suspend', user })}>{user.status === 'suspended' ? 'Reactivate' : 'Suspend'}</Dropdown.Item>
            <Dropdown.Item onClick={() => setConfirm({ type: 'logout', user })}>Force logout</Dropdown.Item><Dropdown.Item onClick={() => setConfirm({ type: 'reset', user })}>Send reset link</Dropdown.Item>
            <Dropdown.Item onClick={() => exportUser(user)}>Export user data</Dropdown.Item><Dropdown.Item className="text-danger" disabled={user.status === 'deleted'} onClick={() => setConfirm({ type: 'delete', user })}>Delete user data</Dropdown.Item>
          </Dropdown.Menu></Dropdown></td>
        </tr>)}</tbody>
      </table></div>}
      <div className="d-flex justify-content-between align-items-center mt-3"><span className="small text-muted">Page {data.page || 1} of {data.pages || 1}</span><div className="btn-group"><button className="btn btn-sm btn-outline-secondary" disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>Previous</button><button className="btn btn-sm btn-outline-secondary" disabled={filters.page >= data.pages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>Next</button></div></div>
    </section>}
    <UserDetailsModal user={details} activity={activity} onHide={() => setDetails(null)} />
    <UserEditModal user={editing} saving={busy} onHide={() => setEditing(null)} onSave={saveEdit} />
    <UserConfirmModal action={confirm} user={confirm?.user} busy={busy} onCancel={() => setConfirm(null)} onConfirm={runAction} />
  </DashboardLayout>;
}
