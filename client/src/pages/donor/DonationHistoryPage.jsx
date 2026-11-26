import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import Alert from '../../components/Alert';
import StatsGrid from '../../components/common/StatsGrid';
import Pagination from '../../components/Pagination';
import StockSkeleton from '../../components/stock/StockSkeleton';
import DashboardLayout from '../../components/layout/DashboardLayout';
import donorNavItems from '../../components/donor/donorNavItems';

const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'];
const labelFor = (status) => status.charAt(0).toUpperCase() + status.slice(1);
const badgeClass = (status) => ({
  pending: 'text-bg-warning',
  confirmed: 'text-bg-primary',
  completed: 'text-bg-success',
  cancelled: 'text-bg-secondary'
}[status] || 'text-bg-light');
const dateLabel = (value) => value ? new Date(value).toLocaleDateString() : '—';
const eligibilityLabel = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return date <= new Date() ? 'Eligible now' : date.toLocaleDateString();
};

export default function DonationHistoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') || '';
  const from = searchParams.get('from') || '';
  const to = searchParams.get('to') || '';
  const page = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1);
  const [donations, setDonations] = useState([]);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.getDonorDonations({ status, from, to, page, limit: 10 });
      setDonations(response.data?.data || []);
      setTotal(response.data?.total || 0);
      setSummary(response.data?.summary || {});
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load donation history.');
    } finally {
      setLoading(false);
    }
  }, [from, page, status, to]);

  useEffect(() => { load(); }, [load]);

  const updateParams = (updates) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) params.set(key, String(value)); else params.delete(key);
    });
    if (params.toString() !== searchParams.toString()) setSearchParams(params, { replace: true });
  };
  const rows = donations.map((donation) => (
    <article className="donation-history-card" key={donation._id}>
      <div className="d-flex justify-content-between gap-2 mb-2">
        <strong>{dateLabel(donation.date)}</strong>
        <span className={`badge ${badgeClass(donation.status)}`}>{labelFor(donation.status)}</span>
      </div>
      <dl className="donation-history-details mb-0">
        <div><dt>Patient / Request ID</dt><dd>{donation.requestId || '—'}</dd></div>
        <div><dt>Hospital / Location</dt><dd>{donation.hospital || donation.city}</dd></div>
        <div><dt>Blood Group</dt><dd>{donation.bloodGroup}</dd></div>
        <div><dt>Units</dt><dd>{donation.units}</dd></div>
      </dl>
    </article>
  ));

  return (
    <DashboardLayout title="Donation history" roleLabel="Donor workspace" navItems={donorNavItems} onRefresh={load} loading={loading}>
      <div className="container app-container py-4">
        <div className="mb-4">
          <h2 className="h4 fw-bold mb-1">Donation History</h2>
          <p className="text-muted mb-0">Review your patient requests and completed donations.</p>
        </div>
        <StatsGrid stats={[
          { label: 'Total Donations', value: summary.totalDonations || 0, icon: 'bi-heart-pulse', tone: 'red' },
          { label: 'Total Units', value: summary.totalUnits || 0, icon: 'bi-droplet-half', tone: 'gold' },
          { label: 'Last Donation Date', value: dateLabel(summary.lastDonationDate), icon: 'bi-calendar-check', tone: 'red' },
          { label: 'Next Eligible Date', value: eligibilityLabel(summary.nextEligibleDate), icon: 'bi-calendar2-plus', tone: 'gold' }
        ]} />
        <section className="my-4" aria-label="Filter donation history">
          <div className="row g-3 align-items-end">
            <div className="col-12 col-md-4">
              <label className="form-label" htmlFor="donation-status">Status</label>
              <select id="donation-status" className="form-select" value={status} onChange={(event) => updateParams({ status: event.target.value, page: '' })}>
                <option value="">All statuses</option>
                {STATUSES.map((value) => <option value={value} key={value}>{labelFor(value)}</option>)}
              </select>
            </div>
            <div className="col-6 col-md-3"><label className="form-label" htmlFor="donation-from">From</label><input id="donation-from" className="form-control" type="date" value={from} max={to || undefined} onChange={(event) => updateParams({ from: event.target.value, page: '' })} /></div>
            <div className="col-6 col-md-3"><label className="form-label" htmlFor="donation-to">To</label><input id="donation-to" className="form-control" type="date" value={to} min={from || undefined} onChange={(event) => updateParams({ to: event.target.value, page: '' })} /></div>
            <div className="col-12 col-md-2"><button type="button" className="btn btn-outline-secondary w-100" onClick={() => updateParams({ status: '', from: '', to: '', page: '' })}>Clear filters</button></div>
          </div>
        </section>
        {error && <Alert type="error">{error}<button type="button" className="btn btn-sm btn-outline-danger ms-3" onClick={load}>Retry</button></Alert>}
        {loading ? <StockSkeleton count={4} type="table" /> : donations.length ? (
          <>
            <div className="table-responsive premium-card p-3 donation-history-table">
              <table className="table align-middle mb-0">
                <thead><tr><th>Date</th><th>Patient / Request ID</th><th>Hospital / Location</th><th>Blood Group</th><th>Units</th><th>Status</th></tr></thead>
                <tbody>{donations.map((donation) => <tr key={donation._id}>
                  <td>{dateLabel(donation.date)}</td><td>{donation.requestId || '—'}</td>
                  <td>{donation.hospital || donation.city}</td><td>{donation.bloodGroup}</td><td>{donation.units}</td>
                  <td><span className={`badge ${badgeClass(donation.status)}`}>{labelFor(donation.status)}</span></td>
                </tr>)}</tbody>
              </table>
            </div>
            <div className="donation-history-mobile">{rows}</div>
            <Pagination currentPage={page} totalItems={total} pageSize={10} onPageChange={(nextPage) => updateParams({ page: nextPage > 1 ? nextPage : '' })} />
          </>
        ) : summary.totalRecords === 0 ? (
          <div className="empty-state">
            <h3 className="h5">No donations yet</h3>
            <p className="mb-3">Your donation records will appear here when you respond to a patient request.</p>
            <Link to="/donor/requests" className="btn btn-blood-primary">View Requests</Link>
          </div>
        ) : (
          <div className="empty-state">No donation records match these filters. <button type="button" className="btn btn-link p-0" onClick={() => updateParams({ status: '', from: '', to: '', page: '' })}>Clear filters</button></div>
        )}
      </div>
    </DashboardLayout>
  );
}
