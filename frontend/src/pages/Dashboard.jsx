import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAccounts, getTransactions, transfer, getInsights, exportStatement } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [transferData, setTransferData] = useState({ toAccountNumber: '', amount: '', description: '' });
  const [insights, setInsights] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const { logoutUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { loadAccounts(); }, []);

  const loadAccounts = async () => {
    try {
      const res = await getAccounts();
      setAccounts(res.data);
      if (res.data.length > 0) {
        setSelectedAccount(res.data[0]);
        loadTransactions(res.data[0].id, 0);
      }
    } catch {
      logoutUser();
      navigate('/login');
    }
  };

  const loadTransactions = async (accountId, pageNum) => {
    const res = await getTransactions(accountId, pageNum);
    setTransactions(res.data.content);
    setTotalPages(res.data.totalPages);
    setPage(pageNum);
  };

  const selectAccount = (account) => {
    setSelectedAccount(account);
    loadTransactions(account.id, 0);
    setInsights('');
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });
    try {
      await transfer({ fromAccountNumber: selectedAccount.accountNumber, ...transferData });
      setMessage({ text: 'Transfer successful!', type: 'success' });
      setTransferData({ toAccountNumber: '', amount: '', description: '' });
      loadAccounts();
    } catch (err) {
      setMessage({ text: err.response?.data?.error || 'Transfer failed', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleInsights = async () => {
    setInsightsLoading(true);
    try {
      const res = await getInsights(selectedAccount.id);
      setInsights(res.data.insights);
    } catch {
      setInsights('Unable to load insights at this time.');
    } finally {
      setInsightsLoading(false);
    }
  };

  const handleExport = async () => {
    const res = await exportStatement(selectedAccount.id);
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.download = `statement-${selectedAccount.accountNumber}.csv`;
    link.click();
  };

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <h2 style={styles.headerTitle}>Banking Dashboard</h2>
        <button onClick={() => { logoutUser(); navigate('/login'); }} style={styles.logoutBtn}>
          Logout
        </button>
      </div>

      <div style={styles.body}>
        {/* Accounts Panel */}
        <div style={styles.sidebar}>
          <h3 style={styles.sectionTitle}>My Accounts</h3>
          {accounts.map(acc => (
            <div key={acc.id} onClick={() => selectAccount(acc)}
              style={{ ...styles.accountCard, background: selectedAccount?.id === acc.id ? '#e3f2fd' : '#fff' }}>
              <div style={styles.accountType}>{acc.accountType}</div>
              <div style={styles.accountNumber}>••••{acc.accountNumber.slice(-4)}</div>
              <div style={styles.balance}>${Number(acc.balance).toFixed(2)}</div>
            </div>
          ))}
        </div>

        {/* Main Panel */}
        <div style={styles.main}>
          {/* Transfer Form */}
          {selectedAccount && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Transfer Funds</h3>
              {message.text && (
                <div style={{ ...styles.alert, background: message.type === 'success' ? '#e8f5e9' : '#fff0f0',
                              color: message.type === 'success' ? '#2e7d32' : '#c62828' }}>
                  {message.text}
                </div>
              )}
              <form onSubmit={handleTransfer} style={styles.transferForm}>
                <input placeholder="Recipient Account Number" required value={transferData.toAccountNumber}
                  onChange={e => setTransferData({...transferData, toAccountNumber: e.target.value})}
                  style={styles.input} />
                <input type="number" placeholder="Amount ($)" required value={transferData.amount}
                  onChange={e => setTransferData({...transferData, amount: e.target.value})}
                  style={styles.input} min="0.01" step="0.01" />
                <input placeholder="Description (optional)" value={transferData.description}
                  onChange={e => setTransferData({...transferData, description: e.target.value})}
                  style={styles.input} />
                <button type="submit" disabled={loading} style={styles.primaryBtn}>
                  {loading ? 'Processing...' : 'Transfer'}
                </button>
              </form>
            </div>
          )}

          {/* Transactions */}
          <div style={styles.section}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={styles.sectionTitle}>Transaction History</h3>
              <div>
                <button onClick={handleInsights} disabled={insightsLoading} style={styles.secondaryBtn}>
                  {insightsLoading ? 'Loading...' : 'AI Insights'}
                </button>
                <button onClick={handleExport} style={{ ...styles.secondaryBtn, marginLeft: 8 }}>
                  Export CSV
                </button>
              </div>
            </div>

            {insights && (
              <div style={styles.insightsBox}>
                <strong>AI Spending Insights:</strong>
                <p style={{ margin: '8px 0 0' }}>{insights}</p>
              </div>
            )}

            {transactions.length === 0 ? (
              <p style={{ color: '#888' }}>No transactions found.</p>
            ) : (
              transactions.map(tx => (
                <div key={tx.id} style={styles.txRow}>
                  <div>
                    <span style={styles.txType}>{tx.type}</span>
                    <span style={styles.txDesc}>{tx.description || 'Transfer'}</span>
                    <span style={styles.txCategory}>{tx.category}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: tx.type === 'CREDIT' ? '#2e7d32' : '#c62828', fontWeight: 600 }}>
                      {tx.type === 'CREDIT' ? '+' : '-'}${Number(tx.amount).toFixed(2)}
                    </div>
                    <div style={styles.txDate}>{new Date(tx.transactionDate).toLocaleString()}</div>
                  </div>
                </div>
              ))
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={styles.pagination}>
                <button onClick={() => loadTransactions(selectedAccount.id, page - 1)}
                  disabled={page === 0} style={styles.pageBtn}>← Prev</button>
                <span style={{ padding: '0 12px' }}>Page {page + 1} of {totalPages}</span>
                <button onClick={() => loadTransactions(selectedAccount.id, page + 1)}
                  disabled={page >= totalPages - 1} style={styles.pageBtn}>Next →</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { fontFamily: 'Arial, sans-serif', minHeight: '100vh', background: '#f0f2f5' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#1976d2', color: '#fff', padding: '16px 32px' },
  headerTitle: { margin: 0, fontSize: 20 },
  logoutBtn: { background: 'rgba(255,255,255,0.2)', color: '#fff', border: '1px solid rgba(255,255,255,0.4)', padding: '6px 16px', borderRadius: 4, cursor: 'pointer' },
  body: { display: 'flex', gap: 24, padding: 24, maxWidth: 1100, margin: '0 auto' },
  sidebar: { width: 240, flexShrink: 0 },
  main: { flex: 1 },
  sectionTitle: { margin: '0 0 16px', fontSize: 16, fontWeight: 600, color: '#333' },
  accountCard: { padding: 16, borderRadius: 8, marginBottom: 12, cursor: 'pointer', border: '1px solid #e0e0e0', transition: 'all 0.2s' },
  accountType: { fontSize: 12, color: '#888', textTransform: 'uppercase', letterSpacing: 1 },
  accountNumber: { fontSize: 14, color: '#444', margin: '4px 0' },
  balance: { fontSize: 22, fontWeight: 700, color: '#1976d2' },
  section: { background: '#fff', borderRadius: 8, padding: 24, marginBottom: 20, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' },
  transferForm: { display: 'flex', gap: 10, flexWrap: 'wrap' },
  input: { padding: '10px 12px', border: '1px solid #ddd', borderRadius: 4, fontSize: 14, flex: 1, minWidth: 140 },
  primaryBtn: { padding: '10px 24px', background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14 },
  secondaryBtn: { padding: '8px 16px', background: '#f5f5f5', color: '#333', border: '1px solid #ddd', borderRadius: 4, cursor: 'pointer', fontSize: 13 },
  alert: { padding: '10px 14px', borderRadius: 4, marginBottom: 16, fontSize: 14 },
  insightsBox: { background: '#f3f8ff', border: '1px solid #bbdefb', borderRadius: 6, padding: 16, marginBottom: 16, fontSize: 14, color: '#1a237e' },
  txRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f0f0f0' },
  txType: { fontSize: 11, background: '#e3f2fd', color: '#1976d2', padding: '2px 8px', borderRadius: 10, marginRight: 8 },
  txDesc: { fontSize: 14, color: '#333' },
  txCategory: { fontSize: 11, color: '#888', marginLeft: 8 },
  txDate: { fontSize: 11, color: '#aaa', marginTop: 4 },
  pagination: { display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  pageBtn: { padding: '6px 14px', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: 4, cursor: 'pointer' }
};
