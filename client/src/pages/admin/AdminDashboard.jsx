import React, { useCallback, useEffect, useState, lazy, Suspense } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Modal } from 'react-bootstrap';
import api from '../../services/api';
import StockSkeleton from '../../components/stock/StockSkeleton';
import StatusBadge from '../../components/common/StatusBadge';
import AdminDonationRequests from '../../components/admin/AdminDonationRequests';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Alert from '../../components/Alert';

const MagicBento = lazy(() => import('../../components/ui/MagicBento'));
const DriftWall = lazy(() => import('../../components/ui/DriftWall'));

const adminNavItems = [
  { label: 'Dashboard', icon: 'bi-speedometer2', to: '/admin/dashboard?section=dashboard', active: (location) => location.pathname === '/admin/dashboard' && (new URLSearchParams(location.search).get('section') || 'dashboard') === 'dashboard' },
  { label: 'Requests & Matches', icon: 'bi-diagram-3', to: '/admin/dashboard?section=requests', active: (location) => new URLSearchParams(location.search).get('section') === 'requests' },
  { label: 'Donors', icon: 'bi-heart-pulse', to: '/admin/dashboard?section=donors', active: (location) => new URLSearchParams(location.search).get('section') === 'donors' },
  { label: 'Patients', icon: 'bi-person-vcard', to: '/admin/dashboard?section=patients', active: (location) => new URLSearchParams(location.search).get('section') === 'patients' },
  { label: 'Blood Bank', icon: 'bi-droplet-half', to: '/admin/blood-stock', active: (location) => location.pathname === '/admin/blood-stock' },
  { label: 'Users', icon: 'bi-people', to: '/admin/users', active: (location) => location.pathname === '/admin/users' },
  { label: 'Activity', icon: 'bi-clock-history', to: '/admin/activity', active: (location) => location.pathname === '/admin/activity' },
  { label: 'Analytics', icon: 'bi-bar-chart', to: '/admin/analytics', active: (location) => location.pathname === '/admin/analytics' },
  { label: 'Site Settings', icon: 'bi-sliders', to: '/admin/settings', active: (location) => location.pathname === '/admin/settings' },
  { label: 'Navbar Manager', icon: 'bi-list', to: '/admin/site/navbar', active: (location) => location.pathname === '/admin/site/navbar' },
  { label: 'Footer Manager', icon: 'bi-layout-text-window', to: '/admin/site/footer', active: (location) => location.pathname === '/admin/site/footer' },
  { label: 'Site Config', icon: 'bi-sliders', to: '/admin/site/settings', active: (location) => location.pathname === '/admin/site/settings' },
  { label: 'Hospitals', icon: 'bi-hospital', to: '/admin/dashboard?section=hospitals', active: (location) => new URLSearchParams(location.search).get('section') === 'hospitals' },
  { label: 'Messages', icon: 'bi-chat-left-text', to: '/admin/dashboard?section=messages', active: (location) => new URLSearchParams(location.search).get('section') === 'messages' },
  { label: 'Settings', icon: 'bi-gear', to: '/admin/dashboard?section=settings', active: (location) => new URLSearchParams(location.search).get('section') === 'settings' }
];

const emptyHospital = { name: '', contactPerson: '', phone: '', email: '', city: '', address: '' };
const messageTemplate = 'Your blood donation match has been approved and scheduled. Please review the details below.';

