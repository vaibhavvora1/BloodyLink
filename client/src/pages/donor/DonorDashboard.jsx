import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import BloodGroupSelect from '../../components/forms/BloodGroupSelect';
import StockSkeleton from '../../components/stock/StockSkeleton';
import StatusBadge from '../../components/common/StatusBadge';
import DonationRequestPanel from '../../components/donor/DonationRequestPanel';
import Alert from '../../components/Alert';
import DashboardLayout from '../../components/layout/DashboardLayout';
import donorNavItems from '../../components/donor/donorNavItems';

const idOf = (item) => item._id || item.id;
const pageSize = 5;

export default function DonorDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [matches, setMatches] = useState([]);
  const [offers, setOffers] = useState([]);
  const [form, setForm] = useState({ bloodGroup: user?.bloodGroup || '', city: user?.city || '', availableFrom: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [dashboardAlert, setDashboardAlert] = useState(null);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true); setError('');
    try {
      const [mRes, oRes, pRes] = await Promise.all([api.getDonorMatches(), api.getDonorOffers(), api.getDonorProfile()]);
      setMatches(mRes.data || []); setOffers(oRes.data || []); setProfile(pRes.data);
    } catch (err) { setError(err.response?.data?.message || 'Unable to load your donor dashboard.'); }
    finally { if (!silent) setLoading(false); }
  }, []);

  useEffect(() => {
    load(); const r = () => load({ silent: true }); const t = setInterval(r, 30000);
    window.addEventListener('focus', r); return () => { clearInterval(t); window.removeEventListener('focus', r); };
  }, [load]);

  const history = useMemo(() => {
    const t = search.trim().toLowerCase();
    return [...matches]
      .filter((m) => [m.bloodGroup, m.city, m.request?.hospital, m.patient?.name, m.status].filter(Boolean).join(' ').toLowerCase().includes(t))
      .sort((a, b) => {
        const d1 = new Date(a.appointment?.date || a.createdAt).getTime(), d2 = new Date(b.appointment?.date || b.createdAt).getTime();
        return sort === 'oldest' ? d1 - d2 : d2 - d1;
      });
  }, [matches, search, sort]);

  const pageRows = history.slice((page - 1) * pageSize, page * pageSize);

  const createOffer = async (e) => {
    e.preventDefault(); setDashboardAlert(null);
    try {
      setSaving(true); await api.createDonationOffer(form);
      setDashboardAlert({ type: 'success', message: 'Donation offer published successfully.' });
      setForm({ ...form, availableFrom: '' }); await load();
    } catch (err) {
      setDashboardAlert({ type: 'error', message: err.response?.data?.message || 'Could not publish offer.' });
    } finally { setSaving(false); }
  };

  const eligibleDate = profile?.donationEligibility?.eligibleAfter ? new Date(profile.donationEligibility.eligibleAfter) : null;
  const eligible = profile?.donationEligibility?.eligible !== false;
  const intervalDays = profile?.donationEligibility?.minimumIntervalDays;

  if (loading) return <DashboardLayout title="Donor dashboard" roleLabel="Donor workspace" navItems={donorNavItems} onRefresh={load} loading><div className="container app-container py-5"><StockSkeleton count={4} /></div></DashboardLayout>;

  return (
    <DashboardLayout title="Donor dashboard" roleLabel="Donor workspace" navItems={donorNavItems} onRefresh={load} loading={loading}>
    <div className="container app-container py-5">
      <div className="premium-card p-4 mb-4 d-flex flex-wrap align-items-center justify-content-between gap-3 border-danger-subtle bg-danger-subtle bg-opacity-10">
        <div className="d-flex align-items-center gap-3">
          <img
            src="/BLOOD DONATION.webp"
            alt="Voluntary Donation"
            width="505"
            height="612"
            loading="lazy"
            decoding="async"
            className="rounded-3 shadow-sm"
            style={{ width: '80px', height: '60px', objectFit: 'cover', flexShrink: 0 }}
          />
          <div><span className="badge bg-danger rounded-pill px-2 py-1 mb-1">Donor Dashboard</span><h1 className="h4 fw-bold mb-0">Donation History & Offers</h1></div>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/donor/donations" className="btn btn-blood-primary btn-sm">Donation History</Link>
          <Link to="/donor/requests" className="btn btn-blood-secondary btn-sm">Browse Open Requests</Link>
        </div>
      </div>

      {dashboardAlert && <Alert type={dashboardAlert.type} message={dashboardAlert.message} onClose={() => setDashboardAlert(null)} autoDismiss={5000} />}
      {error && <Alert type="error" onClose={() => setError('')}>{error}<button type="button" className="btn btn-sm btn-outline-danger ms-3" onClick={load}>Retry</button></Alert>}
      <DonationRequestPanel bloodGroup={profile?.bloodGroup || user?.bloodGroup} />
      <div className="row g-4 mb-5">
        <div className="col-12 col-lg-5">
          <form onSubmit={createOffer} className="premium-card form-animate h-100">
            <h2 className="h5 fw-bold">Post a donation offer</h2>
            <p className="text-muted small">Patients can request an offer that matches their blood request.</p>
            <BloodGroupSelect label="Blood group" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} required />
            <div className="mb-3"><label className="form-label small fw-semibold">City</label><input className="form-control" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="City" required /></div>
            <div className="mb-3"><label className="form-label small fw-semibold">Available from</label><input className="form-control" type="date" value={form.availableFrom} onChange={(e) => setForm({ ...form, availableFrom: e.target.value })} min={new Date().toISOString().slice(0, 10)} required /></div>
            <button className="btn btn-blood-primary btn-shine-sweep w-100" type="submit" disabled={saving}>{saving ? 'Publishing…' : 'Publish offer'}</button>
          </form>
        </div>
        <div className="col-12 col-lg-7">
          <div className="premium-card h-100">
            <h2 className="h5 fw-bold">Eligibility</h2>
            <p className="mb-1">{eligible ? intervalDays ? `Based on last donation, ${intervalDays}-day interval is met.` : 'Interval is met.' : `Next eligible date: ${eligibleDate?.toLocaleDateString()}`}</p>
            <p className="small text-muted mb-4">Checked by server. Does not replace clinical screening.</p>
            <h3 className="h6 fw-bold">Your offers</h3>
            {offers.length ? offers.map((o) => (
              <div className="d-flex justify-content-between border-top py-2 small" key={idOf(o)}>
                <span><strong>{o.bloodGroup}</strong> · {o.city}</span>
                <span><span className={`badge ${o.isActive ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>{o.isActive ? 'Available' : 'Inactive'}</span> · {new Date(o.availableFrom).toLocaleDateString()}</span>
              </div>
            )) : <p className="text-muted small mb-0">No offers yet.</p>}
          </div>
        </div>
      </div>

      <section className="mb-5">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-3">
          <div><h2 className="h5 fw-bold mb-1">Donation history</h2><p className="small text-muted mb-0">Approved patient details appear after approval.</p></div>
          <div className="d-flex gap-2">
            <input className="form-control" aria-label="Search donation history" placeholder="Search history" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
            <select className="form-select" aria-label="Sort donation history" value={sort} onChange={(e) => setSort(e.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select>
          </div>
        </div>
        {history.length ? (
          <>
            <div className="table-responsive premium-card p-3">
              <table className="table align-middle mb-0">
                <thead><tr><th>Date</th><th>Hospital / place</th><th>Blood group</th><th>Units</th><th>Patient</th><th>Status</th></tr></thead>
                <tbody>
                  {pageRows.map((m) => (
                    <tr key={idOf(m)}>
                      <td>{new Date(m.appointment?.date || m.createdAt).toLocaleDateString()}</td>
                      <td>{m.appointment?.place || m.request?.hospital || m.city}</td>
                      <td>{m.bloodGroup} · {m.request?.units || '—'} units</td>
                      <td>{m.patient?.name || 'Private until approval'}</td>
                      <td><StatusBadge status={m.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="d-flex justify-content-between align-items-center mt-3 small">
              <span>{history.length} record(s)</span>
              <div className="d-flex gap-2">
                <button type="button" className="btn btn-sm btn-outline-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
                <span className="align-self-center">Page {page} of {Math.max(1, Math.ceil(history.length / pageSize))}</span>
                <button type="button" className="btn btn-sm btn-outline-secondary" disabled={page >= Math.ceil(history.length / pageSize)} onClick={() => setPage(page + 1)}>Next</button>
              </div>
            </div>
          </>
        ) : <div className="empty-state">No donation history yet.</div>}
      </section>
    </div>
    </DashboardLayout>
  );
}