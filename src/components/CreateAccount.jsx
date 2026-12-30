
import { useState } from 'react'
import api from '../api/axiosConfig'


function CreateAccount({ onAccountCreated }) {

  const [formData, setFormData] = useState({
    accountNumber: '',
    accountHolder: '',
    balance: ''
  })

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
     const response = await api.post('/api/accounts/createAccount',
       {
      ...formData,
      balance: formData.balance
})

      setMessage('Account created successfully!')

      console.log(response.data)

      setFormData({
        accountNumber: '',
        accountHolder: '',
        balance: ''
      })

      if (onAccountCreated) {
        await onAccountCreated()
      }

    } catch (error) {
      console.error('Account creation error:', error)

      setMessage(
        error.response?.data?.message ||
        'Account creation failed! Please try again.'
      )

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h2>Create New Account</h2>

      <form onSubmit={handleSubmit}>

        <input
          type="text"
          name="accountNumber"
          placeholder="Account Number"
          value={formData.accountNumber}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="accountHolder"
          placeholder="Account Holder Name"
          value={formData.accountHolder}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="balance"
          placeholder="Initial Balance"
          min="0"
          step="0.01"
          value={formData.balance}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Creating Account...' : 'Create Account'}
        </button>

      </form>

      {message && <p>{message}</p>}
    </div>
  )
}

export default CreateAccount
