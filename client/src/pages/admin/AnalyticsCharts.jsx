import React from 'react';
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from 'recharts';

const colors = ['#B3122B', '#C9A24B', '#8A0D20', '#D98C00', '#6B6B76'];
const ChartCard = ({ title, children }) => <section className="premium-card h-100">
  <h2 className="h6 mb-3">{title}</h2><div style={{ width: '100%', height: 280 }}>{children}</div>
</section>;

export default function AnalyticsCharts({ analytics }) {
  const daily = Object.values((analytics.newUsersPerDay || []).reduce((result, row) => {
    result[row.date] = result[row.date] || { date: row.date, donors: 0, patients: 0 };
    result[row.date][row.role === 'donor' ? 'donors' : 'patients'] = row.count;
    return result;
  }, {}));
  const requests = Object.values((analytics.requestsByStatusAndBloodGroup || []).reduce((result, row) => {
    result[row.status] = result[row.status] || { status: row.status, count: 0 };
    result[row.status].count += row.count;
    return result;
  }, {}));
  return <div className="row g-3">
    <div className="col-12 col-xl-8"><ChartCard title="New users per day">
      <ResponsiveContainer><BarChart data={daily}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} /><Tooltip /><Legend /><Bar dataKey="donors" stackId="users" fill={colors[0]} /><Bar dataKey="patients" stackId="users" fill={colors[1]} /></BarChart></ResponsiveContainer>
    </ChartCard></div>
    <div className="col-12 col-xl-4"><ChartCard title="Registrations by role">
      <ResponsiveContainer><PieChart><Pie data={analytics.registrationsByRole} dataKey="count" nameKey="role" outerRadius={90} label>{analytics.registrationsByRole.map((entry, index) => <Cell key={entry.role} fill={colors[index % colors.length]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer>
    </ChartCard></div>
    <div className="col-12 col-xl-6"><ChartCard title="Blood requests by status">
      <ResponsiveContainer><BarChart data={requests} layout="vertical"><CartesianGrid strokeDasharray="3 3" /><XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="status" width={130} tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="count" fill={colors[0]} /></BarChart></ResponsiveContainer>
    </ChartCard></div>
    <div className="col-12 col-xl-6"><ChartCard title="Top cities">
      <ResponsiveContainer><BarChart data={analytics.topCities} layout="vertical"><CartesianGrid strokeDasharray="3 3" /><XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="city" width={110} tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="count" fill={colors[1]} /></BarChart></ResponsiveContainer>
    </ChartCard></div>
  </div>;
}
