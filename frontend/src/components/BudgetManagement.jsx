
import { useEffect, useState } from 'react'
import './BudgetManagement.css'
import { Link } from 'react-router-dom'
import { API_BASE_URL } from '../config/api'

const API_URL = `${API_BASE_URL}/api/budgets`

function BudgetManagement({ token, products = [] }) {
  const [budget, setBudget] = useState(null)
  const [budgetInput, setBudgetInput] = useState('')
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [selectedProductId, setSelectedProductId] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    fetchBudget(controller.signal)

    return () => controller.abort()
  }, [token])

  // ==========================================
  // RETRIEVE AUTHENTICATED USER'S BUDGET
  // ==========================================

  async function fetchBudget(signal) {
    try {
      setLoading(true)
      setError('')

      if (!token) {
        throw new Error(
          'Please log in to view your monthly budget.'
        )
      }

      const response = await fetch(API_URL, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`
        },
        signal
      })

      const data = await response.json()

      if (response.status === 401) {
        throw new Error(
          'Your session is invalid or expired. Please log in again.'
        )
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to retrieve budget.'
        )
      }

      if (!signal?.aborted) {
        setBudget(data.budget)
        setBudgetInput(
          data.budget?.monthly_budget ?? ''
        )
      }

    } catch (err) {
      if (
        err.name !== 'AbortError' &&
        !signal?.aborted
      ) {
        setBudget(null)
        setBudgetInput('')
        setError(err.message)
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false)
      }
    }
  }

  // ==========================================
  // SAVE AUTHENTICATED USER'S BUDGET
  // ==========================================

  async function handleSaveBudget(event) {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!token) {
      setError(
        'Please log in to save your monthly budget.'
      )
      return
    }

    const amount = Number(budgetInput)

    if (
      String(budgetInput).trim() === '' ||
      !Number.isFinite(amount) ||
      amount < 0 ||
      amount > 99999999.99
    ) {
      setError('Please enter a valid budget amount.')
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
          monthly_budget: amount
        })
      })

      const data = await response.json()

      if (response.status === 401) {
        throw new Error(
          'Your session is invalid or expired. Please log in again.'
        )
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to save budget.'
        )
      }

      setEditing(false)
      setSuccess(
        'Your monthly budget has been saved! ♡'
      )

      await fetchBudget()

    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  function formatPrice(amount) {
    return `₱${Number(amount).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`
  }

  // ==========================================
  // MONTHLY BUDGET CALCULATIONS
  // ==========================================

  const now = new Date()

  const budgetMonth = budget
    ? Number(budget.budget_month) - 1
    : now.getMonth()

  const budgetYear = budget
    ? Number(budget.budget_year)
    : now.getFullYear()

  function isBudgetMonth(dateValue) {
    if (!dateValue) return false

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) return false

    return (
      date.getMonth() === budgetMonth &&
      date.getFullYear() === budgetYear
    )
  }

  const monthlyBudget = Number(
    budget?.monthly_budget || 0
  )

  // Products still being considered
  const consideringProducts = products.filter(
    product =>
      (product.purchase_status || 'considering') ===
      'considering'
  )

  // Products purchased during the budget month
  const monthlyPurchases = products.filter(
    product =>
      product.purchase_status === 'purchased' &&
      isBudgetMonth(product.decision_date)
  )

  // Products skipped during the budget month
  const monthlySkipped = products.filter(
    product =>
      product.purchase_status === 'skipped' &&
      isBudgetMonth(product.decision_date)
  )

  // Actual amount spent this month
  const actualSpending = monthlyPurchases.reduce(
    (total, product) =>
      total + Number(product.purchased_price || 0),
    0
  )

  // Total pending wishlist prices
  const plannedSpending = consideringProducts.reduce(
    (total, product) =>
      total + Number(product.price || 0),
    0
  )

  // Potential spending avoided this month
  const potentialSavings = monthlySkipped.reduce(
    (total, product) =>
      total + Number(product.price || 0),
    0
  )

  // Available budget after confirmed purchases
  const remainingBudget =
    monthlyBudget - actualSpending

  // Expected balance if all pending items are bought
  const projectedBalance =
    remainingBudget - plannedSpending

  // Percentage of budget already spent
  const budgetPercentage = monthlyBudget > 0
    ? (actualSpending / monthlyBudget) * 100
    : 0

  const isOverBudget = remainingBudget < 0

  const isNearLimit =
    monthlyBudget > 0 &&
    budgetPercentage >= 80 &&
    !isOverBudget

  const progressWidth = monthlyBudget > 0
    ? Math.min(budgetPercentage, 100)
    : actualSpending > 0
      ? 100
      : 0

  // ==========================================
  // AFFORDABILITY CALCULATOR
  // ==========================================

  const selectedProduct = consideringProducts.find(
    product =>
      String(product.product_id) === selectedProductId
  )

  const productPrice = Number(
    selectedProduct?.price || 0
  )

  const fitsBudget =
    productPrice <= remainingBudget

  const balanceAfterPurchase =
    remainingBudget - productPrice

  const monthName = new Date(
    budgetYear,
    budgetMonth,
    1
  ).toLocaleDateString('en-PH', {
    month: 'long',
    year: 'numeric'
  })

  return (
    <section className="budget-management" id="budget">

      {/* SECTION HEADING */}
      <div className="bm-heading">
        <div>
          <p className="bm-eyebrow">
            SPEND WITH INTENTION
          </p>

          <h2>My Monthly Budget</h2>

          <p className="bm-subtitle">
            Make room for what truly matters.
          </p>
        </div>

        <button
          type="button"
          className="bm-primary-button"
          disabled={loading || saving || !token}
          onClick={() => {
            setEditing(!editing)
            setBudgetInput(
              budget?.monthly_budget ?? ''
            )
            setError('')
            setSuccess('')
          }}
        >
          {editing
            ? 'Cancel'
            : budget
              ? 'Edit Budget'
              : '+ Set Budget'}
        </button>
      </div>

      {error && (
        <div className="bm-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="bm-success" role="status">
          {success}
        </div>
      )}

      {/* BUDGET FORM */}
      {editing && (
        <form
          className="bm-form"
          onSubmit={handleSaveBudget}
        >
          <h3>Set your shopping budget</h3>

          <p>
            Decide how much you are comfortable
            allocating to shopping this month.
          </p>

          <label htmlFor="monthly-budget">
            Monthly Budget (₱)
          </label>

          <input
            id="monthly-budget"
            type="number"
            min="0"
            max="99999999.99"
            step="0.01"
            placeholder="e.g. 5000"
            value={budgetInput}
            onChange={event =>
              setBudgetInput(event.target.value)
            }
            disabled={saving}
            required
          />

          <button
            type="submit"
            className="bm-primary-button"
            disabled={saving || !token}
          >
            {saving ? 'Saving...' : 'Save Budget ♡'}
          </button>
        </form>
      )}

      {loading ? (
        <p className="bm-status">
          Loading your budget...
        </p>
      ) : budget ? (
        <>

          {/* REMAINING BUDGET */}
          <div className="bm-main-card">

            <div className="bm-card-top">
              <span>REMAINING MONTHLY BUDGET</span>
              <span>{monthName}</span>
            </div>

            <h3>{formatPrice(remainingBudget)}</h3>

            <p>
              {isOverBudget
                ? 'You have exceeded your shopping budget.'
                : 'Available for your next thoughtful purchase.'}
            </p>

            <div className="bm-progress-track">
              <div
                className={`bm-progress-fill ${
                  isOverBudget
                    ? 'bm-progress-danger'
                    : isNearLimit
                      ? 'bm-progress-warning'
                      : ''
                }`}
                style={{
                  width: `${progressWidth}%`
                }}
              />
            </div>

            <div className="bm-progress-info">
              <span>
                {monthlyBudget > 0
                  ? `${budgetPercentage.toFixed(1)}% spent`
                  : actualSpending > 0
                    ? 'Spending exceeds zero budget'
                    : 'Zero budget set'}
              </span>

              <span>
                {formatPrice(actualSpending)} of{' '}
                {formatPrice(monthlyBudget)}
              </span>
            </div>

          </div>

          {/* FINANCIAL STATISTICS */}
          <div className="bm-stats bm-advanced-stats">

            <div className="bm-stat bm-beige">
              <span className="bm-stat-icon">₱</span>
              <p>Monthly Budget</p>
              <strong>
                {formatPrice(monthlyBudget)}
              </strong>
              <small>Your allocated limit</small>
            </div>

            <div className="bm-stat bm-pink">
              <span className="bm-stat-icon">✓</span>
              <p>Actual Spending</p>
              <strong>
                {formatPrice(actualSpending)}
              </strong>
              <small>
                {monthlyPurchases.length} purchase(s)
                this month
              </small>
            </div>

            <div className="bm-stat bm-beige">
              <span className="bm-stat-icon">♡</span>
              <p>Planned Spending</p>
              <strong>
                {formatPrice(plannedSpending)}
              </strong>
              <small>
                {consideringProducts.length} pending item(s)
              </small>
            </div>

            <div className="bm-stat bm-green">
              <span className="bm-stat-icon">☁</span>
              <p>Projected Balance</p>
              <strong>
                {formatPrice(projectedBalance)}
              </strong>
              <small>After all pending purchases</small>
            </div>

            <div className="bm-stat bm-green">
              <span className="bm-stat-icon">✧</span>
              <p>Potential Savings</p>
              <strong>
                {formatPrice(potentialSavings)}
              </strong>
              <small>
                {monthlySkipped.length} skipped item(s)
                this month
              </small>
            </div>

            <div className="bm-stat bm-pink">
              <span className="bm-stat-icon">◷</span>
              <p>Budget Utilization</p>
              <strong>
                {monthlyBudget > 0
                  ? `${budgetPercentage.toFixed(1)}%`
                  : 'N/A'}
              </strong>
              <small>Based on actual purchases</small>
            </div>

          </div>

          {/* PERSONALIZED BUDGET WARNING */}
          <div
            className={`bm-notice ${
              isOverBudget
                ? 'bm-notice-danger'
                : isNearLimit || projectedBalance < 0
                  ? 'bm-notice-warning'
                  : 'bm-notice-positive'
            }`}
          >
            <strong>
              {isOverBudget
                ? '♡ Your budget needs attention'
                : isNearLimit
                  ? '♡ You are approaching your limit'
                  : projectedBalance < 0
                    ? '♡ Reconsider your wishlist'
                    : '♡ A little financial insight'}
            </strong>

            <p>
              {isOverBudget
                ? `You have exceeded your monthly budget by ${formatPrice(Math.abs(remainingBudget))}. Consider postponing nonessential purchases.`
                : isNearLimit
                  ? `You have already used ${budgetPercentage.toFixed(1)}% of your monthly budget. Be mindful of your next purchases.`
                  : projectedBalance < 0
                    ? `Buying all your pending wishlist items would exceed your remaining budget by ${formatPrice(Math.abs(projectedBalance))}. Consider prioritizing essential products.`
                    : monthlyBudget === 0
                      ? 'You have set a zero spending budget. Consider postponing paid purchases.'
                      : 'Your recorded spending is within your monthly budget. Continue making thoughtful purchasing decisions.'}
            </p>
          </div>

          {/* AFFORDABILITY CALCULATOR */}
          <div className="bm-calculator">

            <p className="bm-eyebrow">
              BEFORE YOU CHECK OUT
            </p>

            <h3>Can I afford it?</h3>

            <p>
              Select a pending wishlist product to
              compare its price with your remaining
              monthly budget.
            </p>

            {consideringProducts.length === 0 ? (
              <div className="bm-empty">
                You have no pending wishlist products.
                Add a product to get started.
              </div>
            ) : (
              <>

                <label htmlFor="budget-product">
                  Select a product
                </label>

                <select
                  id="budget-product"
                  value={
                    selectedProduct
                      ? selectedProductId
                      : ''
                  }
                  onChange={event =>
                    setSelectedProductId(
                      event.target.value
                    )
                  }
                >
                  <option value="">
                    Choose a wishlist product
                  </option>

                  {consideringProducts.map(product => (
                    <option
                      key={product.product_id}
                      value={product.product_id}
                    >
                      {product.product_name} —{' '}
                      {formatPrice(product.price)}
                    </option>
                  ))}
                </select>

                {selectedProduct && (
                  <div
                    className={`bm-calculator-result ${
                      fitsBudget
                        ? 'bm-affordable'
                        : 'bm-unaffordable'
                    }`}
                  >
                    <h4>
                      {fitsBudget
                        ? '✓ Within your remaining budget'
                        : '♡ Time to reconsider'}
                    </h4>

                    <p>
                      {fitsBudget
                        ? 'This product fits your remaining shopping budget. Consider its necessity before purchasing.'
                        : `This purchase would leave you ${formatPrice(Math.abs(balanceAfterPurchase))} over your monthly budget.`}
                    </p>

                    <div className="bm-result-row">
                      <span>Monthly budget</span>
                      <strong>
                        {formatPrice(monthlyBudget)}
                      </strong>
                    </div>

                    <div className="bm-result-row">
                      <span>Actual spending</span>
                      <strong>
                        {formatPrice(actualSpending)}
                      </strong>
                    </div>

                    <div className="bm-result-row">
                      <span>Remaining budget</span>
                      <strong>
                        {formatPrice(remainingBudget)}
                      </strong>
                    </div>

                    <div className="bm-result-row">
                      <span>Product price</span>
                      <strong>
                        {formatPrice(productPrice)}
                      </strong>
                    </div>

                    <div className="bm-result-row bm-final-balance">
                      <span>Balance after purchase</span>
                      <strong>
                        {formatPrice(balanceAfterPurchase)}
                      </strong>
                    </div>

                    <Link to="/assessment">
  Take Purchase Assessment →
</Link>

                  </div>
                )}

              </>
            )}

          </div>

          <p className="bm-disclaimer">
            Budget calculations are based on purchases
            recorded in BUY OR BYE. Potential savings
            represent avoided spending, not actual
            deposited savings.
          </p>

        </>
      ) : !error && (
        <div className="bm-empty">
          <span>♡</span>
          <h3>Start your mindful spending journey</h3>
          <p>Set your first monthly shopping budget.</p>
        </div>
      )}

    </section>
  )
}

export default BudgetManagement
