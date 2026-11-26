import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import DonationConfirmModal from '../../components/donor/DonationConfirmModal';
import StockSkeleton from '../../components/stock/StockSkeleton';
import StockEmpty from '../../components/stock/StockEmpty';
import StatusBadge from '../../components/common/StatusBadge';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/Pagination';
import Alert from '../../components/Alert';

const GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const URGENCY = ['Critical', 'Urgent', 'Normal'];
const idOf = (item) => item._id || item.id;

export default function DonationRequestsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = (searchParams.get('search') || '').slice(0, 50);
  const bloodGroup = searchParams.get('bloodGroup') || '';
  const urgency = searchParams.get('urgency') || '';
  const page = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1);
  const [requests, setRequests] = useState([]);
  const [total, setTotal] = useState(0);
  const [profile, setProfile] = useState(null);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [modalError, setModalError] = useState('');
  const [pageAlert, setPageAlert] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [response, profileResponse] = await Promise.all([
        api.getDonorRequests({ search, bloodGroup, urgency, page, limit: 10 }),
        api.getDonorProfile()
      ]);
      setRequests(response.data?.data || []);
      setTotal(response.data?.total || 0);
      setProfile(profileResponse.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load open donation requests. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [bloodGroup, page, search, urgency]);

  useEffect(() => { load(); }, [load]);

  const updateParams = useCallback((updates) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) params.set(key, String(value)); else params.delete(key);
    });
    if (params.toString() !== searchParams.toString()) setSearchParams(params, { replace: true });
  }, [searchParams, setSearchParams]);

  const confirm = async () => {
    if (!selected) return;
    try {
      setConfirming(true);
      setModalError('');
      await api.acceptBloodRequest(idOf(selected));
      setSuccess(true);
      setPageAlert({ type: 'success', message: 'Your interest was submitted for admin approval.' });
      await load();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Could not accept this donation request. Please try again.');
    } finally {
      setConfirming(false);
    }
  };

  const closeModal = () => {
    setSelected(null);
    setSuccess(false);
    setModalError('');
  };

  return (
    <div className="container app-container py-5">
      <div className="mb-4">
        <span className="badge bg-danger-subtle text-danger rounded-pill px-3 py-2 mb-2">Donor matching</span>
        <h1 className="h3 fw-bold mb-1">Open patient requests</h1>
        <p className="text-muted small mb-0">Patient names and contact details stay private until admin approval.</p>
      </div>
      {pageAlert && <Alert type={pageAlert.type} message={pageAlert.message} onClose={() => setPageAlert(null)} autoDismiss={5000} />}
      {!loading && !error && !profile?.isAvailable && <Alert type="warning" dismissible={false}>Your availability is paused.</Alert>}
      {error && <Alert type="error">{error}<button type="button" className="btn btn-sm btn-outline-danger ms-3" onClick={load}>Retry</button></Alert>}
      <div className="mb-3">
        <SearchBar
          value={search}
          onSearch={(value) => updateParams({ search: value, page: '' })}
          placeholder="Search by blood group, city, hospital or urgency"
          bloodGroups={GROUPS}
          bloodGroup={bloodGroup}
          urgencyOptions={URGENCY}
          urgency={urgency}
          onFilterChange={(key, value) => updateParams({ [key]: value, page: '' })}
        />
      </div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="small text-muted" aria-live="polite">{total} result{total === 1 ? '' : 's'}</span>
      </div>
      {loading ? <StockSkeleton count={4} /> : requests.length === 0 ? (
        search ? <div className="empty-state">No results for &ldquo;{search}&rdquo;.</div> : <StockEmpty message="No open requests match these filters." />
      ) : (
        <div className="row g-3">
          {requests.map((request) => (
            <div className="col-12 col-md-6" key={idOf(request)}>
              <article className="premium-card h-100 d-flex flex-column">
                <div className="d-flex justify-content-between gap-2 mb-3"><span className="blood-badge">{request.bloodGroup}</span><StatusBadge status={request.status} /></div>
                <h2 className="h5 fw-bold">{request.hospital}</h2>
                <p className="small text-muted"><i className="bi bi-geo-alt me-1" />{request.city} · {request.units} unit(s)</p>
                <p className="small">Urgency: <strong>{request.urgency === 'Immediate' ? 'Critical' : request.urgency}</strong></p>
                <p className="small text-muted">Required by {new Date(request.requiredDate).toLocaleDateString()}</p>
                <button type="button" className="btn btn-blood-primary mt-auto" disabled={!profile?.isAvailable} onClick={() => { setSelected(request); setSuccess(false); setModalError(''); }}>I want to donate</button>
              </article>
            </div>
          ))}
        </div>
      )}
      {!loading && total > 0 && <Pagination currentPage={page} totalItems={total} pageSize={10} onPageChange={(nextPage) => updateParams({ page: nextPage > 1 ? nextPage : '' })} />}
      <DonationConfirmModal show={!!selected} request={selected} onHide={closeModal} onConfirm={confirm} loading={confirming} success={success} error={modalError} />
    </div>
  );
}
