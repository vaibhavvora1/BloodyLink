import React from 'react';

export default function SettingsHistoryTab({ entries, loading, error }) {
  if (loading) return <div className="settings-card text-center"><div className="spinner-border text-danger" role="status"><span className="visually-hidden">Loading history</span></div></div>;
  if (error) return <div className="alert alert-danger" role="alert">{error}</div>;
  if (!entries.length) return <div className="settings-card text-muted">No settings changes have been recorded.</div>;
  return <section className="settings-card">
    <h2 className="h5">Change history</h2>
    <div className="table-responsive"><table className="table align-middle">
      <thead><tr><th>When</th><th>Who</th><th>Action</th><th>Changes</th><th>IP</th></tr></thead>
      <tbody>{entries.map((entry) => <tr key={entry._id}>
        <td>{new Date(entry.createdAt).toLocaleString()}</td>
        <td>{entry.actorId}</td>
        <td>{entry.action}</td>
        <td><ul className="mb-0 ps-3">{entry.changes.map((change, index) => <li key={`${change.field}-${index}`}><code>{change.field}</code></li>)}</ul></td>
        <td>{entry.ip || 'Not recorded'}</td>
      </tr>)}</tbody>
    </table></div>
    <p className="small text-muted mb-0">Showing the latest 100 administrator changes.</p>
  </section>;
}
