
import { useEffect, useState } from 'react'
import AssessmentHistory from './components/AssessmentHistory'
import PurchaseAssessment from './components/PurchaseAssessment'
import BudgetManagement from './components/BudgetManagement'
import PurchaseDecision from './components/PurchaseDecision'
import WaitingPeriod from './components/WaitingPeriod'
import BehaviorInsights from './components/BehaviorInsights'
import './App.css'

const API_URL = 'http://localhost:5000/api/products'
const USER_ID = 1 // Temporary test user until login is implemented

function App() {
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

  // Load wishlist products from the backend
  useEffect(() => {
    fetchProducts()
  }, [])

  async function fetchProducts(showLoading = true) {
    try {
      if (showLoading) {
        setLoading(true)
      }

      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error('Unable to retrieve wishlist.')
      }

      const data = await response.json()

      if (!data.success) {
        throw new Error(
          data.message || 'Unable to retrieve wishlist.'
        )
      }

      // Only display products belonging to the temporary test user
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

    if (!Number.isFinite(price) || price <= 0) {
      setError('Please enter a price greater than zero.')
      return
    }

    try {
      setSaving(true)

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          user_id: USER_ID,
          price
        })
      })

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

  // Products that the user is still considering
  const consideringProducts = products.filter(
    product =>
      (product.purchase_status || 'considering') ===
      'considering'
  )

  // Products that have already been purchased
  const purchasedProducts = products.filter(
    product => product.purchase_status === 'purchased'
  )

  // Products that the user decided not to buy
  const skippedProducts = products.filter(
    product => product.purchase_status === 'skipped'
  )

  // Current month and year
  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()

  // Check if a decision was made this month
  function isCurrentMonth(dateValue) {
    if (!dateValue) return false

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) return false

    return (
      date.getMonth() === currentMonth &&
      date.getFullYear() === currentYear
    )
  }

  // Total price of products still being considered
  const plannedSpending = consideringProducts.reduce(
    (total, product) => total + Number(product.price || 0),
    0
  )

  // Confirmed purchases for the current month
  const monthlyPurchases = purchasedProducts.filter(
    product => isCurrentMonth(product.decision_date)
  )

  // Actual amount spent this month
  const actualSpending = monthlyPurchases.reduce(
    (total, product) =>
      total + Number(product.purchased_price || 0),
    0
  )

  // Total potential spending avoided from skipped products
  const potentialSavings = skippedProducts.reduce(
    (total, product) => total + Number(product.price || 0),
    0
  )

  // Format amounts in Philippine pesos
  const formatPrice = amount =>
    `₱${Number(amount).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`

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

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="profile-avatar">M</div>
            <div>
              <strong>My Account</strong>
              <p>Personal space</p>
            </div>
          </div>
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

        {/* WELCOME */}
        <section className="welcome-section">
          <div>
            <p className="eyebrow">
              YOUR MONEY, YOUR CHOICES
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
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              Start a purchase assessment <span>→</span>
            </button>
          </div>

          <div className="welcome-decoration">
            <span className="decoration-heart">♡</span>
            <p>LESS IMPULSE.<br />MORE INTENTION.</p>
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

            {/* WISHLIST ITEMS */}
            <div className="stat-card pink-card">
              <span className="stat-icon">♡</span>
              <p>WISHLIST ITEMS</p>

              <h3>
                {loading ? '—' : consideringProducts.length}
              </h3>

              <span>Things you're still considering</span>
            </div>

            {/* PLANNED SPENDING */}
            <div className="stat-card cream-card">
              <span className="stat-icon">₱</span>
              <p>PLANNED SPENDING</p>

              <h3>
                {loading ? '—' : formatPrice(plannedSpending)}
              </h3>

              <span>Your potential purchases</span>
            </div>

            {/* ACTUAL SPENDING */}
            <div className="stat-card brown-card">
              <span className="stat-icon">✓</span>
              <p>ACTUAL SPENDING</p>

              <h3>
                {loading ? '—' : formatPrice(actualSpending)}
              </h3>

              <span>
                {monthlyPurchases.length} purchase(s) this month
              </span>
            </div>

            {/* POTENTIAL SAVINGS */}
            <div className="stat-card green-card">
              <span className="stat-icon">✧</span>
              <p>POTENTIAL SAVINGS</p>

              <h3>
                {loading ? '—' : formatPrice(potentialSavings)}
              </h3>

              <span>
                From {skippedProducts.length} skipped product(s)
              </span>
            </div>

          </div>
        </section>

        {/* WISHLIST */}
        <section className="content-section" id="wishlist">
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
            <p className="success-message">{success}</p>
          )}

          {error && (
            <p className="error-message">{error}</p>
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
                    <option value="Fashion">Fashion</option>
                    <option value="Beauty">Beauty</option>
                    <option value="Technology">Technology</option>
                    <option value="Food">Food</option>
                    <option value="Home">Home</option>
                    <option value="Education">Education</option>
                    <option value="Other">Other</option>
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

                    {product.product_url && (
                      <a
                        href={product.product_url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View product ↗
                      </a>
                    )}
                  </div>

                  {/* PURCHASE DECISION TRACKING */}
                  <PurchaseDecision
                    product={product}
                    userId={USER_ID}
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
        />

        {/* PURCHASE ASSESSMENT */}
        <PurchaseAssessment
          products={consideringProducts}
          onAssessmentComplete={() =>
            setHistoryRefresh(previous => previous + 1)
          }
        />
          {/* WAITING PERIOD AND INSIGHTS */}
<WaitingPeriod
  userId={USER_ID}
  products={products}
  onDecisionUpdate={() => fetchProducts(false)}
/>
<a href="#waiting" className="nav-link">
  <span>◷</span> Waiting Period
</a>

<a href="#waiting-insights" className="nav-link">
  <span>✧</span> Waiting Insights
</a>
        {/* ASSESSMENT HISTORY */}
        <AssessmentHistory
          userId={USER_ID}
          refreshKey={historyRefresh}
        />
{/* PURCHASE HISTORY AND BEHAVIORAL INSIGHTS */}

<BehaviorInsights
  userId={USER_ID}
  products={products}
  refreshKey={historyRefresh}
/>
        <footer className="footer">
          Made with intention ♡ BUY OR BYE
        </footer>

      </main>
    </div>
  )
}

export default App
