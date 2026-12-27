import { useState } from 'react'
import axios from 'axios'

function CreateAccount() {

  const [formData, setFormData] = useState({
    accountNumber: '',
    accountHolder: '',
    balance: ''
  })

  const [message, setMessage] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      const response = await axios.post(
        'http://localhost:8080/api/accounts/createAccount',
        {
          ...formData,
          balance: Number(formData.balance)
        }
      )

      setMessage('Account created successfully!')
      console.log(response.data)

      setFormData({
        accountNumber: '',
        accountHolder: '',
        balance: ''
      })

    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Account creation failed!'
      )
      console.error(error)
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

        <button type="submit">Create Account</button>

      </form>

      {message && <p>{message}</p>}
    </div>
  )
}

export default CreateAccount
