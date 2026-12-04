
import { useState } from 'react'
import './Auth.css'

import { API_BASE_URL } from '../config/api'

const API_URL = `${API_BASE_URL}/api/auth`

function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm_password: ''
  })

  function handleChange(event) {
    const { name, value } = event.target

    setFormData(previous => ({
      ...previous,
      [name]: value
    }))
  }

  function switchMode() {
    setIsLogin(previous => !previous)
    setError('')
    setSuccess('')
    setShowPassword(false)

    setFormData({
      full_name: '',
      email: '',
      password: '',
      confirm_password: ''
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!isLogin) {
      if (formData.password.length < 8) {
        setError(
          'Password must contain at least 8 characters.'
        )
        return
      }

      if (
        formData.password !== formData.confirm_password
      ) {
        setError('Passwords do not match.')
        return
      }
    }

    try {
      setLoading(true)

      const endpoint = isLogin
        ? '/login'
        : '/register'

      const body = isLogin
        ? {
            email: formData.email,
            password: formData.password
          }
        : {
            full_name: formData.full_name,
            email: formData.email,
            password: formData.password
          }

      const response = await fetch(
        `${API_URL}${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(body)
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Something went wrong.'
        )
      }

      if (isLogin) {
        onLogin(data.user, data.token)
      } else {
        setIsLogin(true)

        setSuccess(
          'Account created successfully! You may now log in. ♡'
        )

        setFormData(previous => ({
          ...previous,
          full_name: '',
          password: '',
          confirm_password: ''
        }))
      }

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">

      <div className="auth-container">

        {/* BRANDING PANEL */}

        <div className="auth-brand">

          <div className="auth-decoration">
            ♡
          </div>

          <p className="auth-eyebrow">
            YOUR MINDFUL SHOPPING COMPANION
          </p>

          <h1>BUY OR BYE.</h1>

          <p className="auth-tagline">
            Think before you buy.
            <br />
            Choose what truly matters.
          </p>

          <div className="auth-divider" />

          <p className="auth-description">
            A little space to understand your shopping
            habits, make thoughtful decisions, and
            build a healthier relationship with spending.
          </p>

          <div className="auth-features">
            <span>♡ Mindful purchase decisions</span>
            <span>✿ Personalized recommendations</span>
            <span>₱ Thoughtful budget management</span>
            <span>◷ Cooling-off periods</span>
          </div>

          <p className="auth-brand-footer">
            Less impulse. More intention.
          </p>

        </div>

        {/* LOGIN AND REGISTRATION FORM */}

        <div className="auth-form-panel">

          <div className="auth-form-content">

            <div className="auth-tabs">

              <button
                type="button"
                className={isLogin ? 'auth-active' : ''}
                disabled={loading}
                onClick={() => {
                  if (!isLogin) switchMode()
                }}
              >
                Login
              </button>

              <button
                type="button"
                className={!isLogin ? 'auth-active' : ''}
                disabled={loading}
                onClick={() => {
                  if (isLogin) switchMode()
                }}
              >
                Register
              </button>

            </div>

            <p className="auth-eyebrow">
              {isLogin
                ? 'HELLO AGAIN'
                : 'A FRESH START'}
            </p>

            <h2>
              {isLogin
                ? 'Welcome back! ♡'
                : 'Create your account'}
            </h2>

            <p className="auth-subtitle">
              {isLogin
                ? 'Make room for more mindful decisions.'
                : 'Begin your mindful shopping journey.'}
            </p>

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="auth-success" role="status">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              {!isLogin && (
                <div className="auth-field">

                  <label htmlFor="full_name">
                    Full Name
                  </label>

                  <input
                    id="full_name"
                    name="full_name"
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.full_name}
                    onChange={handleChange}
                    maxLength={100}
                    autoComplete="name"
                    required
                  />

                </div>
              )}

              <div className="auth-field">

                <label htmlFor="email">
                  Email Address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  maxLength={150}
                  autoComplete="email"
                  required
                />

              </div>

              <div className="auth-field">

                <label htmlFor="password">
                  Password
                </label>

                <div className="auth-password">

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete={
                      isLogin
                        ? 'current-password'
                        : 'new-password'
                    }
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(previous => !previous)
                    }
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>

                </div>

                {!isLogin && (
                  <small>
                    Use at least 8 characters.
                  </small>
                )}

              </div>

              {!isLogin && (
                <div className="auth-field">

                  <label htmlFor="confirm_password">
                    Confirm Password
                  </label>

                  <input
                    id="confirm_password"
                    name="confirm_password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Confirm your password"
                    value={formData.confirm_password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />

                </div>
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading
                  ? 'Please wait...'
                  : isLogin
                    ? 'Login ♡'
                    : 'Create Account ♡'}
              </button>

            </form>

            <p className="auth-switch">

              {isLogin
                ? "Don't have an account?"
                : 'Already have an account?'}

              {' '}

              <button
                type="button"
                disabled={loading}
                onClick={switchMode}
              >
                {isLogin ? 'Sign up' : 'Login'}
              </button>

            </p>

            <p className="auth-footer">
              Made for thoughtful choices. ♡
            </p>

          </div>

        </div>

      </div>

    </div>
  )
}

export default Auth
