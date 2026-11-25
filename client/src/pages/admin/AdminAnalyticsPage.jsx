import React, { lazy, Suspense, useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StockSkeleton from '../../components/stock/StockSkeleton';
import api from '../../services/api';

const MagicBento = lazy(() => import('../../components/ui/MagicBento'));
const AnalyticsCharts = lazy(() => import('./AnalyticsCharts'));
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

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [stats, setStats] = useState(null);
  const [stock, setStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [analyticsResponse, dashboardResponse, stockResponse] = await Promise.all([
        api.getAdminAnalytics(), api.getAdminDashboard(), api.getPublicStockAvailability()
      ]);
      setAnalytics(analyticsResponse.data);
      setStats(dashboardResponse.data);
      setStock(stockResponse.data || []);
    } catch (requestError) { setError(requestError.response?.data?.message || 'Unable to load analytics.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  return <DashboardLayout title="Analytics" roleLabel="Admin workspace" navItems={navItems} onRefresh={load} loading={loading}>
    {error && <div className="alert alert-danger" role="alert">{error}<button type="button" className="btn btn-sm btn-outline-danger ms-2" onClick={load}>Retry</button></div>}
    {loading ? <StockSkeleton count={4} /> : analytics && <>
      <Suspense fallback={<StockSkeleton count={4} />}><MagicBento stats={stats} stock={stock} /></Suspense>
      <div className="row g-3 my-1">
        <div className="col-6"><div className="premium-card"><span className="small text-muted">Active users · last 24 hours</span><div className="h2 mb-0">{analytics.activeUsers.daily}</div></div></div>
        <div className="col-6"><div className="premium-card"><span className="small text-muted">Active users · last 7 days</span><div className="h2 mb-0">{analytics.activeUsers.weekly}</div></div></div>
      </div>
      <Suspense fallback={<StockSkeleton count={4} />}><AnalyticsCharts analytics={analytics} /></Suspense>
      <section className="premium-card mt-3"><h2 className="h5">Page views · last 30 days</h2>
        {!analytics.pageViews.length ? <p className="text-muted mb-0">No consented page views have been recorded.</p> : <div className="table-responsive"><table className="table mb-0"><thead><tr><th>Path</th><th>Views</th><th>Distinct daily visitors</th></tr></thead><tbody>{analytics.pageViews.map((row) => <tr key={row.path}><td>{row.path}</td><td>{row.views}</td><td>{row.visitors}</td></tr>)}</tbody></table></div>}
      </section>
    </>}
  </DashboardLayout>;
}
