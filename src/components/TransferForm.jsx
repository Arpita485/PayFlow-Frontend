import { useState } from 'react'
import api from '../api/axiosConfig'
import AccountSearchSelect from './AccountSearchSelect'

const formatCurrency = value => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 2
}).format(Number(value || 0))

function TransferForm({ accounts = [], onTransferSuccess }) {
  const [sender, setSender] = useState(null)
  const [receiver, setReceiver] = useState(null)
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [review, setReview] = useState(false)
  const [result, setResult] = useState(null)
  const activeAccounts = accounts.filter(account => account.status === 'ACTIVE')

  const handleReview = event => {
    event.preventDefault()
    setError('')
    if (!sender?.id || !receiver?.id) { setError('Search and select both active accounts.'); return }
    if (sender.id === receiver.id) { setError('Choose different sender and receiver accounts.'); return }
    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) { setError('Enter an amount greater than zero.'); return }
    if (Number(amount) > Number(sender.balance)) { setError('The sender account does not have enough balance.'); return }
    setReview(true)
  }

  const submitTransfer = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.post('/api/transfers/transferAPI', {
        senderAccountId: Number(sender.id),
        receiverAccountId: Number(receiver.id),
        amount
      })
      setResult(response.data)
      setReview(false)
      await onTransferSuccess?.()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Transfer failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setSender(null)
    setReceiver(null)
    setAmount('')
    setError('')
    setReview(false)
    setResult(null)
  }

  return (
    <div className="card transfer-form">
      <div className="transfer-heading"><h2>Money transfer</h2><p>Search each active account before continuing.</p></div>
      {result ? (
        <div className="transaction-success" role="status">
          <h3>Transfer completed</h3>
          <p>Reference: {result.transferId}</p>
          <p>Amount: {formatCurrency(result.amount)}</p>
          <p>Status: {result.status}</p>
          <button type="button" onClick={reset}>Make another transfer</button>
        </div>
      ) : review ? (
        <div className="transfer-review">
          <h3>Review transfer</h3>
          <div><span>From</span><strong>{sender.accountHolder}</strong><p>{sender.accountNumber}</p></div>
          <div><span>To</span><strong>{receiver.accountHolder}</strong><p>{receiver.accountNumber}</p></div>
          <div className="transfer-amount"><span>Amount</span><h2>{formatCurrency(amount)}</h2></div>
          {error && <p className="transaction-error" role="alert">{error}</p>}
          <button type="button" disabled={loading} onClick={() => setReview(false)}>Edit details</button>{' '}
          <button type="button" disabled={loading} onClick={submitTransfer}>{loading ? 'Sending...' : 'Confirm transfer'}</button>
        </div>
      ) : (
        <>
          <AccountSearchSelect accounts={activeAccounts} label="Search sender account" selectedAccount={sender} onSelect={account => { setSender(account); setReceiver(null) }} />
          {sender && <p className="available-balance">Available balance: {formatCurrency(sender.balance)}</p>}
          {sender && <AccountSearchSelect accounts={activeAccounts} label="Search receiver account" selectedAccount={receiver} onSelect={setReceiver} excludeAccountId={sender.id} />}
          {receiver && <form onSubmit={handleReview}>
            <div className="form-group"><label htmlFor="transfer-amount">Transfer amount (INR)</label><input id="transfer-amount" type="number" min="0.01" step="0.01" value={amount} onChange={event => setAmount(event.target.value)} placeholder="0.00" required /></div>
            {error && <p className="transaction-error" role="alert">{error}</p>}
            <button type="submit">Review transfer</button>
          </form>}
          {!activeAccounts.length && <p className="message">No active accounts are available.</p>}
        </>
      )}
    </div>
  )
}

export default TransferForm
