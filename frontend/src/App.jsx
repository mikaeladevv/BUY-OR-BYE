
import { useEffect, useState } from 'react'
import Auth from './components/Auth'
import AssessmentHistory from './components/AssessmentHistory'
import PurchaseAssessment from './components/PurchaseAssessment'
import BudgetManagement from './components/BudgetManagement'
import PurchaseDecision from './components/PurchaseDecision'
import WaitingPeriod from './components/WaitingPeriod'
import BehaviorInsights from './components/BehaviorInsights'
import './App.css'

const API_URL = 'http://localhost:5000/api/products'
const AUTH_URL = 'http://localhost:5000/api/auth'

// ==========================================
// AUTHENTICATION AND SESSION MANAGEMENT
// ==========================================

function App() {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(
    () => localStorage.getItem('buyorbye_token') || ''
  )
  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    async function checkSession() {
      if (!token) {
        setUser(null)
        setCheckingSession(false)
        return
      }

      try {
        const response = await fetch(`${AUTH_URL}/me`, {
          headers: {
            Authorization: `Bearer ${token}`
          },
          signal: controller.signal
        })

        const data = await response.json()

        if (!response.ok || !data.success) {
          throw new Error('Session expired.')
        }

        setUser(data.user)

      } catch (err) {
        if (err.name !== 'AbortError') {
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
    localStorage.setItem('buyorbye_token', authToken)

    setUser(loggedInUser)
    setToken(authToken)

    window.scrollTo(0, 0)
  }

  function handleLogout() {
    localStorage.removeItem('buyorbye_token')

    setUser(null)
    setToken('')

    window.location.hash = ''
    window.scrollTo(0, 0)
  }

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
    return <Auth onLogin={handleLogin} />
  }

  return (
    <Dashboard
      key={user.user_id}
      user={user}
      token={token}
      onLogout={handleLogout}
    />
  )
}

// ==========================================
// PERSONAL DASHBOARD
// ==========================================

function Dashboard({ user, token, onLogout }) {
  const USER_ID = Number(user.user_id)

  const firstName =
    user.full_name?.trim().split(/\s+/)[0] || 'Shopper'

  const [products, setProducts] = useState([])
  const [historyRefresh, setHistoryRefresh] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [formData, setFormData] = useState({
    product_name: '',
    category: '',
    price: '',
    product_url: '',
    description: ''
  })

  useEffect(() => {
    fetchProducts()
  }, [USER_ID, token])

  async function fetchProducts(showLoading = true) {
    try {
      if (showLoading) {
        setLoading(true)
      }

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (response.status === 401) {
        onLogout()
        return
      }

      if (!response.ok) {
        throw new Error('Unable to retrieve wishlist.')
      }

      const data = await response.json()

      if (!data.success) {
        throw new Error(
          data.message || 'Unable to retrieve wishlist.'
        )
      }

      setProducts(
        data.products.filter(
          product => Number(product.user_id) === USER_ID
        )
      )

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function handleInputChange(event) {
    const { name, value } = event.target

    setFormData(previous => ({
      ...previous,
      [name]: value
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setSuccess('')

    const price = Number(formData.price)

    if (
      !Number.isFinite(price) ||
      price <= 0 ||
      price > 99999999.99
    ) {
      setError('Please enter a valid product price.')
      return
    }

    if (!formData.product_name.trim()) {
      setError('Please enter a product name.')
      return
    }

    try {
      setSaving(true)

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          product_name: formData.product_name.trim(),
          user_id: USER_ID,
          price
        })
      })

      if (response.status === 401) {
        onLogout()
        return
      }

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Failed to save product.'
        )
      }

      setFormData({
        product_name: '',
        category: '',
        price: '',
        product_url: '',
        description: ''
      })

      setShowForm(false)

      setSuccess(
        'Your product has been added to your wishlist! ♡'
      )

      await fetchProducts(false)

    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  // ==========================================
  // PURCHASE DECISION CALCULATIONS
  // ==========================================

  const consideringProducts = products.filter(
    product =>
      (product.purchase_status || 'considering') ===
      'considering'
  )

  const purchasedProducts = products.filter(
    product => product.purchase_status === 'purchased'
  )

  const skippedProducts = products.filter(
    product => product.purchase_status === 'skipped'
  )

  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()

  function isCurrentMonth(dateValue) {
    if (!dateValue) return false

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) return false

    return (
      date.getMonth() === currentMonth &&
      date.getFullYear() === currentYear
    )
  }

  const plannedSpending = consideringProducts.reduce(
    (total, product) =>
      total + Number(product.price || 0),
    0
  )

  const monthlyPurchases = purchasedProducts.filter(
    product => isCurrentMonth(product.decision_date)
  )

  const actualSpending = monthlyPurchases.reduce(
    (total, product) =>
      total + Number(product.purchased_price || 0),
    0
  )

  const potentialSavings = skippedProducts.reduce(
    (total, product) =>
      total + Number(product.price || 0),
    0
  )

  const formatPrice = amount =>
    `₱${Number(amount).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`

  function safeProductUrl(value) {
    try {
      const url = new URL(value)

      return ['http:', 'https:'].includes(url.protocol)
        ? url.href
        : null
    } catch {
      return null
    }
  }

  return (
    <div className="app-container">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">
          <span className="brand-name">
            buy or bye<span>®</span>
          </span>

          <p>THOUGHTFUL SPENDING</p>
        </div>

        <div className="sidebar-section">

          <p className="menu-label">MENU</p>

          <a href="#dashboard" className="nav-link active">
            <span>⌂</span> Dashboard
          </a>

          <a href="#wishlist" className="nav-link">
            <span>♡</span> My Wishlist
          </a>

          <a href="#budget" className="nav-link">
            <span>₱</span> Budget Management
          </a>

          <a href="#assessment" className="nav-link">
            <span>✧</span> Purchase Assessment
          </a>

          <a href="#waiting" className="nav-link">
            <span>◷</span> Waiting Period
          </a>

          <a href="#waiting-insights" className="nav-link">
            <span>✧</span> Waiting Insights
          </a>

          <a href="#history" className="nav-link">
            <span>◷</span> Assessment History
          </a>

          <a href="#purchase-history" className="nav-link">
            <span>✓</span> Purchase History
          </a>

          <a href="#behavior-analysis" className="nav-link">
            <span>▥</span> Behavior Analysis
          </a>

          <a href="#personalized-insights" className="nav-link">
            <span>✧</span> Personalized Insights
          </a>

        </div>

        {/* LOGGED-IN USER PROFILE */}

        <div className="sidebar-bottom">

          <div className="profile">

            <div className="profile-avatar">
              {firstName.charAt(0).toUpperCase()}
            </div>

            <div className="profile-details">
              <strong>{user.full_name}</strong>
              <p>{user.email}</p>
            </div>

          </div>

          <button
            type="button"
            className="logout-button"
            onClick={onLogout}
          >
            <span>↪</span> Log Out
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content" id="dashboard">

        <header className="topbar">

          <p>MY PERSONAL SPACE</p>

          <div className="topbar-right">

            <span className="today-label">
              A little wiser every day ♡
            </span>

          </div>

        </header>

        {/* WELCOME SECTION */}

        <section className="welcome-section">

          <div>

            <p className="eyebrow">
              YOUR MONEY, YOUR CHOICES
            </p>

            <p className="personal-greeting">
              Hello, {firstName}! ♡
            </p>

            <h1>
              Spend with intention,<br />
              <em>not impulse.</em>
            </h1>

            <p className="welcome-description">
              A little space to pause, reflect, and make
              thoughtful decisions before you buy.
            </p>

            <button
              className="primary-button"
              onClick={() =>
                document
                  .getElementById('assessment')
                  ?.scrollIntoView({
                    behavior: 'smooth'
                  })
              }
            >
              Start a purchase assessment <span>→</span>
            </button>

          </div>

          <div className="welcome-decoration">

            <span className="decoration-heart">♡</span>

            <p>
              LESS IMPULSE.<br />
              MORE INTENTION.
            </p>

            <span className="decoration-star">✳</span>

          </div>

        </section>

        {/* FINANCIAL OVERVIEW */}

        <section className="overview-section">

          <div className="section-heading">

            <div>

              <p className="eyebrow">
                YOUR FINANCIAL SNAPSHOT
              </p>

              <h2>A little overview</h2>

            </div>

            <span className="subtle-note">
              Your journey starts here ♡
            </span>

          </div>

          <div className="stats-grid">

            <div className="stat-card pink-card">

              <span className="stat-icon">♡</span>

              <p>WISHLIST ITEMS</p>

              <h3>
                {loading
                  ? '—'
                  : consideringProducts.length}
              </h3>

              <span>
                Things you're still considering
              </span>

            </div>

            <div className="stat-card cream-card">

              <span className="stat-icon">₱</span>

              <p>PLANNED SPENDING</p>

              <h3>
                {loading
                  ? '—'
                  : formatPrice(plannedSpending)}
              </h3>

              <span>Your potential purchases</span>

            </div>

            <div className="stat-card brown-card">

              <span className="stat-icon">✓</span>

              <p>ACTUAL SPENDING</p>

              <h3>
                {loading
                  ? '—'
                  : formatPrice(actualSpending)}
              </h3>

              <span>
                {monthlyPurchases.length} purchase(s)
                this month
              </span>

            </div>

            <div className="stat-card green-card">

              <span className="stat-icon">✧</span>

              <p>POTENTIAL SAVINGS</p>

              <h3>
                {loading
                  ? '—'
                  : formatPrice(potentialSavings)}
              </h3>

              <span>
                From {skippedProducts.length} skipped
                product(s)
              </span>

            </div>

          </div>

        </section>

        {/* WISHLIST */}

        <section
          className="content-section"
          id="wishlist"
        >

          <div className="section-heading">

            <div>

              <p className="eyebrow">
                THINGS ON YOUR MIND
              </p>

              <h2>Your wishlist</h2>

            </div>

            <button
              className="primary-button wishlist-add-button"
              onClick={() => {
                setShowForm(!showForm)
                setError('')
                setSuccess('')
              }}
            >
              {showForm
                ? 'Close form'
                : '+ Add to Wishlist'}
            </button>

          </div>

          {success && (
            <p className="success-message">
              {success}
            </p>
          )}

          {error && (
            <p className="error-message">
              {error}
            </p>
          )}

          {/* ADD PRODUCT FORM */}

          {showForm && (
            <form
              className="wishlist-form"
              onSubmit={handleSubmit}
            >

              <div className="form-heading">

                <p className="eyebrow">
                  A LITTLE SOMETHING YOU WANT
                </p>

                <h3>Add a product</h3>

                <p>
                  Write down what you're thinking of buying.
                </p>

              </div>

              <div className="form-grid">

                <div className="form-group">

                  <label htmlFor="product_name">
                    Product name *
                  </label>

                  <input
                    id="product_name"
                    name="product_name"
                    value={formData.product_name}
                    onChange={handleInputChange}
                    placeholder="e.g. Pink tote bag"
                    required
                  />

                </div>

                <div className="form-group">

                  <label htmlFor="category">
                    Category
                  </label>

                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                  >
                    <option value="">
                      Choose a category
                    </option>

                    <option value="Fashion">
                      Fashion
                    </option>

                    <option value="Beauty">
                      Beauty
                    </option>

                    <option value="Technology">
                      Technology
                    </option>

                    <option value="Food">
                      Food
                    </option>

                    <option value="Home">
                      Home
                    </option>

                    <option value="Education">
                      Education
                    </option>

                    <option value="Other">
                      Other
                    </option>

                  </select>

                </div>

                <div className="form-group">

                  <label htmlFor="price">
                    Price (₱) *
                  </label>

                  <input
                    id="price"
                    name="price"
                    type="number"
                    min="0.01"
                    max="99999999.99"
                    step="0.01"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="e.g. 850.00"
                    required
                  />

                </div>

                <div className="form-group">

                  <label htmlFor="product_url">
                    Product link
                  </label>

                  <input
                    id="product_url"
                    name="product_url"
                    type="url"
                    value={formData.product_url}
                    onChange={handleInputChange}
                    placeholder="https://example.com"
                  />

                </div>

                <div className="form-group full-width">

                  <label htmlFor="description">
                    Description
                  </label>

                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Why are you considering this purchase?"
                    rows="3"
                  />

                </div>

              </div>

              <div className="form-actions">

                <button
                  type="button"
                  className="text-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : 'Save to Wishlist ♡'}
                </button>

              </div>

            </form>
          )}

          {/* PRODUCT LIST */}

          {loading ? (

            <div className="empty-state">
              <p>Loading your wishlist...</p>
            </div>

          ) : products.length === 0 ? (

            <div className="empty-state">

              <span className="empty-heart">♡</span>

              <h3>Your wishlist is waiting</h3>

              <p>
                Save the things you want and give yourself
                <br />
                time to decide if they're really worth it.
              </p>

            </div>

          ) : (

            <div className="wishlist-grid">

              {products.map(product => (

                <article
                  className="product-card"
                  key={product.product_id}
                >

                  <span className="product-category">
                    {product.category || 'Uncategorized'}
                  </span>

                  <h3>{product.product_name}</h3>

                  <p className="product-description">
                    {product.description ||
                      'A little something to consider.'}
                  </p>

                  <div className="product-card-bottom">

                    <strong>
                      {formatPrice(product.price)}
                    </strong>

                    {safeProductUrl(product.product_url) && (
                      <a
                        href={safeProductUrl(product.product_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View product ↗
                      </a>
                    )}

                  </div>

                  {/* PURCHASE DECISION TRACKING */}

                  <PurchaseDecision
                    product={product}
                    userId={USER_ID}
                    token={token}
                    onDecisionUpdate={() =>
                      fetchProducts(false)
                    }
                  />

                </article>

              ))}

            </div>

          )}

        </section>

        {/* BUDGET MANAGEMENT */}

        <BudgetManagement
          userId={USER_ID}
          products={products}
          token={token}
        />

        {/* PURCHASE ASSESSMENT */}

        <PurchaseAssessment
          products={consideringProducts}
          userId={USER_ID}
          token={token}
          onAssessmentComplete={() =>
            setHistoryRefresh(previous => previous + 1)
          }
        />

        {/* WAITING PERIOD AND INSIGHTS */}

        <WaitingPeriod
          userId={USER_ID}
          products={products}
          token={token}
          onDecisionUpdate={() =>
            fetchProducts(false)
          }
        />

        {/* ASSESSMENT HISTORY */}

        <AssessmentHistory
          userId={USER_ID}
          token={token}
          refreshKey={historyRefresh}
        />

        {/* PURCHASE HISTORY AND BEHAVIORAL INSIGHTS */}

        <BehaviorInsights
          userId={USER_ID}
          products={products}
          token={token}
          refreshKey={historyRefresh}
        />

        {/* FOOTER */}

        <footer className="footer">
          Made with intention ♡ BUY OR BYE
        </footer>

      </main>

    </div>
  )
}

export default App
