import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import DonationConfirmModal from '../../components/donor/DonationConfirmModal';
import StockSkeleton from '../../components/stock/StockSkeleton';
import StockEmpty from '../../components/stock/StockEmpty';
import StatusBadge from '../../components/common/StatusBadge';
import Alert from '../../components/Alert';

const idOf = (item) => item._id || item.id;

export default function DonationRequestsPage() {
  const [requests, setRequests] = useState([]);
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
        api.getDonorRequests(),
        api.getDonorProfile()
      ]);
      setRequests(response.data || []);
      setProfile(profileResponse.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load open donation requests. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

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
      const msg = err.response?.data?.message || 'Could not accept this donation request. Please try again.';
      setModalError(msg);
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

      {pageAlert && (
        <Alert
          type={pageAlert.type}
          message={pageAlert.message}
          onClose={() => setPageAlert(null)}
          autoDismiss={5000}
        />
      )}

      {!loading && !error && !profile?.isAvailable && (
        <Alert type="warning" dismissible={false}>
          Your availability is paused. <Link to="/donor/profile" className="alert-link">Update your profile availability</Link> before accepting a request.
        </Alert>
      )}

      {error && (
        <Alert type="error" onClose={() => setError('')}>
          {error}
          <button type="button" className="btn btn-sm btn-outline-danger ms-3" onClick={load}>Retry</button>
        </Alert>
      )}

      {loading ? (
        <StockSkeleton count={4} type="table" />
      ) : requests.length === 0 ? (
        <StockEmpty message="No requests yet." />
      ) : (
        <div className="row g-3">
          {requests.map((request) => (
            <div className="col-12 col-md-6" key={idOf(request)}>
              <article className="premium-card h-100 d-flex flex-column">
                <div className="d-flex justify-content-between gap-2 mb-3">
                  <span className="blood-badge">{request.bloodGroup}</span>
                  <StatusBadge status={request.status} />
                </div>
                <h2 className="h5 fw-bold">{request.hospital}</h2>
                <p className="small text-muted"><i className="bi bi-geo-alt me-1" />{request.city} · {request.units} unit(s)</p>
                <p className="small">Urgency: <strong>{request.urgency}</strong></p>
                <p className="small text-muted">Required by {new Date(request.requiredDate).toLocaleDateString()}</p>
                <button
                  type="button"
                  className="btn btn-blood-primary mt-auto"
                  disabled={!profile?.isAvailable}
                  onClick={() => { setSelected(request); setSuccess(false); setModalError(''); }}
                >
                  I want to donate
                </button>
              </article>
            </div>
          ))}
        </div>
      )}

      <DonationConfirmModal
        show={!!selected}
        request={selected}
        onHide={closeModal}
        onConfirm={confirm}
        loading={confirming}
        success={success}
        error={modalError}
      />
    </div>
  );
}
