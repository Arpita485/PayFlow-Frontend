import { useState } from 'react'

function AccountSearchSelect({ accounts = [], label, selectedAccount, onSelect, excludeAccountId }) {
  const [query, setQuery] = useState('')
  const [matches, setMatches] = useState(null)

  const searchAccounts = () => {
    const term = query.trim().toLowerCase()
    if (!term) {
      setMatches([])
      onSelect(null)
      return
    }
    const found = accounts.filter(account =>
      String(account.id) !== String(excludeAccountId ?? '') && (
        String(account.id ?? '').toLowerCase() === term ||
        String(account.accountNumber ?? '').trim().toLowerCase() === term ||
        String(account.accountHolder ?? '').trim().toLowerCase() === term
      )
    )
    setMatches(found)
    onSelect(found.length === 1 ? found[0] : null)
  }

  return (
    <div className="account-picker">
      <label htmlFor={`account-search-${label.toLowerCase().replaceAll(' ', '-')}`}>{label}</label>
      <div className="account-picker-controls">
        <input
          id={`account-search-${label.toLowerCase().replaceAll(' ', '-')}`}
          type="search"
          placeholder="Complete ID, account number, or holder name"
          value={query}
          onChange={event => {
            setQuery(event.target.value)
            setMatches(null)
            onSelect(null)
          }}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              event.preventDefault()
              searchAccounts()
            }
          }}
        />
        <button type="button" onClick={searchAccounts}>Search</button>
      </div>
      {matches?.length === 0 && <p className="message">No exact match. Enter the complete ID, account number, or holder name.</p>}
      {matches?.length > 1 && (
        <div className="form-group account-picker-matches">
          <label htmlFor={`account-match-${label.toLowerCase().replaceAll(' ', '-')}`}>Select the matching account</label>
          <select
            id={`account-match-${label.toLowerCase().replaceAll(' ', '-')}`}
            value={selectedAccount?.id ?? ''}
            onChange={event => onSelect(matches.find(account => String(account.id) === event.target.value) ?? null)}
          >
            <option value="">Choose account</option>
            {matches.filter(account => String(account.id) !== String(excludeAccountId ?? '')).map(account => (
              <option key={account.id} value={account.id}>ID {account.id} | {account.accountHolder} | {account.accountNumber}</option>
            ))}
          </select>
        </div>
      )}
      {selectedAccount && <p className="account-picker-selected">Selected: {selectedAccount.accountHolder} | {selectedAccount.accountNumber}</p>}
    </div>
  )
}

export default AccountSearchSelect
