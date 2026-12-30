
function Sidebar() {
  return (
    <aside className="sidebar">

      <div className="sidebar-brand">
        <h2>PayFlow</h2>
        <span>Payment Management</span>
      </div>

      <nav className="sidebar-nav">
        <a href="#overview" className="nav-item active">
          <span>▣</span> Overview
        </a>

        <a href="#accounts" className="nav-item">
          <span>▤</span> Accounts
        </a>

        <div className="nav-item disabled">
          <span>⇄</span> Transactions
          <small>Coming soon</small>
        </div>

        <div className="nav-item disabled">
          <span>⇆</span> Transfers
          <small>Coming soon</small>
        </div>

        <div className="nav-item disabled">
          <span>▥</span> Reports
          <small>Coming soon</small>
        </div>

        <div className="nav-item disabled">
          <span>⚙</span> Settings
        </div>
      </nav>

      <div className="sidebar-footer">
        <p>PayFlow v1.0</p>
        <span>Banking Dashboard</span>
      </div>

    </aside>
  )
}

export default Sidebar
