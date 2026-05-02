import { useState, useEffect } from 'react';
import { ArrowLeft, RefreshCw, FileDown } from 'lucide-react';
import Panel from '../../components/common/Panel';
import { getTransactions } from '../../services/api';
import { generateStatementPDF } from '../../services/statement';

export default function TransactionHistory({ customer, onBack }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTransactions();
  }, [customer.accountNumber]);

  async function loadTransactions() {
    try {
      const data = await getTransactions(customer.accountNumber);
      setTransactions(data);
    } catch (error) {
      console.error(error);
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
            <h1>Transaction History</h1>
            <p>Account: {customer.accountNumber}</p>
          </div>
        </div>
        <button className="ghost" onClick={loadTransactions}><RefreshCw size={18} /> Refresh</button>
        <button className="primary" onClick={() => generateStatementPDF(customer, transactions)}>
          <FileDown size={18} /> Download Statement
        </button>
      </header>

      <Panel title="All Transactions" icon={<RefreshCw />}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Balance After</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" style={{ textAlign: 'center' }}>Loading...</td></tr>
              ) : transactions.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: 'center' }}>No transactions yet</td></tr>
              ) : (
                transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{new Date(transaction.transactionDate).toLocaleString()}</td>
                    <td>{transaction.type}</td>
                    <td style={{ 
                      fontWeight: '600',
                      color: transaction.type === 'DEPOSIT' || transaction.type === 'TRANSFER_RECEIVED' ? '#38a169' : '#e53e3e'
                    }}>
                      {transaction.type === 'DEPOSIT' || transaction.type === 'TRANSFER_RECEIVED' ? '+' : '-'}Rs.{Number(transaction.amount).toFixed(2)}
                    </td>
                    <td>Rs.{Number(transaction.balanceAfterTransaction).toFixed(2)}</td>
                    <td>{transaction.description}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Panel>
    </section>
  );
}