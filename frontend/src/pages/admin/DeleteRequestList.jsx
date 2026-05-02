import { useState, useEffect } from 'react';
import { AlertTriangle, ArrowLeft, Users, XCircle, CheckCircle, Clock } from 'lucide-react';
import Panel from '../../components/common/Panel';
import Status from '../../components/common/Status';
import { getAdminDeleteRequests, approveDeleteRequest, rejectDeleteRequest } from '../../services/api';

export default function DeleteRequestList({ onBack }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadRequests();
  }, []);

  async function loadRequests() {
    try {
      const data = await getAdminDeleteRequests();
      setRequests(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleApprove(requestId) {
    if (!confirm('Are you sure you want to APPROVE this request? This will PERMANENTLY DELETE the customer account and all data.')) {
      return;
    }
    setProcessingId(requestId);
    try {
      await approveDeleteRequest(requestId);
      setMessage('Request approved. Account deleted.');
      loadRequests();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setProcessingId(null);
    }
  }

  async function handleReject(requestId) {
    setProcessingId(requestId);
    try {
      await rejectDeleteRequest(requestId);
      setMessage('Request rejected.');
      loadRequests();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <section className="content">
      <header className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button className="ghost" onClick={onBack}><ArrowLeft size={20} /></button>
          <div>
            <h1>Delete Requests</h1>
            <p>Review account deletion requests</p>
          </div>
        </div>
      </header>

      <Panel title="Pending Requests" icon={<AlertTriangle />}>
        {loading ? (
          <p style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>Loading...</p>
        ) : requests.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <div style={{ 
              width: '64px', 
              height: '64px', 
              borderRadius: '50%', 
              background: '#dcfce7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px'
            }}>
              <CheckCircle size={28} color="#22c55e" />
            </div>
            <p style={{ color: '#64748b', marginBottom: '16px' }}>No pending requests</p>
            <button className="primary" onClick={loadRequests}>
              Refresh
            </button>
          </div>
        ) : (
          <>
            {requests.map(request => (
              <div key={request.id} style={{ 
                background: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '12px', 
                padding: '16px',
                marginBottom: '12px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1rem', color: '#1e293b' }}>{request.customerName}</h3>
                    <p style={{ margin: '4px 0 0', fontSize: '0.875rem', color: '#64748b' }}>
                      Account: {request.accountNumber}
                    </p>
                  </div>
                  <span style={{
                    padding: '4px 10px',
                    borderRadius: '20px',
                    fontSize: '0.75rem',
                    fontWeight: '500',
                    background: '#fef3c7',
                    color: '#92400e'
                  }}>
                    <Clock size={12} /> Pending
                  </span>
                </div>
                
                <div style={{ 
                  background: '#fff',
                  borderRadius: '8px',
                  padding: '12px',
                  marginBottom: '12px',
                  fontSize: '0.875rem',
                  color: '#475569'
                }}>
                  <strong>Reason:</strong> {request.reason}
                </div>
                
                <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: '0 0 12px' }}>
                  Requested on: {new Date(request.requestedAt).toLocaleString()}
                </p>
                
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    className="primary" 
                    onClick={() => handleApprove(request.id)}
                    disabled={processingId === request.id}
                    style={{ flex: 1, fontSize: '0.8rem', padding: '10px', background: '#dc2626', borderRadius: '8px' }}
                  >
                    <XCircle size={14} /> {processingId === request.id ? 'Processing...' : 'Approve & Delete'}
                  </button>
                  <button 
                    className="secondary" 
                    onClick={() => handleReject(request.id)}
                    disabled={processingId === request.id}
                    style={{ flex: 1, fontSize: '0.8rem', padding: '10px', borderRadius: '8px' }}
                  >
                    <CheckCircle size={14} /> Reject
                  </button>
                </div>
              </div>
            ))}
          </>
        )}
        <Status text={message} />
      </Panel>
    </section>
  );
}