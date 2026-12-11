import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const GlobalSummary = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/reports/global-summary')
      .then(r => { setSummary(r.data); setLoading(false); })
      .catch(e => { setError(e.response?.data?.message || 'Failed to load summary'); setLoading(false); });
  }, []);

  if (loading) return <div className="loading-row"><div className="spinner"/><span>Loading global summary...</span></div>;
  if (error) return <div className="form-error">{error}</div>;
  if (!summary) return null;

  return (
    <div className="summary-grid">
      {Array.isArray(summary) ? summary.map((dept, i) => (
        <div key={i} className="summary-card">
          <div className="summary-name">{dept.departmentName || dept.name}</div>
          <div className="summary-row"><span>Total Budget</span><span>₹{(dept.totalBudget || 0).toLocaleString('en-IN')}</span></div>
          <div className="summary-row"><span>Remaining</span><span className="text-success">₹{(dept.remainingBudget || 0).toLocaleString('en-IN')}</span></div>
          <div className="summary-row"><span>Projects</span><span>{dept.projectCount || 0}</span></div>
          <div className="summary-bar">
            <div className="summary-bar-fill" style={{ width: `${Math.min(((dept.totalBudget - dept.remainingBudget) / dept.totalBudget) * 100, 100) || 0}%` }} />
          </div>
        </div>
      )) : (
        <div className="summary-card">
          <pre style={{fontSize:'.8rem',color:'#475569'}}>{JSON.stringify(summary, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};

export default GlobalSummary;