function Empty({ children = 'No records yet.' }) { return <div className="empty-state p-4 text-center text-muted">{children}</div>; }
function FilterBar({ filters, setFilters }) {
  return <div className="row g-2 mb-3">
    <div className="col-12 col-md-4"><select className="form-select" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}><option value="">All statuses</option>{['Requested', 'Pending Admin Approval', 'Approved', 'Scheduled', 'Completed', 'Rejected', 'Cancelled'].map((status) => <option key={status}>{status}</option>)}</select></div>
    <div className="col-12 col-md-3"><select className="form-select" value={filters.bloodGroup} onChange={(e) => setFilters({ ...filters, bloodGroup: e.target.value })}><option value="">All blood groups</option>{['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => <option key={group}>{group}</option>)}</select></div>
    <div className="col-12 col-md-5"><input className="form-control" placeholder="Filter by city" value={filters.city} onChange={(e) => setFilters({ ...filters, city: e.target.value })} /></div>
  </div>;
}

export default function AdminDashboard() {
  const [params] = useSearchParams();
  const section = params.get('section') || 'dashboard';
  const [filters, setFilters] = useState({ status: '', bloodGroup: '', city: '' });
  const [offerStatus, setOfferStatus] = useState('');
  const [stats, setStats] = useState(null);
  const [stock, setStock] = useState([]);
  const [requests, setRequests] = useState([]);
  const [offers, setOffers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [donors, setDonors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionAlert, setActionAlert] = useState(null);
  const [scheduleMatch, setScheduleMatch] = useState(null);
  const [scheduleForm, setScheduleForm] = useState({ date: '', time: '', place: '', hospital: '', address: '', contactPerson: '', instructions: '', messageTemplate });
  const [hospitalForm, setHospitalForm] = useState(emptyHospital);
  const [editingHospitalId, setEditingHospitalId] = useState(null);
  const [contactSelections, setContactSelections] = useState({});

  const loadData = useCallback(async () => {
    setLoading(true); setError('');
    try {
      if (section === 'dashboard') {
        const [dashRes, stockRes] = await Promise.all([api.getAdminDashboard(), api.getPublicStockAvailability()]);
        setStats(dashRes.data); setStock(stockRes.data || []);
      } else if (section === 'requests') {
        const [r, o, m, h] = await Promise.all([api.getAdminRequests(filters), api.getAdminOffers({ ...filters, status: offerStatus }), api.getAdminMatches(filters), api.getAdminHospitals()]);
        setRequests(r.data || []); setOffers(o.data || []); setMatches(m.data || []); setHospitals(h.data || []);
      } else if (section === 'donors') {
        const res = await api.getAdminDonors(); setDonors(res.data || []);
      } else if (section === 'patients') {
        const res = await api.getAdminPatients(); setPatients(res.data || []);
      } else if (section === 'hospitals') {
        const res = await api.getAdminHospitals(); setHospitals(res.data || []);
      } else if (section === 'messages') {
        const res = await api.getAdminMessages(); setMessages(res.data || []);
      }
    } catch (err) { setError(err.response?.data?.message || 'Unable to load admin data.'); }
    finally { setLoading(false); }
  }, [section, filters, offerStatus]);

  useEffect(() => { loadData(); }, [loadData]);

  const act = async (fn, successMessage) => {
    setActionAlert(null);
    try {
      await fn(); setActionAlert({ type: 'success', message: successMessage }); await loadData();
    } catch (err) { setActionAlert({ type: 'error', message: err.response?.data?.message || 'Action could not be completed.' }); }
  };

  const openSchedule = (match) => {
    const rec = hospitals.find((item) => item.name?.toLowerCase() === match.request?.hospital?.toLowerCase());
    setScheduleMatch(match);
    setScheduleForm((prev) => ({ ...prev, hospital: match.request?.hospital || '', place: match.request?.hospital || '', address: rec?.address || '', contactPerson: rec?.contactPerson || '' }));
  };

  const approve = async (match) => {
    try {
      await api.updateMatchStatus(match._id, 'Approved'); openSchedule(match);
      setActionAlert({ type: 'success', message: 'Match approved. Add schedule details.' }); await loadData();
    } catch (err) { setActionAlert({ type: 'error', message: err.response?.data?.message || 'Unable to approve.' }); }
  };

  const submitSchedule = async (e) => {
    e.preventDefault();
    try {
      await api.scheduleMatch(scheduleMatch._id, scheduleForm);
      setActionAlert({ type: 'success', message: 'Scheduled and notified.' }); setScheduleMatch(null); await loadData();
    } catch (err) { setActionAlert({ type: 'error', message: err.response?.data?.message || 'Unable to schedule.' }); }
  };

  const saveHospital = async (e) => {
    e.preventDefault();
    await act(() => editingHospitalId ? api.updateHospital(editingHospitalId, hospitalForm) : api.createHospital(hospitalForm), editingHospitalId ? 'Hospital updated.' : 'Hospital added.');
    setHospitalForm(emptyHospital); setEditingHospitalId(null);
  };

  const title = ({ dashboard: 'Dashboard', requests: 'Requests & Matches', donors: 'Donors', patients: 'Patients', hospitals: 'Hospitals', messages: 'Messages', settings: 'Settings' })[section] || 'Dashboard';

  return <DashboardLayout title={title} roleLabel="Admin workspace" navItems={adminNavItems} onRefresh={loadData} loading={loading}>
    {actionAlert && <Alert type={actionAlert.type} message={actionAlert.message} onClose={() => setActionAlert(null)} autoDismiss={5000} />}
    {error && <Alert type="error" message={error} onClose={() => setError('')} />}
    {loading ? <StockSkeleton count={4} /> : <>
      {section === 'dashboard' && <Suspense fallback={<StockSkeleton count={4} />}>
        <MagicBento stats={stats} stock={stock} />
        <DriftWall />
      </Suspense>}
      {section === 'requests' && <>
        <AdminDonationRequests /><FilterBar filters={filters} setFilters={setFilters} />
        <section className="premium-card mb-4"><h2 className="h5 fw-bold">Blood requests</h2>{requests.length ? <div className="table-responsive"><table className="table align-middle"><thead><tr><th>Group / units</th><th>Patient</th><th>Hospital / city</th><th>Required</th><th>Status</th><th>Contact hospital</th></tr></thead><tbody>{requests.map((r) => <tr key={r._id}><td><span className="blood-badge">{r.bloodGroup}</span><div className="small text-muted">{r.units} units</div></td><td>{r.patient?.name || 'Patient'}<div className="small text-muted">{r.patient?.phone}</div></td><td>{r.hospital}<div className="small text-muted">{r.city}</div></td><td>{new Date(r.requiredDate).toLocaleDateString()}</td><td><StatusBadge status={r.status} /></td><td><div className="d-flex gap-2"><select aria-label="Choose hospital" className="form-select form-select-sm" value={contactSelections[r._id] || ''} onChange={(e) => setContactSelections({ ...contactSelections, [r._id]: e.target.value })}><option value="">Choose hospital</option>{hospitals.map((h) => <option key={h._id} value={h._id}>{h.name}</option>)}</select><button className="btn btn-sm btn-outline-danger" disabled={!contactSelections[r._id]} onClick={() => act(() => api.contactHospital(r._id, contactSelections[r._id]), 'Hospital contact logged.')}>Contact</button></div></td></tr>)}</tbody></table></div> : <Empty>No requests yet.</Empty>}</section>
        <section className="premium-card mb-4"><h2 className="h5 fw-bold">Donor-patient matches</h2>{matches.length ? <div className="table-responsive"><table className="table align-middle"><thead><tr><th>Patient</th><th>Donor</th><th>Group / city</th><th>Status</th><th>Actions</th></tr></thead><tbody>{matches.map((m) => <tr key={m._id}><td>{m.patient?.name || 'Patient'}</td><td>{m.donor?.name || 'Donor'}</td><td>{m.bloodGroup} · {m.city}</td><td><StatusBadge status={m.status} /></td><td className="d-flex flex-wrap gap-2">{m.status === 'Pending Admin Approval' && <><button className="btn btn-sm btn-success" onClick={() => approve(m)}>Approve</button><button className="btn btn-sm btn-outline-danger" onClick={() => act(() => api.updateMatchStatus(m._id, 'Rejected', 'Rejected by administrator'), 'Match rejected.')}>Reject</button></>}{m.status === 'Approved' && <button className="btn btn-sm btn-blood-primary" onClick={() => openSchedule(m)}>Schedule & notify</button>}{m.status === 'Scheduled' && <button className="btn btn-sm btn-outline-success" onClick={() => act(() => api.updateMatchStatus(m._id, 'Completed'), 'Match completed.')}>Mark completed</button>}</td></tr>)}</tbody></table></div> : <Empty>No matches yet.</Empty>}</section>
        <section className="premium-card"><div className="d-flex justify-content-between align-items-center mb-2"><h2 className="h5 fw-bold mb-0">Donation offers</h2><select aria-label="Filter offers" className="form-select form-select-sm dashboard-offer-filter" value={offerStatus} onChange={(e) => setOfferStatus(e.target.value)}><option value="">All statuses</option><option value="Available">Available</option><option value="Inactive">Inactive</option></select></div>{offers.length ? <div className="table-responsive"><table className="table align-middle"><thead><tr><th>Donor</th><th>Group</th><th>City</th><th>Availability</th><th>Status</th><th>Actions</th></tr></thead><tbody>{offers.map((o) => <tr key={o._id}><td>{o.donor?.name || 'Donor'}</td><td>{o.bloodGroup}</td><td>{o.city}</td><td>{new Date(o.availableFrom).toLocaleDateString()}</td><td><span className={`badge ${o.isActive ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>{o.isActive ? 'Available' : 'Inactive'}</span></td><td><div className="d-flex gap-2"><button className="btn btn-sm btn-outline-secondary" onClick={() => act(() => api.updateAdminOfferStatus(o._id, !o.isActive), 'Availability updated.')}>{o.isActive ? 'Deactivate' : 'Activate'}</button><button className="btn btn-sm btn-outline-danger" onClick={() => window.confirm('Delete offer?') && act(() => api.deleteAdminOffer(o._id), 'Offer deleted.')}>Delete</button></div></td></tr>)}</tbody></table></div> : <Empty>No offers yet.</Empty>}</section>
      </>}
      {section === 'donors' && <section className="premium-card"><h2 className="h5">Donor management</h2>{donors.length ? <div className="table-responsive"><table className="table align-middle"><thead><tr><th>Name</th><th>Contact</th><th>Group</th><th>City</th><th>Status</th><th /></tr></thead><tbody>{donors.map((d) => { const blk = d.isBlocked === true || d.isActive === false; return <tr key={d._id}><td>{d.name}</td><td>{d.email}<br />{d.phone}</td><td>{d.bloodGroup}</td><td>{d.city}</td><td>{blk ? 'Blocked' : d.isAvailable ? 'Available' : 'Unavailable'}</td><td><div className="d-flex gap-2"><button className={`btn btn-sm ${blk ? 'btn-outline-success' : 'btn-outline-warning'}`} onClick={() => act(() => api.updateAdminDonorStatus(d._id, { isActive: true, isBlocked: !blk }), blk ? 'Donor unblocked.' : 'Donor blocked.')}>{blk ? 'Unblock' : 'Block'}</button><button className="btn btn-sm btn-outline-danger" onClick={() => window.confirm('Delete donor?') && act(() => api.deleteAdminDonor(d._id), 'Donor deleted.')}>Delete</button></div></td></tr>; })}</tbody></table></div> : <Empty>No donors yet.</Empty>}</section>}
      {section === 'patients' && <section className="premium-card"><h2 className="h5">Patient management</h2>{patients.length ? <div className="table-responsive"><table className="table align-middle"><thead><tr><th>Name</th><th>Contact</th><th>Blood group</th><th>City</th><th>Hospital</th><th /></tr></thead><tbody>{patients.map((p) => <tr key={p._id}><td>{p.name}</td><td>{p.email}<br />{p.phone}</td><td>{p.bloodGroup}</td><td>{p.city}</td><td>{p.hospital}</td><td><button className="btn btn-sm btn-outline-danger" onClick={() => window.confirm('Delete patient?') && act(() => api.deleteAdminPatient(p._id), 'Patient deleted.')}>Delete</button></td></tr>)}</tbody></table></div> : <Empty>No patients yet.</Empty>}</section>}
      {section === 'hospitals' && <div className="row g-4"><div className="col-12 col-xl-5"><form className="premium-card" onSubmit={saveHospital}><h2 className="h5">{editingHospitalId ? 'Update hospital' : 'Add hospital'}</h2>{[['name', 'Hospital name'], ['contactPerson', 'Contact person'], ['phone', 'Phone'], ['email', 'Email'], ['city', 'City'], ['address', 'Address']].map(([k, l]) => <div className="mb-3" key={k}><label className="form-label small fw-semibold">{l}</label><input className="form-control" required={k !== 'address'} type={k === 'email' ? 'email' : 'text'} value={hospitalForm[k]} onChange={(e) => setHospitalForm({ ...hospitalForm, [k]: e.target.value })} /></div>)}<div className="d-flex gap-2"><button className="btn btn-blood-primary" type="submit">{editingHospitalId ? 'Save' : 'Add'}</button>{editingHospitalId && <button className="btn btn-outline-secondary" type="button" onClick={() => { setEditingHospitalId(null); setHospitalForm(emptyHospital); }}>Cancel</button>}</div></form></div><div className="col-12 col-xl-7"><section className="premium-card"><h2 className="h5">Hospital directory</h2>{hospitals.length ? hospitals.map((h) => <div className="hospital-row" key={h._id}><div><strong>{h.name}</strong><div className="small text-muted">{h.contactPerson} · {h.city} · {h.phone}</div></div><div className="d-flex gap-2"><button className="btn btn-sm btn-outline-secondary" onClick={() => { setEditingHospitalId(h._id); setHospitalForm(Object.fromEntries(Object.keys(emptyHospital).map((k) => [k, h[k] || '']))); }}>Edit</button><button className="btn btn-sm btn-outline-danger" onClick={() => act(() => api.deleteHospital(h._id), 'Hospital removed.')}>Delete</button></div></div>) : <Empty>No hospitals.</Empty>}</section></div></div>}
      {section === 'messages' && <section className="premium-card"><h2 className="h5">Scheduled donation messages</h2>{messages.length ? messages.map((m) => <article className="notification-row" key={m._id}><div className="d-flex justify-content-between gap-3"><strong>{m.title}</strong><small className="text-muted">{new Date(m.createdAt).toLocaleString()}</small></div><p className="mb-1">{m.message}</p></article>) : <Empty>No messages.</Empty>}</section>}
      {section === 'settings' && <section className="premium-card"><h2 className="h5">Settings</h2><p className="mb-0 text-muted">Protected admin session.</p></section>}
    </>}
    <Modal show={!!scheduleMatch} onHide={() => setScheduleMatch(null)} centered size="lg"><form onSubmit={submitSchedule}><Modal.Header closeButton><Modal.Title>Schedule approved donation</Modal.Title></Modal.Header><Modal.Body><div className="row g-3">{[['date', 'Date', 'date'], ['time', 'Time', 'time'], ['place', 'Place', 'text'], ['hospital', 'Hospital', 'text'], ['address', 'Address', 'text'], ['contactPerson', 'Contact person', 'text']].map(([k, l, t]) => <div className="col-12 col-md-6" key={k}><label className="form-label">{l}</label><input className="form-control" type={t} min={t === 'date' ? new Date().toISOString().slice(0, 10) : undefined} required value={scheduleForm[k]} onChange={(e) => setScheduleForm({ ...scheduleForm, [k]: e.target.value })} /></div>)}<div className="col-12"><label className="form-label">Instructions</label><textarea className="form-control" rows="2" required value={scheduleForm.instructions} onChange={(e) => setScheduleForm({ ...scheduleForm, instructions: e.target.value })} /></div><div className="col-12"><label className="form-label">Message</label><textarea className="form-control" rows="3" required value={scheduleForm.messageTemplate} onChange={(e) => setScheduleForm({ ...scheduleForm, messageTemplate: e.target.value })} /></div></div></Modal.Body><Modal.Footer><button type="button" className="btn btn-outline-secondary" onClick={() => setScheduleMatch(null)}>Cancel</button><button type="submit" className="btn btn-blood-primary">Schedule and send</button></Modal.Footer></form></Modal>
  </DashboardLayout>;
}
