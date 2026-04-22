import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'

const USER_KEY = 'rebalance_user'

// Sign-in / registration screen.
export default function SignIn() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [nameError, setNameError] = useState('')

  const saveAndGoHome = (userName: string, userEmail: string) => {
    localStorage.setItem(
      USER_KEY,
      JSON.stringify({ name: userName, email: userEmail }),
    )
    navigate('/home')
  }

  const validateName = (value: string): string => {
    const trimmed = value.trim()
    if (!trimmed) return 'Name is required'
    if (trimmed.length < 2 || trimmed.length > 40) return 'Name must be 2-40 characters'
    return ''
  }

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedName = name.trim()
    const error = validateName(trimmedName)
    if (error) {
      setNameError(error)
      return
    }
    setNameError('')
    const trimmedEmail = email.trim()
    if (!trimmedEmail) return
    const normalizedName = trimmedName.charAt(0).toUpperCase() + trimmedName.slice(1)
    saveAndGoHome(normalizedName, trimmedEmail)
  }

  return (
    <main className="screen sign-in-screen">
      <div className="signin-brand" aria-hidden="true">
        <img src="/logo.svg" alt="" className="signin-logo" />
        <h1 className="screen-title">BalanceUp</h1>
        <p className="muted">teen mental health & burnout prevention</p>
      </div>

      <section className="card sign-in-card">
        <form className="stack" onSubmit={onSubmit}>
          <input
            className="pill-input"
            type="text"
            placeholder="your name"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              if (nameError) setNameError('')
            }}
            required
          />
          {nameError && <p className="input-error">{nameError}</p>}
          <input
            className="pill-input"
            type="email"
            placeholder="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <button type="submit" className="gradient-btn full">
            Get started
          </button>
        </form>
      </section>

      <p className="signin-disclaimer">
        🔒 Your data stays on this device. AI chat may include your mood and balance scores to give better advice, but never your name or email.
      </p>
    </main>
  )
}
