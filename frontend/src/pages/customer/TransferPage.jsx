import { useState } from 'react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import Panel from '../../components/common/Panel';
import Input from '../../components/common/Input';
import Status from '../../components/common/Status';
import { getTransactions, getCustomerByAccountNumber, transferMoney, setStoredCustomer, getCustomerProfile } from '../../services/api';

export default function TransferPage({ customer, onBack, onTransferComplete }) {
  const [recipientAccount, setRecipientAccount] = useState('');
  const [recipient, setRecipient] = useState(null);
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);

  async function searchRecipient() {
    if (!recipientAccount.trim()) {
      setMessage('Please enter account number');
      return;
    }
    if (recipientAccount === customer.accountNumber) {
      setMessage('Cannot transfer to your own account');
      return;
    }
    setSearching(true);
    setMessage('');
    try {
      const data = await getCustomerByAccountNumber(recipientAccount);
      setRecipient(data);
    } catch (error) {
      setMessage(error.message);
      setRecipient(null);
    } finally {
      setSearching(false);
    }
  }

  async function handleTransfer() {
    if (!recipient || !amount) {
      setMessage('Please fill all fields');
      return;
    }
    setLoading(true);
    setMessage('');
    try {
      await transferMoney(customer.accountNumber, recipientAccount, Number(amount));
      const updatedCustomer = await getCustomerProfile(customer.accountNumber);
      setStoredCustomer(updatedCustomer);
      setMessage(`Successfully transferred Rs.${amount} to ${recipient.name}`);
      setRecipient(null);
      setRecipientAccount('');
      setAmount('');
      if (onTransferComplete) onTransferComplete(updatedCustomer);
    } catch (error) {
      setMessage(error.message);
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
            <h1>Transfer Money</h1>
            <p>Send money to another account</p>
          </div>
        </div>
      </header>

      <div className="grid two">
        <Panel title="Transfer Details" icon={<RefreshCw />}>
          <div className="form">
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ flex: 1 }}>
                <Input 
                  label="Recipient Account Number" 
                  value={recipientAccount} 
                  onChange={setRecipientAccount} 
                  placeholder="Enter account number"
                />
              </div>
              <button 
                className="secondary" 
                onClick={searchRecipient}
                disabled={searching}
                style={{ marginTop: '24px' }}
              >
                {searching ? 'Searching...' : 'Search'}
              </button>
            </div>

            {recipient && (
              <div style={{ 
                padding: '16px', 
                background: '#dcfce7', 
                border: '1px solid #22c55e', 
                borderRadius: '8px',
                marginTop: '12px',
                color: '#14532d'
              }}>
                <p style={{ fontWeight: '600', color: '#14532d', margin: 0 }}>Recipient Found:</p>
                <p style={{ margin: '8px 0 0 0' }}><strong>Name:</strong> {recipient.name}</p>
                <p style={{ margin: '4px 0 0 0' }}><strong>Account:</strong> {recipient.accountNumber}</p>
                <p style={{ margin: '4px 0 0 0' }}><strong>Type:</strong> {recipient.accountType}</p>
              </div>
            )}

            {recipient && (
              <>
                <Input 
                  label="Amount to Transfer" 
                  type="number" 
                  value={amount} 
                  onChange={setAmount} 
                />
                <button 
                  className="primary" 
                  onClick={handleTransfer}
                  disabled={loading || Number(amount) <= 0}
                  style={{ width: '100%' }}
                >
                  {loading ? 'Transferring...' : `Transfer Rs.${amount || 0}`}
                </button>
              </>
            )}

            <Status text={message} />
          </div>
        </Panel>

        <Panel title="Your Account" icon={<RefreshCw />}>
          <div className="details">
            <div><dt>Account Number</dt><dd>{customer.accountNumber}</dd></div>
            <div><dt>Name</dt><dd>{customer.name}</dd></div>
            <div><dt>Available Balance</dt><dd style={{ color: '#38a169', fontWeight: 'bold' }}>Rs.{Number(customer.balance).toFixed(2)}</dd></div>
          </div>
          {Number(amount) > 0 && Number(amount) <= Number(customer.balance) && (
            <p style={{ color: '#38a169', marginTop: '12px' }}>
              After transfer: Rs.{(Number(customer.balance) - Number(amount)).toFixed(2)}
            </p>
          )}
          {Number(amount) > Number(customer.balance) && (
            <p style={{ color: '#e53e3e', marginTop: '12px' }}>
              Insufficient balance
            </p>
          )}
        </Panel>
      </div>
    </section>
  );
}