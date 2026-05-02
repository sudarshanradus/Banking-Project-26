import { useMemo, useState, useEffect } from 'react';
import { ArrowLeft, Eye, Trash2, Search, RefreshCw, Plus } from 'lucide-react';
import AccountSummary from '../../components/common/AccountSummary';
import Panel from '../../components/common/Panel';
import Input from '../../components/common/Input';
import Status from '../../components/common/Status';
import { getCustomers, deleteCustomer } from '../../services/api';

export default function CustomerList({ onBack }) {
  const [customers, setCustomers] = useState([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useState(() => {
    loadCustomers();
  }, []);

  async function loadCustomers() {
    try {
      const data = await getCustomers();
      setCustomers(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(() => {
    const value = query.toLowerCase();
    return customers.filter((customer) =>
      [customer.name, customer.accountNumber, customer.phone, customer.email].some((item) =>
        String(item).toLowerCase().includes(value)
      )
    );
  }, [customers, query]);

  async function removeCustomer(id) {
    if (window.confirm('Delete this customer?')) {
      try {
        await deleteCustomer(id);
        setMessage('Customer deleted');
        await loadCustomers();
      } catch (error) {
        setMessage(error.message);
      }
    }
  }

  return (
    <section className="content">
      <header className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button className="ghost" onClick={onBack}><ArrowLeft size={20} /></button>
          <div>
            <h1>Customer List</h1>
            <p>View and manage all customer accounts</p>
          </div>
        </div>
        <button className="ghost" onClick={loadCustomers}><RefreshCw size={18} /> Refresh</button>
      </header>

      <div className="grid two">
        <Panel title="All Customers" icon={<Search />}>
          <div className="toolbar">
            <Input label="Search" value={query} onChange={setQuery} />
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Account No</th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Phone</th>
                  <th>Balance</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((customer) => (
                  <tr key={customer.id}>
                    <td>{customer.accountNumber}</td>
                    <td>{customer.name} {customer.isMinor && <span className="minor-badge">Minor</span>}</td>
                    <td>{customer.accountType}</td>
                    <td>{customer.phone}</td>
                    <td>Rs.{Number(customer.balance).toFixed(2)}</td>
                    <td className="actions">
                      <button className="ghost icon" onClick={() => setSelected(customer)} title="View"><Eye size={16} /></button>
                      <button className="danger icon" onClick={() => removeCustomer(customer.id)} title="Delete"><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Customer Details" icon={<Plus />}>
          {selected ? (
            <AccountSummary customer={selected} />
          ) : (
            <p className="muted">Click View to see customer details</p>
          )}
        </Panel>
      </div>
    </section>
  );
}