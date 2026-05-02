import { useState, useEffect } from 'react';
import { BadgeIndianRupee, Eye, LogOut, Plus, Users, CreditCard, AlertTriangle } from 'lucide-react';
import AccountSummary from '../../components/common/AccountSummary';
import Input from '../../components/common/Input';
import Panel from '../../components/common/Panel';
import Status from '../../components/common/Status';
import CustomerList from './CustomerList';
import DeleteRequestList from './DeleteRequestList';
import {
  adminLogin,
  adminLogout,
  createCustomer,
  getCustomers,
  getAdminToken,
  updateCustomer
} from '../../services/api';

const emptyCustomer = {
  name: '',
  age: '',
  gender: 'MALE',
  accountType: 'SAVINGS',
  address: '',
  phone: '',
  email: '',
  openingAmount: 500
};

export default function AdminPortal({ onLogin, onLogout }) {
  const [page, setPage] = useState('create'); // 'create', 'list', 'deleteRequests'
  const [loggedIn, setLoggedIn] = useState(getAdminToken() !== null);
  const [credentials, setCredentials] = useState({ 
    username: '', 
    password: '' 
  });
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(emptyCustomer);
  const [editingId, setEditingId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState('');
  
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  async function loadCustomers() {
    const data = await getCustomers();
    setCustomers(data);
  }

  async function login(event) {
    event.preventDefault();
    try {
      await adminLogin(credentials);
      setLoggedIn(true);
      setMessage('Admin login successful');
      await loadCustomers();
      if (onLogin) onLogin();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function saveCustomer(event) {
    event.preventDefault();
    try {
      const payload = { ...form, age: Number(form.age), openingAmount: Number(form.openingAmount) };
      if (editingId) {
        const { openingAmount, ...updatePayload } = payload;
        await updateCustomer(editingId, updatePayload);
        setMessage('Customer updated');
      } else {
        const created = await createCustomer(payload);
        setMessage(`Customer created. Account number: ${created.accountNumber}`);
        setSelected(created);
      }
      setForm(emptyCustomer);
      setEditingId(null);
      await loadCustomers();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function editCustomer(customer) {
    setEditingId(customer.id);
    setForm({
      name: customer.name,
      age: customer.age,
      gender: customer.gender,
      accountType: customer.accountType,
      address: customer.address,
      phone: customer.phone,
      email: customer.email,
      openingAmount: 500
    });
    setPage('create');
  }

  function handleView(customer) {
    setSelected(customer);
  }

  if (!loggedIn) {
    return (
      <section className="content">
        <header className="topbar">
          <div>
            <h1>Admin Portal</h1>
            <p>Manage customer accounts</p>
          </div>
        </header>

        <Panel title="Admin Login" icon={<LogOut />}>
          <form onSubmit={login} className="form">
            <Input label="Username" value={credentials.username} onChange={(value) => setCredentials({ ...credentials, username: value })} />
            <Input label="Password" type="password" value={credentials.password} onChange={(value) => setCredentials({ ...credentials, password: value })} />
            <button className="primary">Login</button>
            <Status text={message} />
          </form>
        </Panel>
      </section>
    );
}

  function handleBackFromList() {
    setPage('create');
  }

  if (page === 'list') {
    return <CustomerList onBack={handleBackFromList} />;
  }

  if (page === 'deleteRequests') {
    return <DeleteRequestList onBack={handleBackFromList} />;
  }

  return (
    <section className="content">
      <header className="topbar">
        <div>
          <h1>Admin Portal</h1>
          <p>Manage customer accounts</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button className={page === 'create' ? 'primary' : 'ghost'} onClick={() => setPage('create')}>
            <Plus size={18} /> Create Customer
          </button>
          <button className={page === 'list' ? 'primary' : 'ghost'} onClick={() => { loadCustomers(); setPage('list'); }}>
            <Users size={18} /> Customer List
          </button>
          <button className={page === 'deleteRequests' ? 'primary' : 'ghost'} onClick={() => setPage('deleteRequests')}>
            <AlertTriangle size={18} /> Delete Requests
          </button>
          <button className="ghost" onClick={() => { adminLogout(); setLoggedIn(false); if (onLogout) onLogout(); }}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </header>

      <div className="grid two">
        <Panel title={editingId ? 'Update Customer' : 'Create Customer'} icon={<Plus />}>
          <form onSubmit={saveCustomer} className="form">
            <div className="split">
              <Input label="Name" value={form.name} onChange={(value) => setForm({ ...form, name: value })} />
              <div>
                <Input label="Age" type="number" value={form.age} onChange={(value) => setForm({ ...form, age: value })} />
                {form.age && Number(form.age) < 18 && <span className="minor-warning">Minor Account</span>}
              </div>
            </div>
<div className="split">
                <label>
                  Gender
                  <select value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value })}>
                    <option value="">--- Select Gender ---</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </label>
                <label>
                  Account Type
                  <select value={form.accountType} onChange={(event) => setForm({ ...form, accountType: event.target.value })}>
                    <option value="">--- Select Account Type ---</option>
                    <option value="SAVINGS">Savings</option>
                    <option value="CURRENT">Current</option>
                    <option value="MINOR">Minor</option>
                  </select>
                </label>
              </div>
            <Input label="Address" value={form.address} onChange={(value) => setForm({ ...form, address: value })} />
            <div className="split">
              <Input label="Phone" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} />
              <Input label="Email" type="email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} />
            </div>
            {!editingId && (
              <Input label="Opening Amount" type="number" value={form.openingAmount} onChange={(value) => setForm({ ...form, openingAmount: value })} />
            )}
            <div className="split">
              <button className="primary">{editingId ? 'Update Customer' : 'Create Account'}</button>
              {editingId && (
                <button className="ghost" onClick={() => { setEditingId(null); setForm(emptyCustomer); }}>Cancel</button>
              )}
            </div>
            <Status text={message} />
          </form>
        </Panel>

        <Panel title="All Customers" icon={<Users />}>
          {customers.length > 0 ? (
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {customers.map((c) => (
                <div key={c.id} style={{ 
                  padding: '12px', 
                  borderBottom: '1px solid #e3ecef',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <strong>{c.name}</strong>
                    <span style={{ fontSize: '0.85rem', color: '#5f7179' }}> - {c.accountNumber}</span>
                    {c.isMinor && <span className="minor-badge">Minor</span>}
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="ghost icon" onClick={() => handleView(c)} title="View"><Eye size={16} /></button>
                    <button className="ghost" onClick={() => editCustomer(c)}>Edit</button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted">No customers yet</p>
          )}
        </Panel>
      </div>

      {selected && (
        <Panel title="Customer Details" icon={<BadgeIndianRupee />}>
          <AccountSummary customer={selected} />
        </Panel>
      )}
    </section>
  );
}