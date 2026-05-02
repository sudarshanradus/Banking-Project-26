import { useState } from 'react';
import { AlertTriangle, ArrowLeft, Trash2, CheckCircle } from 'lucide-react';
import Panel from '../../components/common/Panel';
import Input from '../../components/common/Input';
import Status from '../../components/common/Status';
import { createDeleteRequest, getMyDeleteRequest, customerLogout } from '../../services/api';

export default function DeleteAccountPage({ customer, onBack }) {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  async function handleSubmit() {
    console.log('handleSubmit called', { reason, showConfirm, loading });
    
    if (reason.length < 10) {
      setMessage('Please provide a detailed reason (at least 10 characters)');
      return;
    }
    
    if (!showConfirm) {
      setShowConfirm(true);
      setMessage('Please confirm your decision to delete your account.');
      return;
    }

    setLoading(true);
    setMessage('');
    try {
      console.log('Calling createDeleteRequest with:', customer.accountNumber, reason);
      const result = await createDeleteRequest(customer.accountNumber, reason);
      console.log('Result:', result);
      setMessage('Delete request submitted. Admin will review your request.');
      setTimeout(() => {
        customerLogout();
        window.location.href = '/';
      }, 2000);
    } catch (error) {
      console.error('Error submitting:', error);
      setMessage(error.message || 'Failed to submit request');
      setShowConfirm(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="content">
      <header className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button className="ghost" onClick={onBack}><ArrowLeft size={20} /></button>
          <div>
            <h1>Delete Account</h1>
            <p>Request to close your account</p>
          </div>
        </div>
      </header>

      <Panel title="Account Deletion Request" icon={<AlertTriangle />}>
        <div style={{ 
          padding: '16px', 
          background: '#fef2f2', 
          border: '1px solid #fecaca', 
          borderRadius: '8px',
          marginBottom: '20px'
        }}>
          <p style={{ color: '#dc2626', fontWeight: '500', margin: 0 }}>
            ⚠️ Warning: This action cannot be undone!
          </p>
          <p style={{ color: '#991b1b', fontSize: '0.875rem', marginTop: '8px' }}>
            Once your account is deleted, all your data including balance, transaction history, and goals will be permanently removed.
          </p>
        </div>

        <div className="form">
          <Input 
            label="Reason for deleting account" 
            value={reason} 
            onChange={setReason}
            placeholder="Please explain why you want to close your account..."
          />
          
          {!showConfirm ? (
            <button 
              className="secondary" 
              onClick={handleSubmit}
              disabled={loading || reason.length < 10}
              style={{ width: '100%' }}
            >
              {loading ? 'Processing...' : 'Continue'}
            </button>
          ) : (
            <div style={{ 
              padding: '16px', 
              background: '#fef3c7', 
              border: '1px solid #fde047', 
              borderRadius: '8px',
              marginBottom: '12px'
            }}>
              <p style={{ color: '#92400e', fontWeight: '500', marginBottom: '12px' }}>
                Are you absolutely sure? Type your account number <strong>{customer.accountNumber}</strong> to confirm.
              </p>
              <div className="split">
                <button 
                  className="ghost" 
                  onClick={() => setShowConfirm(false)}
                >
                  Cancel
                </button>
                <button 
                  className="primary" 
                  onClick={handleSubmit}
                  disabled={loading}
                  style={{ background: '#dc2626' }}
                >
                  {loading ? 'Submitting...' : 'Yes, Delete My Account'}
                </button>
              </div>
            </div>
          )}
          
          <Status text={message} />
        </div>
      </Panel>
    </section>
  );
}