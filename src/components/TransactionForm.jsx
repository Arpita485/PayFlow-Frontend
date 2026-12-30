import { useState } from 'react'
import api from '../api/axiosConfig'
import AccountSearchSelect from './AccountSearchSelect'

const formatCurrency = value => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 2
}).format(Number(value || 0))

function TransactionForm({ accounts = [], onTransactionSuccess }) {
  const [type, setType] = useState('DEPOSIT')
  const [account, setAccount] = useState(null)
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const activeAccounts = accounts.filter(item => item.status === 'ACTIVE')

  const handleSubmit = async event => {
    event.preventDefault()
    if (!account?.id) { setError('Search for and select an account first.'); return }
    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) { setError('Enter an amount greater than zero.'); return }
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const endpoint = type === 'DEPOSIT' ? '/api/transactions/deposit' : '/api/transactions/withdraw'
      const response = await api.post(endpoint, { accountId: Number(account.id), amount })
      setResult(response.data)
      setAmount('')
      await onTransactionSuccess?.()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Transaction failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card transaction-form">
      <h2>Deposit or withdraw</h2>
      <p>Search for an active account before processing a transaction.</p>
      <div className="transaction-toggle" role="group" aria-label="Transaction type">
        <button type="button" className={type === 'DEPOSIT' ? 'selected' : ''} aria-pressed={type === 'DEPOSIT'} onClick={() => { setType('DEPOSIT'); setError(''); setResult(null) }}>Deposit</button>
        <button type="button" className={type === 'WITHDRAWAL' ? 'selected' : ''} aria-pressed={type === 'WITHDRAWAL'} onClick={() => { setType('WITHDRAWAL'); setError(''); setResult(null) }}>Withdraw</button>
      </div>
      <AccountSearchSelect accounts={activeAccounts} label="Search active account" selectedAccount={account} onSelect={setAccount} />
      {account && <form onSubmit={handleSubmit}>
        <div><label htmlFor="transaction-amount">Amount (INR)</label><input id="transaction-amount" type="number" min="0.01" step="0.01" value={amount} onChange={event => setAmount(event.target.value)} placeholder="0.00" required /></div>
        <button type="submit" disabled={loading}>{loading ? 'Processing...' : `${type === 'DEPOSIT' ? 'Deposit' : 'Withdraw'} funds`}</button>
      </form>}
      {!activeAccounts.length && <p className="message">No active accounts are available.</p>}
      {error && <div className="transaction-error" role="alert">{error}</div>}
      {result && <div className="transaction-success" role="status"><h3>Transaction completed</h3><p>Reference: {result.transactionId}</p><p>Account: {result.accountNumber}</p><p>Type: {result.type} | {formatCurrency(result.amount)}</p><p>Status: {result.status}</p><p>Updated balance: {formatCurrency(result.updatedBalance)}</p></div>}
    </div>
  )
}

export default TransactionForm
