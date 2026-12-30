import { useState } from 'react'
import api from '../api/axiosConfig'

const formatCurrency = value => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 2
}).format(Number(value || 0))

function AccountList({ accounts = [], onAccountsChanged }) {
  const [search, setSearch] = useState('')
  const [searchedAccounts, setSearchedAccounts] = useState(null)
  const [selectedAccount, setSelectedAccount] = useState(null)
  const [pendingAction, setPendingAction] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleSearch = event => {
    event.preventDefault()
    const term = search.trim().toLowerCase()
    setSelectedAccount(null)
    setPendingAction('')
    setMessage('')
    if (!term) {
      setSearchedAccounts([])
      setMessage('Enter the complete account ID, account number, or account holder name.')
      return
    }

    const matches = accounts.filter(account =>
      String(account.id ?? '').toLowerCase() === term ||
      String(account.accountNumber ?? '').toLowerCase() === term ||
      String(account.accountHolder ?? '').trim().toLowerCase() === term
    )
    setSearchedAccounts(matches)
  }

  const runAction = async () => {
    if (!selectedAccount?.id) {
      setMessage('The account ID is missing from the API response.')
      return
    }
    setLoading(true)
    setMessage('')
    try {
      const endpoint = pendingAction === 'BLOCK'
        ? `/api/accounts/blockAccount/${selectedAccount.id}`
        : `/api/accounts/closeAccount/${selectedAccount.id}`
      await api.patch(endpoint)
      setMessage(`Account ${pendingAction === 'BLOCK' ? 'blocked' : 'closed'} successfully.`)
      setSelectedAccount(null)
      setPendingAction('')
      setSearchedAccounts(null)
      await onAccountsChanged?.()
    } catch (requestError) {
      setMessage(requestError.response?.data?.message || `Unable to ${pendingAction.toLowerCase()} this account.`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card account-list">
      <h2>Account management</h2>
      <p>Search by complete account ID, account number, or account holder name.</p>
      <form className="account-search-form" onSubmit={handleSearch}>
        <label htmlFor="account-search">Account search</label>
        <input
          id="account-search"
          type="search"
          placeholder="Enter ID, full account number, or full name"
          value={search}
          onChange={event => {
            setSearch(event.target.value)
            setSearchedAccounts(null)
            setSelectedAccount(null)
            setMessage('')
          }}
        />
        <button type="submit">Search account</button>
      </form>

      {message && <p className="message" role="status">{message}</p>}
      {searchedAccounts === null && !message && <p className="search-message">Account details appear here after you search.</p>}
      {searchedAccounts?.length === 0 && !message && <p className="message">No exact account match. Check the full ID, account number, or holder name.</p>}

      {!!searchedAccounts?.length && (
        <div className="table-container">
          <table>
            <thead><tr><th>Account number</th><th>Account holder</th><th>Balance</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{searchedAccounts.map(account => (
              <tr key={account.id ?? account.accountNumber}>
                <td>{account.accountNumber}</td>
                <td>{account.accountHolder}</td>
                <td>{formatCurrency(account.balance)}</td>
                <td><span className={`status-badge ${(account.status || '').toLowerCase()}`}>{account.status}</span></td>
                <td>
                  <button type="button" onClick={() => { setSelectedAccount(account); setPendingAction('') }}>View</button>{' '}
                  <button type="button" disabled={account.status !== 'ACTIVE' || loading} onClick={() => { setSelectedAccount(account); setPendingAction('BLOCK') }}>Block</button>{' '}
                  <button type="button" disabled={account.status === 'CLOSED' || loading} onClick={() => { setSelectedAccount(account); setPendingAction('CLOSE') }}>Close</button>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}

      {selectedAccount && (
        <div className="account-confirmation" role="dialog" aria-modal="true" aria-labelledby="account-dialog-title">
          <h3 id="account-dialog-title">{pendingAction ? `Confirm ${pendingAction.toLowerCase()} account` : 'Account details'}</h3>
          <p><strong>Account ID:</strong> {selectedAccount.id}</p>
          <p><strong>Account number:</strong> {selectedAccount.accountNumber}</p>
          <p><strong>Holder:</strong> {selectedAccount.accountHolder}</p>
          <p><strong>Balance:</strong> {formatCurrency(selectedAccount.balance)}</p>
          <p><strong>Status:</strong> {selectedAccount.status}</p>
          {pendingAction && <p>This action updates the account status in the backend.</p>}
          <button type="button" disabled={loading} onClick={() => { setSelectedAccount(null); setPendingAction('') }}>Cancel</button>{' '}
          {pendingAction && <button type="button" disabled={loading} onClick={runAction}>{loading ? 'Updating...' : `Confirm ${pendingAction.toLowerCase()}`}</button>}
        </div>
      )}
    </div>
  )
}

export default AccountList
