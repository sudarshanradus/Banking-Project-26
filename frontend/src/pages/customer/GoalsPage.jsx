import { useState, useEffect } from 'react';
import { ArrowLeft, Target, Plus, Trash2, ArrowDownCircle, ArrowUpCircle, PiggyBank } from 'lucide-react';
import Panel from '../../components/common/Panel';
import Input from '../../components/common/Input';
import Status from '../../components/common/Status';
import { getGoals, createGoal, addMoneyToGoal, withdrawFromGoal, deleteGoal } from '../../services/api';

export default function GoalsPage({ customer, onBack }) {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newGoal, setNewGoal] = useState({ name: '', targetAmount: '' });
  const [amount, setAmount] = useState('');
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [actionType, setActionType] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadGoals();
  }, [customer.accountNumber]);

  async function loadGoals() {
    try {
      const data = await getGoals(customer.accountNumber);
      setGoals(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateGoal() {
    if (!newGoal.name || !newGoal.targetAmount) {
      setMessage('Please fill all fields');
      return;
    }
    try {
      await createGoal(customer.accountNumber, newGoal.name, Number(newGoal.targetAmount));
      setNewGoal({ name: '', targetAmount: '' });
      setShowCreate(false);
      loadGoals();
      setMessage('Goal created successfully');
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function handleAddMoney() {
    if (!selectedGoal || !amount) return;
    try {
      await addMoneyToGoal(customer.accountNumber, selectedGoal.id, Number(amount));
      setAmount('');
      setSelectedGoal(null);
      setActionType(null);
      loadGoals();
      setMessage('Money added to goal');
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function handleWithdraw() {
    if (!selectedGoal || !amount) return;
    try {
      await withdrawFromGoal(customer.accountNumber, selectedGoal.id, Number(amount));
      setAmount('');
      setSelectedGoal(null);
      setActionType(null);
      loadGoals();
      setMessage('Money withdrawn from goal');
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function handleDelete(goalId) {
    if (!confirm('Are you sure you want to delete this goal? Any saved money will be returned to your account.')) {
      return;
    }
    try {
      await deleteGoal(customer.accountNumber, goalId);
      loadGoals();
      setMessage('Goal deleted');
    } catch (error) {
      setMessage(error.message);
    }
  }

  const totalSaved = goals.reduce((sum, g) => sum + Number(g.currentAmount), 0);
  const totalTarget = goals.reduce((sum, g) => sum + Number(g.targetAmount), 0);

  return (
    <section className="content">
      <header className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button className="ghost" onClick={onBack}><ArrowLeft size={20} /></button>
          <div>
            <h1>Savings Goals</h1>
            <p>Create goals and track your savings</p>
          </div>
        </div>
      </header>

      <div className="stats" style={{ marginBottom: '24px' }}>
        <div className="metric">
          <div className="metric-icon" style={{ background: '#dbeafe' }}>
            <PiggyBank size={18} color="#2563eb" />
          </div>
          <span>Total Saved</span>
          <strong>Rs.{totalSaved.toFixed(2)}</strong>
        </div>
        <div className="metric">
          <div className="metric-icon" style={{ background: '#dcfce7' }}>
            <Target size={18} color="#16a34a" />
          </div>
          <span>Goals</span>
          <strong>{goals.length}</strong>
        </div>
        <div className="metric">
          <div className="metric-icon" style={{ background: '#fef3c7' }}>
            <Target size={18} color="#d97706" />
          </div>
          <span>Target</span>
          <strong>Rs.{totalTarget.toFixed(2)}</strong>
        </div>
      </div>

      <div className="grid two">
        <Panel title="Your Goals" icon={<Target />}>
          {loading ? (
            <p style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>Loading...</p>
          ) : goals.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div style={{ 
                width: '64px', 
                height: '64px', 
                borderRadius: '50%', 
                background: '#f1f5f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px'
              }}>
                <PiggyBank size={28} color="#94a3b8" />
              </div>
              <p style={{ color: '#64748b', marginBottom: '16px' }}>No goals yet</p>
              <button className="primary" onClick={() => setShowCreate(true)}>
                <Plus size={18} /> Create First Goal
              </button>
            </div>
          ) : (
            <>
              {goals.map((goal, index) => {
                const colors = [
                  { bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', light: '#ede9fe' },
                  { bg: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', light: '#fce7f3' },
                  { bg: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', light: '#e0f2fe' },
                  { bg: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', light: '#d1fae5' },
                  { bg: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', light: '#fef3c7' }
                ];
                const color = colors[index % colors.length];
                
                return (
                  <div key={goal.id} style={{ 
                    background: '#fff',
                    borderRadius: '16px', 
                    padding: '20px',
                    marginBottom: '16px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                    border: '1px solid #e2e8f0',
                    overflow: 'hidden',
                    position: 'relative'
                  }}>
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '4px',
                      background: goal.status === 'COMPLETED' ? '#22c55e' : color.bg
                    }} />
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', marginTop: '8px' }}>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.125rem', color: '#1e293b', fontWeight: '600' }}>{goal.name}</h3>
                        <p style={{ margin: '4px 0 0', fontSize: '0.875rem', color: '#64748b' }}>
                          Rs.{Number(goal.currentAmount).toFixed(2)} of Rs.{Number(goal.targetAmount).toFixed(2)}
                        </p>
                      </div>
                      <span style={{
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        background: goal.status === 'COMPLETED' ? '#dcfce7' : color.light,
                        color: goal.status === 'COMPLETED' ? '#16a34a' : '#4f46e5'
                      }}>
                        {goal.status === 'COMPLETED' ? '🎉 Completed' : `${Number(goal.progress).toFixed(0)}%`}
                      </span>
                    </div>
                    
                    <div style={{ 
                      height: '12px', 
                      background: '#f1f5f9', 
                      borderRadius: '6px',
                      overflow: 'hidden',
                      marginBottom: '12px'
                    }}>
                      <div style={{
                        height: '100%',
                        width: `${Math.min(goal.progress, 100)}%`,
                        background: goal.status === 'COMPLETED' 
                          ? 'linear-gradient(90deg, #22c55e, #4ade80)' 
                          : color.bg,
                        borderRadius: '6px',
                        transition: 'width 0.5s ease'
                      }} />
                    </div>
                    
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: '0 0 16px' }}>
                      Rs.{(Number(goal.targetAmount) - Number(goal.currentAmount)).toFixed(2)} remaining to reach goal
                    </p>
                    
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        className="primary" 
                        onClick={() => { setSelectedGoal(goal); setActionType('add'); }}
                        style={{ flex: 1, fontSize: '0.8rem', padding: '10px', borderRadius: '8px' }}
                      >
                        <ArrowDownCircle size={14} /> Save
                      </button>
                      {Number(goal.currentAmount) > 0 && (
                        <button 
                          className="secondary" 
                          onClick={() => { setSelectedGoal(goal); setActionType('withdraw'); }}
                          style={{ flex: 1, fontSize: '0.8rem', padding: '10px', borderRadius: '8px' }}
                        >
                          <ArrowUpCircle size={14} /> Withdraw
                        </button>
                      )}
                      <button 
                        className="ghost" 
                        onClick={() => handleDelete(goal.id)}
                        style={{ color: '#ef4444', padding: '10px', borderRadius: '8px' }}
                        title="Delete goal"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
              
              <button className="primary" onClick={() => setShowCreate(true)} style={{ width: '100%', marginTop: '8px' }}>
                <Plus size={18} /> Create New Goal
              </button>
            </>
          )}
          <Status text={message} />
        </Panel>

        <Panel title="Quick Tips" icon={<Target />}>
          <div style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: '1.6' }}>
            <p style={{ marginBottom: '12px' }}>💡 <strong>Tips for saving:</strong></p>
            <ul style={{ paddingLeft: '16px', margin: 0 }}>
              <li style={{ marginBottom: '8px' }}>Set realistic target amounts</li>
              <li style={{ marginBottom: '8px' }}>Save small amounts regularly</li>
              <li style={{ marginBottom: '8px' }}>Create goals for emergencies</li>
              <li>Celebrate when you reach goals!</li>
            </ul>
          </div>
        </Panel>
      </div>

      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{ 
                width: '48px', 
                height: '48px', 
                borderRadius: '50%', 
                background: '#dbeafe',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 12px'
              }}>
                <Target size={24} color="#2563eb" />
              </div>
              <h2 style={{ margin: 0 }}>Create New Goal</h2>
            </div>
            <div className="form">
              <Input 
                label="Goal Name" 
                value={newGoal.name} 
                onChange={(v) => setNewGoal({ ...newGoal, name: v })} 
                placeholder="e.g., New Car, Emergency Fund"
              />
              <Input 
                label="Target Amount" 
                type="number"
                value={newGoal.targetAmount} 
                onChange={(v) => setNewGoal({ ...newGoal, targetAmount: v })} 
              />
              <div className="split">
                <button className="ghost" onClick={() => setShowCreate(false)}>Cancel</button>
                <button className="primary" onClick={handleCreateGoal}>Create Goal</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedGoal && actionType && (
        <div className="modal-overlay" onClick={() => { setSelectedGoal(null); setActionType(null); setAmount(''); }}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{ 
                width: '48px', 
                height: '48px', 
                borderRadius: '50%', 
                background: actionType === 'add' ? '#dbeafe' : '#fef3c7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 12px'
              }}>
                {actionType === 'add' ? <ArrowDownCircle size={24} color="#2563eb" /> : <ArrowUpCircle size={24} color="#d97706" />}
              </div>
              <h2 style={{ margin: 0 }}>{actionType === 'add' ? 'Save to Goal' : 'Withdraw from Goal'}</h2>
              <p style={{ color: '#64748b', marginTop: '8px' }}>
                {selectedGoal.name} • Rs.{Number(selectedGoal.currentAmount).toFixed(2)} / Rs.{Number(selectedGoal.targetAmount).toFixed(2)}
              </p>
            </div>
            <div className="form">
              <Input 
                label="Amount" 
                type="number"
                value={amount} 
                onChange={setAmount} 
              />
              <div className="split">
                <button className="ghost" onClick={() => { setSelectedGoal(null); setActionType(null); setAmount(''); }}>Cancel</button>
                {actionType === 'add' ? (
                  <button className="primary" onClick={handleAddMoney}>
                    <ArrowDownCircle size={18} /> Save Money
                  </button>
                ) : (
                  <button className="secondary" onClick={handleWithdraw}>
                    <ArrowUpCircle size={18} /> Withdraw
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}