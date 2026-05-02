import React from 'react';

export default function Panel({ title, icon, children }) {
  return (
    <section className="panel">
      <div className="panel-title">
        <div className="panel-title-icon">
          {React.cloneElement(icon, { size: 16 })}
        </div>
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  );
}
