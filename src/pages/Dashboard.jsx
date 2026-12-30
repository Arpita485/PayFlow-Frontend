import { useEffect, useState } from 'react'
import '../App.css'
import api from '../api/axiosConfig'
import TransferForm from '../components/TransferForm'
import CreateAccount from '../components/CreateAccount'
import AccountList from '../components/AccountList'
import TransactionForm from '../components/TransactionForm'
import TransactionHistory from '../components/TransactionHistory'

function Dashboard() {
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [showBalances, setShowBalances] = useState(false)
  const [themePreference, setThemePreference] = useState(() => localStorage.getItem('payflow-theme') || 'system')
  const [activeTheme, setActiveTheme] = useState(() => {
    const savedTheme = localStorage.getItem('payflow-theme') || 'system'
    return savedTheme === 'system'
      ? (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
      : savedTheme
  })

  const fetchAccounts = async () => {
    try {
      const response = await api.get('/api/accounts/all')
      setAccounts(response.data)
      setError('')
    } catch (error) {
      console.error('Error fetching accounts:', error)
      setError('Unable to load accounts. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAccounts()
  }, [])

  useEffect(() => {
    localStorage.setItem('payflow-theme', themePreference)
    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)')
    const syncTheme = () => setActiveTheme(themePreference === 'system'
      ? (mediaQuery.matches ? 'light' : 'dark')
      : themePreference)
    syncTheme()
    if (themePreference === 'system') mediaQuery.addEventListener('change', syncTheme)
    return () => mediaQuery.removeEventListener('change', syncTheme)
  }, [themePreference])

  const totalAccounts = accounts.length

  const activeAccounts = accounts.filter(
    account => account.status === 'ACTIVE'
  ).length

  const blockedAccounts = accounts.filter(
    account => account.status === 'BLOCKED'
  ).length

  const closedAccounts = accounts.filter(
    account => account.status === 'CLOSED'
  ).length

  const totalBalance = accounts.reduce(
    (total, account) => total + Number(account.balance || 0),
    0
  )

  const filteredAccounts = accounts.filter(account =>
    `${account.accountHolder} ${account.accountNumber}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const formatCurrency = amount =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(amount)

  const maskAccountNumber = number => {
    const value = String(number || '')
    return `**** ${value.slice(-4)}`
  }

  return (
    <div className="app-layout" data-theme={activeTheme}>

      {/* LEFT SIDEBAR */}
      <aside className="left-sidebar">
        <div className="brand">
          <span className="brand-icon">P</span>
          <span>PayFlow</span>
        </div>

        <p className="sidebar-heading">MENU</p>

        <nav className="sidebar-navigation">
          <a href="#overview" className="sidebar-link selected">
            <span>D</span> Dashboard
          </a>

          <a href="#accounts" className="sidebar-link">
            <span>A</span> Accounts
          </a>

          <a href="#transactions" className="sidebar-link">
            <span>T</span> Transactions
          </a>
          <a href="#transfers" className="sidebar-link">
            <span>P</span> Payments
          </a>
          <a href="#history" className="sidebar-link">
            <span>H</span> Transaction History
          </a>
          <a href="#profile" className="sidebar-link">
            <span>U</span> Profile
          </a>

          <a href="#settings" className="sidebar-link">
            <span>S</span> Settings
          </a>
        </nav>

        <div className="sidebar-promo">
          <div className="promo-icon">+</div>
          <h3>PayFlow Banking</h3>
          <p>Manage your accounts and transactions in one place.</p>
          <span>PAYFLOW v1.0</span>
        </div>

        <div className="sidebar-bottom">
          <div className="profile-avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <p>Personal Banking</p>
          </div>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <main className="main-content" id="overview">

        {/* TOP BAR */}
        <header className="dashboard-topbar">
          <div className="global-search">
            <span>S</span>
            <input
              type="text"
              placeholder="Search accounts..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="topbar-actions">
            <span className="notification-icon">N</span>
            <div className="topbar-avatar">A</div>
          </div>
        </header>

        {/* PAGE HEADING */}
        <section className="page-heading">
          <div>
            <p className="eyebrow">YOUR FINANCIAL OVERVIEW</p>
            <h1>Accounts</h1>
            <p className="page-description">
              Manage your bank accounts and track your finances.
            </p>
          </div>

          <a href="#create-account" className="add-account-button">
            + Add Account
          </a>
        </section>

        {/* SUMMARY CARDS */}
        <section className="statistics-section">
          <div className="dashboard-cards">

            <div className="stat-card total-card">
              <p>Total Accounts</p>
              <h2>{loading ? '...'  : totalAccounts}</h2>
              <span>All registered accounts</span>
            </div>

            <div className="stat-card active-card">
              <p>Active Accounts</p>
              <h2>{loading ? '...'  : activeAccounts}</h2>
              <span>Currently operational</span>
            </div>

            <div className="stat-card income-card">
              <p>Total Balance</p>
              <h2>{loading ? '...'  : formatCurrency(totalBalance)}</h2>
              <span>Combined account balance</span>
            </div>

            <div className="stat-card closed-card">
              <p>Restricted / Closed</p>
              <h2>{loading ? '...'  : blockedAccounts + closedAccounts}</h2>
              <span>
                Blocked: {blockedAccounts} | Closed: {closedAccounts}
              </span>
            </div>

          </div>
        </section>

        {/* BANK ACCOUNTS */}
        <section className="bank-accounts-section" id="accounts">
          <div className="section-heading">
            <div>
              <h2>Bank Accounts</h2>
              <p>Your registered PayFlow accounts</p>
            </div>

            <span className="account-count">
              {filteredAccounts.length} Accounts
            </span>
            <button
              type="button"
              className="balance-visibility-button"
              aria-pressed={showBalances}
              onClick={() => setShowBalances(value => !value)}
            >
              {showBalances ? 'Hide balances' : 'Show balances'}
            </button>
          </div>

          {loading ? (
            <p className="message">Loading accounts...</p>
          ) : error ? (
            <p className="error-message">{error}</p>
          ) : filteredAccounts.length === 0 ? (
            <div className="empty-state">
              <span>A</span>
              <h3>No accounts found</h3>
              <p>Create an account or try a different search.</p>
            </div>
          ) : (
            <div className="bank-account-grid">
              {filteredAccounts.map((account, index) => (
                <article
                  className={`bank-account-card accent-${index % 4}`}
                  key={account.id ?? account.accountNumber}
                >
                  <div className="bank-card-header">
                    <div className="bank-card-icon">
                      {['P', 'F', 'B', 'A'][index % 4]}
                    </div>

                    <span className={`account-status ${account.status?.toLowerCase()}`}>
                      {account.status}
                    </span>
                  </div>

                  <h3>{account.accountHolder}</h3>
                  <p className="account-type">PayFlow Bank Account</p>

                  <div className="bank-card-details">
                    <div>
                      <span>Balance</span>
                      <strong>{showBalances ? formatCurrency(account.balance) : 'INR ****'}</strong>
                    </div>

                    <div>
                      <span>Account Number</span>
                      <strong>{maskAccountNumber(account.accountNumber)}</strong>
                    </div>
                  </div>

                  <div className="bank-card-footer">
                    <span>Account #{account.id ?? 'ID unavailable'}</span>
                    <span>***</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* ACCOUNT OPERATIONS */}
        <section className="operations-section" id="create-account">
          <div className="section-heading">
            <div>
              <h2>Account Management</h2>
              <p>Create and search your accounts.</p>
            </div>
          </div>

          <div className="operations-grid">
            <div className="operation-panel">
              <CreateAccount onAccountCreated={fetchAccounts} />
            </div>

            <div className="operation-panel">
              <AccountList accounts={accounts} onAccountsChanged={fetchAccounts} />
            </div>
          </div>
        </section>

        {/* TRANSACTIONS */}
        <section className="transaction-section" id="transactions">
          <div className="section-heading">
            <div>
              <h2>Deposit & Withdraw</h2>
              <p>Manage your account balances.</p>
            </div>
          </div>

          <TransactionForm accounts={accounts} onTransactionSuccess={fetchAccounts} />
        </section>

        {/* MONEY TRANSFERS */}
<section className="transaction-section" id="transfers">

  <div className="section-heading">
    <div>
      <h2>Money Transfers</h2>
      <p>Transfer funds between PayFlow accounts.</p>
    </div>
  </div>

  <TransferForm accounts={accounts} onTransferSuccess={fetchAccounts} />

</section>

{/* TRANSACTION HISTORY */}
<section className="transaction-section" id="history">
  <TransactionHistory accounts={accounts} />
</section>

{/* PROFILE */}
<section className="transaction-section" id="profile">
  <div className="section-heading">
    <div>
      <h2>My Profile</h2>
      <p>A simple demo profile for this PayFlow project.</p>
    </div>
  </div>

  <div className="profile-card">
    <div className="profile-avatar large-avatar">A</div>

    <div className="profile-information">
      <h3>Demo profile</h3>
      <p>Working on it</p>
    </div>

    <div className="profile-details">
      <div>
        <span>Profile</span>
        <strong>Demo user</strong>
      </div>
      <div>
        <span>Application</span>
        <strong>PayFlow Banking</strong>
      </div>
      <div>
        <span>Version</span>
        <strong>1.0</strong>
      </div>
    </div>
  </div>
</section>

{/* SETTINGS */}
<section className="transaction-section" id="settings">
  <div className="section-heading">
    <div>
      <h2>Settings</h2>
        <p>Choose how PayFlow looks on this device.</p>
    </div>
  </div>

  <div className="settings-card">
    <div className="settings-item">
      <div>
        <h3>Application</h3>
        <p>PayFlow Banking Dashboard</p>
      </div>
      <span className="settings-value">Version 1.0</span>
    </div>

    <div className="settings-item">
      <div>
        <h3>Currency</h3>
        <p>Default currency for account balances.</p>
      </div>
      <span className="settings-value">INR</span>
    </div>

    <div className="settings-item theme-setting">
      <div>
        <h3>Theme</h3>
        <p>Default follows your device appearance. Your choice is saved in this browser.</p>
      </div>
      <select aria-label="Theme" value={themePreference} onChange={event => setThemePreference(event.target.value)}>
        <option value="system">Default</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </div>
    <p className="settings-note">Still working on settings, okay?</p>
  </div>
</section>

<footer className="closing-quote">It's not over until I win</footer>

      </main>
    </div>
  )
}

export default Dashboard


