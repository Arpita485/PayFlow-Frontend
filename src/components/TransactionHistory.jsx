import { useEffect, useMemo, useState } from 'react'
import api from '../api/axiosConfig'

const formatCurrency = value => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 2
}).format(Number(value || 0))

function TransactionHistory({ accounts = [] }) {
  const [accountSearch, setAccountSearch] = useState('')
  const [matches, setMatches] = useState(null)
  const [selectedAccountId, setSelectedAccountId] = useState('')
  const [transactionSearch, setTransactionSearch] = useState('')
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleAccountSearch = event => {
    event.preventDefault()
    const term = accountSearch.trim().toLowerCase()
    setSelectedAccountId('')
    setTransactions([])
    setError('')
    if (!term) {
      setMatches([])
      setError('Enter the complete account ID, account number, or account holder name.')
      return
    }

    const found = accounts.filter(account =>
      String(account.id ?? '').toLowerCase() === term ||
      String(account.accountNumber ?? '').toLowerCase() === term ||
      String(account.accountHolder ?? '').trim().toLowerCase() === term
    )
    setMatches(found)
    if (found.length === 1) setSelectedAccountId(String(found[0].id ?? ''))
  }

  useEffect(() => {
    if (!selectedAccountId) return undefined
    let active = true
    setLoading(true)
    setError('')
    api.get(`/api/transactions/account/${selectedAccountId}`)
      .then(response => {
        if (active) setTransactions(Array.isArray(response.data) ? response.data : [])
      })
      .catch(requestError => {
        if (active) setError(requestError.response?.data?.message || 'Could not load transaction history.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [selectedAccountId])

  const filteredTransactions = useMemo(() => {
    const query = transactionSearch.trim().toLowerCase()
    if (!query) return transactions
    return transactions.filter(transaction =>
      [transaction.transactionId, transaction.type, transaction.status]
        .some(value => String(value ?? '').toLowerCase().includes(query))
    )
  }, [transactions, transactionSearch])

  return (
    <div className="card transaction-history">
      <div className="section-heading">
        <div><h2>Transaction history</h2><p>Search for an account to view its deposits and withdrawals.</p></div>
      </div>

      <form className="history-account-search" onSubmit={handleAccountSearch}>
        <label htmlFor="history-account-search">Find account</label>
        <input
          id="history-account-search"
          type="search"
          placeholder="Complete ID, account number, or holder name"
          value={accountSearch}
          onChange={event => {
            setAccountSearch(event.target.value)
            setMatches(null)
            setSelectedAccountId('')
            setTransactions([])
            setError('')
          }}
        />
        <button type="submit">Search account</button>
      </form>

      {error && <p className="error-message" role="alert">{error}</p>}
      {matches === null && !error && <p className="message">Enter a complete search term to find an account.</p>}
      {matches?.length === 0 && !error && <p className="message">No exact account match. Check the full ID, account number, or holder name.</p>}
      {!!matches?.length && matches.length > 1 && (
        <div className="form-group history-match-picker">
          <label htmlFor="history-account-match">More than one account has that holder name. Select the account.</label>
          <select id="history-account-match" value={selectedAccountId} onChange={event => setSelectedAccountId(event.target.value)}>
            <option value="">Select account</option>
            {matches.map(account => <option key={account.id} value={account.id}>ID {account.id} | {account.accountHolder} | {account.accountNumber}</option>)}
          </select>
        </div>
      )}

      {selectedAccountId && (
        <>
          <div className="history-filters">
            <div className="form-group">
              <label htmlFor="history-transaction-search">Filter transactions</label>
              <input id="history-transaction-search" type="search" placeholder="Transaction ID, type, or status" value={transactionSearch} onChange={event => setTransactionSearch(event.target.value)} />
            </div>
          </div>
          {loading && <p className="message" role="status">Loading transactions...</p>}
          {!loading && !error && filteredTransactions.length === 0 && <p className="message">No transactions found for this account and filter.</p>}
          {!loading && !error && filteredTransactions.length > 0 && (
            <div className="table-responsive">
              <table className="transaction-table">
                <thead><tr><th>Transaction ID</th><th>Type</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>{filteredTransactions.map(transaction => (
                  <tr key={transaction.transactionId}>
                    <td>{transaction.transactionId}</td>
                    <td>{transaction.type}</td>
                    <td>{formatCurrency(transaction.amount)}</td>
                    <td><span className={`status-badge ${(transaction.status || '').toLowerCase()}`}>{transaction.status}</span></td>
                    <td>{transaction.createdAt ? new Date(transaction.createdAt).toLocaleString('en-IN') : '—'}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default TransactionHistory
