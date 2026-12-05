
import { useEffect, useState, useCallback, lazy, Suspense } from 'react'
import {
  Routes,
  Route,
  Navigate,
  useNavigate
} from 'react-router-dom'

import DashboardLayout from './layouts/DashboardLayout'

const Auth = lazy(() => import('./components/Auth'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Wishlist = lazy(() => import('./pages/Wishlist'))
const Budget = lazy(() => import('./pages/Budget'))
const Assessment = lazy(() => import('./pages/Assessment'))
const Waiting = lazy(() => import('./pages/Waiting'))
const WaitingInsights = lazy(() => import('./pages/WaitingInsights'))
const AssessmentHistoryPage = lazy(() => import('./pages/AssessmentHistoryPage'))
const PurchaseHistory = lazy(() => import('./pages/PurchaseHistory'))
const BehaviorAnalysis = lazy(() => import('./pages/BehaviorAnalysis'))
const PersonalizedInsights = lazy(() => import('./pages/PersonalizedInsights'))

import './App.css'
import './Pages.css'

import { API_BASE_URL } from './config/api'

const API_URL = `${API_BASE_URL}/api/products`
const AUTH_URL = `${API_BASE_URL}/api/auth`

// ==========================================
// AUTHENTICATION AND SESSION MANAGEMENT
// ==========================================

function App() {
  const navigate = useNavigate()

  const [user, setUser] = useState(null)

  const [token, setToken] = useState(
    () => localStorage.getItem('buyorbye_token') || ''
  )

  const [checkingSession, setCheckingSession] =
    useState(true)

  useEffect(() => {
    const controller = new AbortController()

    async function checkSession() {
      if (!token) {
        setUser(null)
        setCheckingSession(false)
        return
      }

      try {
        const response = await fetch(
          `${AUTH_URL}/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            },
            signal: controller.signal
          }
        )

        const data = await response.json()

        if (!response.ok || !data.success) {
          throw new Error('Session expired.')
        }

        if (!controller.signal.aborted) {
          setUser(data.user)
        }

      } catch (err) {
        if (
          err.name !== 'AbortError' &&
          !controller.signal.aborted
        ) {
          localStorage.removeItem('buyorbye_token')
          setToken('')
          setUser(null)
        }
      } finally {
        if (!controller.signal.aborted) {
          setCheckingSession(false)
        }
      }
    }

    checkSession()

    return () => controller.abort()
  }, [token])

  function handleLogin(loggedInUser, authToken) {
    localStorage.setItem(
      'buyorbye_token',
      authToken
    )

    setUser(loggedInUser)
    setToken(authToken)
    setCheckingSession(false)

    navigate('/dashboard', {
      replace: true
    })
  }

  const handleLogout = useCallback(() => {
    localStorage.removeItem('buyorbye_token')

    setUser(null)
    setToken('')

    navigate('/login', {
      replace: true
    })
  }, [navigate])

  if (checkingSession) {
    return (
      <div className="session-loading">
        <span>♡</span>
        <h2>BUY OR BYE.</h2>
        <p>Preparing your personal space...</p>
      </div>
    )
  }

  if (!user || !token) {
    return (
      <Suspense
        fallback={
          <div className="session-loading">
            <span>♡</span>
            <h2>BUY OR BYE.</h2>
            <p>Loading...</p>
          </div>
        }
      >
        <Routes>

          <Route
            path="/login"
            element={<Auth onLogin={handleLogin} />}
          />

          <Route
            path="*"
            element={
              <Navigate to="/login" replace />
            }
          />

        </Routes>
      </Suspense>
    )
  }

  return (
    <AuthenticatedApp
      key={user.user_id}
      user={user}
      token={token}
      onLogout={handleLogout}
    />
  )
}

// ==========================================
// SHARED PRODUCT DATA AND PAGE ROUTES
// ==========================================

function AuthenticatedApp({
  user,
  token,
  onLogout
}) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [historyRefresh, setHistoryRefresh] =
    useState(0)

  const fetchProducts = useCallback(
    async (showLoading = true, signal) => {
      if (showLoading) {
        setLoading(true)
      }

      setError('')

      try {
        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`
          },
          signal
        })

        if (response.status === 401) {
          onLogout()
          return
        }

        const data = await response.json()

        if (!response.ok || !data.success) {
          throw new Error(
            data.message ||
            'Unable to retrieve your products.'
          )
        }

        if (!signal?.aborted) {
          setProducts(
            Array.isArray(data.products)
              ? data.products
              : []
          )
        }

      } catch (err) {
        if (
          err.name !== 'AbortError' &&
          !signal?.aborted
        ) {
          setError(err.message)
          throw err
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false)
        }
      }
    },
    [token, onLogout]
  )

  useEffect(() => {
    const controller = new AbortController()

    Promise.resolve()
      .then(() => {
        if (!controller.signal.aborted) {
          return fetchProducts(
            true,
            controller.signal
          )
        }
      })
      .catch(() => {})

    return () => controller.abort()
  }, [fetchProducts])

  async function handleProductsUpdate() {
    await fetchProducts(false)
  }

  function handleAssessmentComplete() {
    setHistoryRefresh(
      previous => previous + 1
    )
  }

  return (
    <>

      {error && (
        <div className="global-error-message" role="alert">
          <p>{error}</p>

          <button
            type="button"
            onClick={() =>
              fetchProducts().catch(() => {})
            }
          >
            Try again
          </button>
        </div>
      )}

      <Suspense
        fallback={
          <div className="session-loading">
            <span>♡</span>
            <h2>BUY OR BYE.</h2>
            <p>Loading...</p>
          </div>
        }
      >
        <Routes>

          <Route
            element={
              <DashboardLayout
                user={user}
                onLogout={onLogout}
              />
            }
          >

          <Route
            index
            element={
              <Navigate to="/dashboard" replace />
            }
          />

          <Route
            path="/dashboard"
            element={
              <Dashboard
                user={user}
                products={products}
                loading={loading}
              />
            }
          />

          <Route
            path="/wishlist"
            element={
              <Wishlist
                products={products}
                token={token}
                loading={loading}
                onProductsUpdate={handleProductsUpdate}
                onLogout={onLogout}
              />
            }
          />

          <Route
            path="/budget"
            element={
              <Budget
                products={products}
                token={token}
              />
            }
          />

          <Route
            path="/assessment"
            element={
              <Assessment
                products={products}
                token={token}
                onAssessmentComplete={
                  handleAssessmentComplete
                }
              />
            }
          />

          <Route
            path="/waiting"
            element={
              <Waiting
                products={products}
                token={token}
                onProductsUpdate={handleProductsUpdate}
              />
            }
          />

          <Route
            path="/waiting-insights"
            element={
              <WaitingInsights
                products={products}
                token={token}
                onProductsUpdate={handleProductsUpdate}
              />
            }
          />

          <Route
            path="/assessment-history"
            element={
              <AssessmentHistoryPage
                token={token}
                refreshKey={historyRefresh}
              />
            }
          />

          <Route
            path="/purchase-history"
            element={
              <PurchaseHistory
                products={products}
                token={token}
                refreshKey={historyRefresh}
              />
            }
          />

          <Route
            path="/behavior-analysis"
            element={
              <BehaviorAnalysis
                products={products}
                token={token}
                refreshKey={historyRefresh}
              />
            }
          />

          <Route
            path="/personalized-insights"
            element={
              <PersonalizedInsights
                products={products}
                token={token}
                refreshKey={historyRefresh}
              />
            }
          />

          <Route
            path="*"
            element={
              <Navigate to="/dashboard" replace />
            }
          />

        </Route>

      </Routes>
      </Suspense>

    </>
  )
}

export default App
