import { useState, useEffect } from 'react';
import { BadgeIndianRupee, Banknote, LogOut, UserRound, Wallet, History, ArrowRightLeft, Target, RefreshCw, Trash2 } from 'lucide-react';
import AccountSummary from '../../components/common/AccountSummary';
import Input from '../../components/common/Input';
import Metric from '../../components/common/Metric';
import Panel from '../../components/common/Panel';
import Status from '../../components/common/Status';
import TransactionHistory from './TransactionHistory';
import TransferPage from './TransferPage';
import GoalsPage from './GoalsPage';
import DeleteAccountPage from './DeleteAccountPage';
import {
  createCustomerPassword,
  customerLogin,
  customerLogout,
  depositMoney,
  getStoredCustomer,
  setStoredCustomer,
  getCustomerToken,
  getCustomerProfile,
  verifyCustomer,
  withdrawMoney,
  API
} from '../../services/api';

export default function CustomerPortal({ onLogin, onLogout }) {
  const [page, setPage] = useState('profile');
  const [mode, setMode] = useState('verify');
  const [verify, setVerify] = useState({ name: '', accountNumber: '', phone: '' });
  const [passwordForm, setPasswordForm] = useState({ accountNumber: '', password: '', confirmPassword: '' });
  const [loginForm, setLoginForm] = useState({ accountNumber: '', password: '' });
  const [customer, setCustomer] = useState(getCustomerToken() && getStoredCustomer() ? getStoredCustomer() : null);

  useEffect(() => {
    if (getCustomerToken() && getStoredCustomer()) {
      getCustomerProfile(getStoredCustomer().accountNumber).then(setCustomer).catch(() => {});
    }
  }, []);
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  async function verifyFirstLogin(event) {
    event.preventDefault();
    try {
      const result = await verifyCustomer(verify);
      if (result.passwordCreated) {
        setMessage('Password already created. Login with account number and password.');
        setLoginForm({ accountNumber: verify.accountNumber, password: '' });
        setMode('login');
      } else {
        setPasswordForm({ accountNumber: verify.accountNumber, password: '', confirmPassword: '' });
        setMode('password');
        setMessage('Verified. Create your password.');
      }
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function createPassword(event) {
    event.preventDefault();
    try {
      await createCustomerPassword(passwordForm);
      setLoginForm({ accountNumber: passwordForm.accountNumber, password: '' });
      setMode('login');
      setMessage('Password created. Login now.');
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  async function login(event) {
    event.preventDefault();
    try {
      const data = await customerLogin(loginForm);
      setCustomer(data.customer);
      setPage('profile');
      setMessage('Login successful');
      if (onLogin) onLogin();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function handleMoneyAction(type) {
    try {
      const action = type === 'deposit' ? depositMoney : withdrawMoney;
      const data = await action(customer.accountNumber, amount);
      setCustomer(data);
      setStoredCustomer(data);
      setAmount('');
      setMessage(type === 'deposit' ? 'Deposit successful' : 'Withdrawal successful');
    } catch (error) {
      setMessage(error.message);
    }
  }

  function logout() {
    customerLogout();
    setCustomer(null);
    setMode('verify');
    setPage('profile');
    if (onLogout) onLogout();
  }

  if (!customer) {
    return (
      <section className="content">
        <header className="topbar">
          <div>
            <h1>Welcome to Our Bank</h1>
            <p>Secure banking services at your fingertips</p>
          </div>
        </header>

        <Panel title="Customer Access" icon={<Wallet />}>
          <div className="tabs">
            <button className={mode === 'verify' ? 'tab active' : 'tab'} onClick={() => setMode('verify')}>First Login</button>
            <button className={mode === 'login' ? 'tab active' : 'tab'} onClick={() => setMode('login')}>Login</button>
          </div>
          {mode === 'verify' && (
            <form className="form" onSubmit={verifyFirstLogin}>
              <Input label="Name" value={verify.name} onChange={(value) => setVerify({ ...verify, name: value })} />
              <Input label="Account Number" value={verify.accountNumber} onChange={(value) => setVerify({ ...verify, accountNumber: value })} />
              <Input label="Mobile Number" value={verify.phone} onChange={(value) => setVerify({ ...verify, phone: value })} />
              <button className="primary">Verify</button>
            </form>
          )}
          {mode === 'password' && (
            <form className="form" onSubmit={createPassword}>
              <Input label="Account Number" value={passwordForm.accountNumber} onChange={(value) => setPasswordForm({ ...passwordForm, accountNumber: value })} />
              <Input label="Password" type="password" value={passwordForm.password} onChange={(value) => setPasswordForm({ ...passwordForm, password: value })} />
              <Input label="Confirm Password" type="password" value={passwordForm.confirmPassword} onChange={(value) => setPasswordForm({ ...passwordForm, confirmPassword: value })} />
              <button className="primary">Create Password</button>
            </form>
          )}
          {mode === 'login' && (
            <form className="form" onSubmit={login}>
              <Input label="Account Number" value={loginForm.accountNumber} onChange={(value) => setLoginForm({ ...loginForm, accountNumber: value })} />
              <Input label="Password" type="password" value={loginForm.password} onChange={(value) => setLoginForm({ ...loginForm, password: value })} />
              <button className="primary">Login</button>
            </form>
          )}
          <Status text={message} />
        </Panel>
      </section>
    );
  }

  if (page === 'transactions') {
    return <TransactionHistory customer={customer} onBack={() => setPage('profile')} />;
  }

  if (page === 'goals') {
    return <GoalsPage customer={customer} onBack={() => setPage('profile')} />;
  }

  if (page === 'transfer') {
    return <TransferPage customer={customer} onBack={() => setPage('profile')} onTransferComplete={(updated) => setCustomer(updated)} />;
  }

  if (page === 'delete') {
    return <DeleteAccountPage customer={customer} onBack={() => setPage('profile')} />;
  }

  function loadCustomer() {
    getCustomerProfile(customer.accountNumber).then(data => {
      setCustomer(data);
      setStoredCustomer(data);
    }).catch(console.error);
  }

  function getCustomerByAccountNumber(accNo) {
    return getCustomerProfile(accNo);
  }

  return (
    <section className="content">
      <header className="topbar">
        <div>
          <h1>Welcome to Our Bank</h1>
          <p>{customer.name} - {customer.accountNumber}</p>
        </div>
        <button className="ghost" onClick={logout}><LogOut size={18} /> Logout</button>
      </header>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
        <button className={page === 'profile' ? 'primary' : 'ghost'} onClick={() => setPage('profile')}>
          <UserRound size={18} /> Profile
        </button>
        <button className={page === 'transactions' ? 'primary' : 'ghost'} onClick={() => setPage('transactions')}>
          <History size={18} /> Transaction History
        </button>
        <button className={page === 'transfer' ? 'primary' : 'ghost'} onClick={() => setPage('transfer')}>
          <ArrowRightLeft size={18} /> Transfer Money
        </button>
        <button className={page === 'goals' ? 'primary' : 'ghost'} onClick={() => setPage('goals')}>
          <Target size={18} /> Goals
        </button>
        <button className={page === 'delete' ? 'primary' : 'ghost'} onClick={() => setPage('delete')} style={{ color: '#dc2626' }}>
          <Trash2 size={18} /> Delete
        </button>
      </div>

      <div className="stats">
        <Metric icon={<Wallet />} label="Balance" value={`Rs.${Number(customer.balance).toFixed(2)}`} action={<RefreshCw size={14} style={{ cursor: 'pointer' }} onClick={loadCustomer} />} />
        <Metric icon={<Banknote />} label="Account Type" value={customer.accountType} />
        <Metric icon={<UserRound />} label="Status" value={customer.isMinor ? 'Minor' : customer.status} />
      </div>

      <div className="grid two">
        <Panel title="Profile & Account" icon={<UserRound />}>
          <AccountSummary customer={customer} />
        </Panel>
        
        <Panel title="Transactions" icon={<BadgeIndianRupee />}>
          <div className="form">
            <Input label="Amount" type="number" value={amount} onChange={setAmount} />
            <div className="split">
              <button className="primary" onClick={() => handleMoneyAction('deposit')}>Deposit</button>
              <button 
                className="secondary" 
                onClick={() => handleMoneyAction('withdraw')}
                disabled={customer.isMinor}
                style={{ opacity: customer.isMinor ? 0.5 : 1, cursor: customer.isMinor ? 'not-allowed' : 'pointer' }}
              >
                Withdraw {customer.isMinor && '(Adults Only)'}
              </button>
            </div>
            {customer.isMinor && (
              <p className="muted" style={{ fontSize: '0.8rem' }}>Minors can only deposit money.</p>
            )}
            <Status text={message} />
          </div>
        </Panel>
      </div>
    </section>
  );
}