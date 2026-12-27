import '../App.css'
import CreateAccount from '../components/CreateAccount'

function Dashboard() {
  return (
    <div className="dashboard">
      <header>
        <h1>PayFlow</h1>
        <p>Welcome to your banking dashboard</p>
      </header>

      <section className="dashboard-content">
        <h2>Account Management</h2>
        <p>Manage your bank accounts easily.</p>

        <div className="dashboard-cards">
          <div className="card">
            <h3>Total Accounts</h3>
            <h2>0</h2>
          </div>

          <div className="card">
            <h3>Active Accounts</h3>
            <h2>0</h2>
          </div>

          <div className="card">
            <h3>Blocked Accounts</h3>
            <h2>0</h2>
          </div>
        </div>
           <CreateAccount />
      </section>
    </div>
  )
}

export default Dashboard
