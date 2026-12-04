
import { useEffect, useState } from 'react'
import './BudgetManagement.css'

const API_URL = 'http://localhost:5000/api/budgets'

function BudgetManagement({ userId = 1, products = [] }) {
  const [budget, setBudget] = useState(null)
  const [budgetInput, setBudgetInput] = useState('')
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [selectedProductId, setSelectedProductId] = useState('')

  useEffect(() => {
    fetchBudget()
  }, [userId])

  async function fetchBudget() {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(`${API_URL}/${userId}`)
      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to retrieve budget.'
        )
      }

      setBudget(data.budget)

      if (data.budget) {
        setBudgetInput(data.budget.monthly_budget)
      } else {
        setBudgetInput('')
      }

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSaveBudget(event) {
    event.preventDefault()

    setError('')
    setSuccess('')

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
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id: userId,
          monthly_budget: amount
        })
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to save budget.'
        )
      }

      setEditing(false)
      setSuccess('Your monthly budget has been saved! ♡')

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

  const monthlyBudget = Number(budget?.monthly_budget || 0)

  const plannedSpending = products.reduce(
    (total, product) => total + Number(product.price),
    0
  )

  const plannedBalance = monthlyBudget - plannedSpending

  const plannedPercentage = monthlyBudget > 0
    ? (plannedSpending / monthlyBudget) * 100
    : 0

  const selectedProduct = products.find(
    product =>
      String(product.product_id) === selectedProductId
  )

  const productPrice = Number(selectedProduct?.price || 0)

  const fitsBudget = productPrice <= monthlyBudget

  const monthName = budget
    ? new Date(
        Number(budget.budget_year),
        Number(budget.budget_month) - 1,
        1
      ).toLocaleDateString('en-PH', {
        month: 'long',
        year: 'numeric'
      })
    : new Date().toLocaleDateString('en-PH', {
        month: 'long',
        year: 'numeric'
      })

  return (
    <section className="budget-management" id="budget">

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
          disabled={loading || saving}
          onClick={() => {
            setEditing(!editing)
            setBudgetInput(budget?.monthly_budget ?? '')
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
            required
          />

          <button
            type="submit"
            className="bm-primary-button"
            disabled={saving}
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

          <div className="bm-main-card">

            <div className="bm-card-top">
              <span>MONTHLY SHOPPING LIMIT</span>
              <span>{monthName}</span>
            </div>

            <h3>{formatPrice(monthlyBudget)}</h3>

            <p>Your allocated shopping budget</p>

            <div className="bm-progress-track">
              <div
                className="bm-progress-fill"
                style={{
                  width: `${Math.min(
                    plannedPercentage,
                    100
                  )}%`
                }}
              />
            </div>

            <div className="bm-progress-info">
              <span>
                {monthlyBudget > 0
                  ? `${Math.round(plannedPercentage)}% planned`
                  : 'Zero budget set'}
              </span>

              <span>
                {formatPrice(plannedSpending)} in wishlist
              </span>
            </div>

          </div>

          <div className="bm-stats">

            <div className="bm-stat bm-beige">
              <span className="bm-stat-icon">♡</span>
              <p>Monthly Budget</p>
              <strong>
                {formatPrice(monthlyBudget)}
              </strong>
            </div>

            <div className="bm-stat bm-pink">
              <span className="bm-stat-icon">✿</span>
              <p>Planned Spending</p>
              <strong>
                {formatPrice(plannedSpending)}
              </strong>
            </div>

            <div className="bm-stat bm-green">
              <span className="bm-stat-icon">☁</span>
              <p>Balance After Wishlist</p>
              <strong>
                {formatPrice(plannedBalance)}
              </strong>
            </div>

          </div>

          <div className="bm-notice">
            <strong>♡ A little reminder</strong>

            <p>
              Planned spending represents your wishlist
              total, not money you have already spent.
              Actual purchase tracking will be added later.
            </p>
          </div>

          <div className="bm-calculator">

            <p className="bm-eyebrow">
              BEFORE YOU CHECK OUT
            </p>

            <h3>Does it fit your budget?</h3>

            <p>
              Select a wishlist product to compare its
              price with your monthly shopping limit.
            </p>

            {products.length === 0 ? (
              <div className="bm-empty">
                Add a product to your wishlist first.
              </div>
            ) : (
              <>

                <label htmlFor="budget-product">
                  Select a product
                </label>

                <select
                  id="budget-product"
                  value={selectedProductId}
                  onChange={event =>
                    setSelectedProductId(event.target.value)
                  }
                >
                  <option value="">
                    Choose a wishlist product
                  </option>

                  {products.map(product => (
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
                        ? '✓ Within your monthly limit'
                        : '♡ Time to reconsider'}
                    </h4>

                    <p>
                      {fitsBudget
                        ? 'This product costs no more than your monthly budget.'
                        : 'This product exceeds your monthly shopping budget.'}
                    </p>

                    <div className="bm-result-row">
                      <span>Product price</span>
                      <strong>
                        {formatPrice(productPrice)}
                      </strong>
                    </div>

                    <div className="bm-result-row">
                      <span>Monthly budget</span>
                      <strong>
                        {formatPrice(monthlyBudget)}
                      </strong>
                    </div>

                    <div className="bm-result-row">
                      <span>Balance after this item alone</span>
                      <strong>
                        {formatPrice(
                          monthlyBudget - productPrice
                        )}
                      </strong>
                    </div>

                    <a href="#assessment">
                      Take Purchase Assessment →
                    </a>

                  </div>
                )}

              </>
            )}

          </div>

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
