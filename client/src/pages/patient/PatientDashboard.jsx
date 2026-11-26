import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StockSkeleton from '../../components/stock/StockSkeleton';
import StatusBadge from '../../components/common/StatusBadge';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatsGrid from '../../components/common/StatsGrid';
import Alert from '../../components/Alert';
import RotatingText from '../../components/ui/RotatingText';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/Pagination';

const patientNavItems = [
  { label: 'Dashboard', icon: 'bi-speedometer2', to: '/patient/dashboard' },
  { label: 'Create Request', icon: 'bi-plus-circle', to: '/patient/request' },
  { label: 'Profile', icon: 'bi-person-circle', to: '/patient/profile' }
];

const idOf = (item) => item._id || item.id;

export default function PatientDashboard() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get('q') || '').slice(0, 50);
  const page = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1);

  const [requests, setRequests] = useState([]);
  const [requestSummary, setRequestSummary] = useState({ total: 0, pending: 0, fulfilled: 0 });
  const [requestTotal, setRequestTotal] = useState(0);
  const [offers, setOffers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sendingId, setSendingId] = useState('');
  const [dashboardAlert, setDashboardAlert] = useState(null);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true); setError('');
    try {
      const [rRes, oRes, mRes, nRes] = await Promise.all([
        api.getPatientRequests({ search: query, page, limit: 10 }),
        api.getDonationOffers({ bloodGroup: user?.bloodGroup || '' }),
        api.getPatientMatches(),
        api.getPatientNotifications()
      ]);
      setRequests(rRes.data?.data || []);
      setRequestSummary(rRes.data?.summary || { total: 0, pending: 0, fulfilled: 0 });
      setRequestTotal(rRes.data?.total || 0);
      setOffers(oRes.data || []); setMatches(mRes.data || []); setNotifications(nRes.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your patient dashboard.');
    } finally { if (!silent) setLoading(false); }
  }, [page, query, user?.bloodGroup]);

  useEffect(() => {
    load(); const r = () => load({ silent: true }); const t = setInterval(r, 30000);
    window.addEventListener('focus', r); return () => { clearInterval(t); window.removeEventListener('focus', r); };
  }, [load]);

  const updateSearch = useCallback((value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set('q', value.slice(0, 50)); else params.delete('q');
    params.delete('page');
    if (params.toString() !== searchParams.toString()) setSearchParams(params, { replace: true });
  }, [searchParams, setSearchParams]);

  const changePage = (nextPage) => {
    const params = new URLSearchParams(searchParams);
    if (nextPage > 1) params.set('page', String(nextPage)); else params.delete('page');
    setSearchParams(params);
  };

  const requestOffer = async (offer) => {
    setDashboardAlert(null);
    try {
      setSendingId(idOf(offer));
      await api.requestDonationOffer(idOf(offer));
      setDashboardAlert({ type: 'success', message: 'Request sent for administrative approval.' });
      await load();
    } catch (err) {
      setDashboardAlert({ type: 'error', message: err.response?.data?.message || 'Could not request this donor. Please try again.' });
    } finally { setSendingId(''); }
  };

  return (
    <DashboardLayout title="Your requests and matches" roleLabel="Patient workspace" navItems={patientNavItems} onRefresh={() => load()} loading={loading}>
      {dashboardAlert && <Alert type={dashboardAlert.type} message={dashboardAlert.message} onClose={() => setDashboardAlert(null)} autoDismiss={5000} />}
      {error && <Alert type="error" onClose={() => setError('')}>{error}<button type="button" className="btn btn-sm btn-outline-danger ms-3" onClick={() => load()}>Retry</button></Alert>}
      {loading ? <StockSkeleton count={3} /> : (
        <>
          <div className="premium-card p-3 mb-4 d-flex flex-wrap align-items-center justify-content-between gap-3 border-danger-subtle bg-danger-subtle bg-opacity-10">
            <div className="d-flex align-items-center gap-3">
              <img
                src="/images.webp"
                alt="Urgent Dispatch"
                width="494"
                height="619"
                loading="lazy"
                decoding="async"
                className="rounded-circle shadow-sm"
                style={{ width: '48px', height: '48px', objectFit: 'cover', flexShrink: 0 }}
              />
              <div>
                <small className="text-danger text-uppercase fw-bold tracking-wide">Live Coordination</small>
                <div className="fs-6 fw-bold"><RotatingText texts={['Urgent Blood Needed', 'Verified Donors Nearby', 'Rapid Response']} /></div>
              </div>
            </div>
            <Link to="/patient/request" className="btn btn-blood-primary btn-shine-sweep btn-sm"><i className="bi bi-plus-lg me-1" />New Blood Request</Link>
          </div>

          <StatsGrid stats={[
            { label: 'Total Requests', value: requestSummary.total, icon: 'bi-clipboard-heart', tone: 'red' },
            { label: 'Pending', value: requestSummary.pending, icon: 'bi-hourglass-split', tone: 'gold' },
            { label: 'Fulfilled', value: requestSummary.fulfilled, icon: 'bi-check2-circle', tone: 'red' },
            { label: 'Nearby Donors', value: offers.length, icon: 'bi-geo-alt', tone: 'gold' }
          ]} />

          <section className="my-5">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
              <h2 className="h5 fw-bold mb-0">Your blood requests</h2>
              <span className="text-muted small" aria-live="polite">
                {query ? `${requestTotal} result${requestTotal === 1 ? '' : 's'}` : `${requestTotal} total`}
              </span>
            </div>
            <div className="mb-3">
              <SearchBar value={query} onSearch={updateSearch} placeholder="Search by request ID, blood group, hospital, city or status" />
            </div>

            {requests.length ? (
              <div className="row g-3">
                {requests.map((req) => (
                  <div className="col-12 col-lg-6" key={idOf(req)}>
                    <article className="premium-card h-100">
                      <div className="d-flex justify-content-between gap-2 mb-3"><span className="blood-badge">{req.bloodGroup}</span><StatusBadge status={req.status} /></div>
                      <h3 className="h6 fw-bold">{req.hospital}</h3>
                      <p className="text-muted small mb-3">{req.city} · {req.units} unit(s) · {req.urgency}</p>
                      <div className="small d-flex flex-wrap justify-content-between gap-2 border-top pt-3"><span>Required: {new Date(req.requiredDate).toLocaleDateString()}</span><span>Contact: {req.contactPhone}</span></div>
                    </article>
                  </div>
                ))}
              </div>
            ) : query ? (
              <div className="empty-state">
                No results for &ldquo;{query}&rdquo;.{' '}
                <button type="button" className="btn btn-link p-0 align-baseline" onClick={() => updateSearch('')}>Clear search</button>
              </div>
            ) : <div className="empty-state">No requests yet. <Link to="/patient/request">Create your first request</Link>.</div>}
            <Pagination currentPage={page} totalItems={requestTotal} pageSize={10} onPageChange={changePage} />
          </section>

          <section className="mb-5">
            <div className="d-flex justify-content-between align-items-center mb-3"><h2 className="h5 fw-bold mb-0">Available donation offers</h2></div>
            {offers.length ? (
              <div className="row g-3">
                {offers.map((offer) => (
                  <div className="col-12 col-md-6 col-xl-4" key={idOf(offer)}>
                    <article className="premium-card h-100">
                      <div className="d-flex justify-content-between mb-3"><span className="blood-badge">{offer.bloodGroup}</span><span className="badge bg-success-subtle text-success">Available</span></div>
                      <h3 className="h6 fw-bold">Available donor</h3>
                      <p className="small text-muted"><i className="bi bi-geo-alt me-1" />{offer.city}</p>
                      <p className="small text-muted">Available from {new Date(offer.availableFrom).toLocaleDateString()}</p>
                      <button type="button" className="btn btn-outline-danger w-100" disabled={sendingId === idOf(offer) || !requestSummary.openBloodGroups?.includes(offer.bloodGroup)} onClick={() => requestOffer(offer)}>{sendingId === idOf(offer) ? 'Sending…' : 'Request this donor'}</button>
                    </article>
                  </div>
                ))}
              </div>
            ) : <div className="empty-state">No available donor offers yet.</div>}
          </section>

          <section className="mb-5">
            <h2 className="h5 fw-bold mb-3">Matches</h2>
            {matches.length ? (
              <div className="table-responsive premium-card p-3">
                <table className="table align-middle mb-0">
                  <thead><tr><th>Blood group</th><th>City</th><th>Status</th><th>Donor</th><th>Schedule</th></tr></thead>
                  <tbody>
                    {matches.map((match) => (
                      <tr key={idOf(match)}>
                        <td>{match.bloodGroup}</td><td>{match.city}</td><td><StatusBadge status={match.status} /><div className="small text-muted mt-1">{(match.statusHistory || []).map((step) => step.status).join(' → ')}</div></td>
                        <td>{match.donor?.name || 'Private until approval'}{match.donor?.phone && <div className="small text-muted">{match.donor.phone}</div>}</td>
                        <td>{match.appointment ? `${new Date(match.appointment.date).toLocaleDateString()} · ${match.appointment.time} · ${match.appointment.hospital}` : 'Awaiting admin scheduling'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <div className="empty-state">No matches yet.</div>}
          </section>
        </>
      )}
    </DashboardLayout>
  );
}