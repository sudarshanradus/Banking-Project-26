import React from 'react';

export default function Metric({ icon, label, value, action }) {
  return (
    <div className="metric">
      <div className="metric-icon">
        {React.cloneElement(icon, { size: 18 })}
      </div>
      <span>{label}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <strong>{value}</strong>
        {action && <span style={{ cursor: 'pointer' }}>{action}</span>}
      </div>
    </div>
  );
}