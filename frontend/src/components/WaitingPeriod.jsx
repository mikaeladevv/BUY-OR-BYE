
import { useEffect, useState } from 'react'
import './WaitingPeriod.css'

import { API_BASE_URL } from '../config/api'

const API_URL = `${API_BASE_URL}/api/waiting`

function WaitingPeriod({
  token,
  products = [],
  onDecisionUpdate
}) {
  const [periods, setPeriods] = useState([])
  const [productId, setProductId] = useState('')
  const [duration, setDuration] = useState('24')
  const [now, setNow] = useState(Date.now())
  const [reflectingId, setReflectingId] = useState(null)
  const [outcome, setOutcome] = useState('considering')
  const [reflection, setReflection] = useState('')
  const [purchasePrice, setPurchasePrice] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // ==========================================
  // LOAD WAITING PERIODS AND START COUNTDOWN
  // ==========================================

  useEffect(() => {
    const controller = new AbortController()

    fetchPeriods(controller.signal)

    const timer = setInterval(() => {
      setNow(Date.now())
    }, 1000)

    return () => {
      controller.abort()
      clearInterval(timer)
    }
  }, [token])

  // ==========================================
  // RETRIEVE AUTHENTICATED USER'S RECORDS
  // ==========================================

  async function fetchPeriods(signal) {
    try {
      setLoading(true)
      setError('')

      if (!token) {
        throw new Error(
          'Please log in to view your waiting periods.'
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
          data.message || 'Unable to retrieve waiting periods.'
        )
      }

      const receivedAt = Date.now()

      if (!signal?.aborted) {
        setPeriods(
          (data.waiting_periods || []).map(period => ({
            ...period,
            deadline:
              receivedAt +
              Number(period.remaining_seconds) * 1000
          }))
        )

        setNow(receivedAt)
      }

    } catch (err) {
      if (
        err.name !== 'AbortError' &&
        !signal?.aborted
      ) {
        setPeriods([])
        setError(err.message)
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false)
      }
    }
  }

  // ==========================================
  // AUTHENTICATED API REQUESTS
  // ==========================================

  async function sendRequest(url, method, body) {
    if (!token) {
      throw new Error(
        'Please log in to continue.'
      )
    }

    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(body)
    })

    const data = await response.json()

    if (response.status === 401) {
      throw new Error(
        'Your session is invalid or expired. Please log in again.'
      )
    }

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || 'Something went wrong.'
      )
    }

    return data
  }

  // ==========================================
  // START WAITING PERIOD
  // ==========================================

  async function startWaiting(event) {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!token) {
      setError('Please log in to continue.')
      return
    }

    if (
      !eligibleProducts.some(
        product =>
          String(product.product_id) === productId
      )
    ) {
      setError('Please select a valid pending product.')
      return
    }

    if (![24, 72, 168].includes(Number(duration))) {
      setError('Please select a valid waiting duration.')
      return
    }

    setSaving(true)

    try {
      await sendRequest(API_URL, 'POST', {
        product_id: Number(productId),
        duration_hours: Number(duration)
      })

      setProductId('')
      setSuccess(
        'Your waiting period has started! ♡'
      )

      await fetchPeriods()

    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  // ==========================================
  // OPEN REFLECTION FORM
  // ==========================================

  function openReflection(period) {
    setReflectingId(period.waiting_id)
    setOutcome('considering')
    setReflection('')
    setPurchasePrice(period.original_price)
    setError('')
    setSuccess('')
  }

  // ==========================================
  // COMPLETE WAITING PERIOD
  // ==========================================

  async function completeWaiting(event, period) {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!token) {
      setError('Please log in to continue.')
      return
    }

    if (remainingSeconds(period) > 0) {
      setError(
        'Your waiting period is not finished yet.'
      )
      return
    }

    if (
      !['purchased', 'skipped', 'considering']
        .includes(outcome)
    ) {
      setError('Please select a valid decision.')
      return
    }

    if (outcome === 'purchased') {
      const amount = Number(purchasePrice)

      if (
        purchasePrice == null ||
        String(purchasePrice).trim() === '' ||
        !Number.isFinite(amount) ||
        amount < 0 ||
        amount > 99999999.99
      ) {
        setError(
          'Please enter a valid purchase price.'
        )
        return
      }
    }

    setSaving(true)

    try {
      await sendRequest(
        `${API_URL}/${period.waiting_id}/complete`,
        'PATCH',
        {
          outcome,
          reflection: reflection.trim(),
          purchased_price:
            outcome === 'purchased'
              ? Number(purchasePrice)
              : null
        }
      )

      setReflectingId(null)
      setSuccess(
        'Your reflection has been saved! ♡'
      )

      await fetchPeriods()
      await onDecisionUpdate?.()

    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  // ==========================================
  // CANCEL WAITING PERIOD
  // ==========================================

  async function cancelWaiting(period) {
    if (!token) {
      setError('Please log in to continue.')
      return
    }

    if (!window.confirm('Cancel this waiting period?')) {
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      await sendRequest(
        `${API_URL}/${period.waiting_id}/cancel`,
        'PATCH',
        {}
      )

      setReflectingId(null)
      setSuccess('Waiting period cancelled.')

      await fetchPeriods()

    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  // ==========================================
  // FORMATTING HELPERS
  // ==========================================

  function formatPrice(amount) {
    return `₱${Number(amount).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`
  }

  function remainingSeconds(period) {
    return Math.max(
      0,
      Math.ceil((period.deadline - now) / 1000)
    )
  }

  function formatCountdown(seconds) {
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    const pad = value =>
      String(value).padStart(2, '0')

    return `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(secs)}s`
  }

  // ==========================================
  // WAITING PERIOD STATISTICS
  // ==========================================

  const activePeriods = periods.filter(
    period => period.status === 'active'
  )

  const completedPeriods = periods.filter(
    period => period.status === 'completed'
  )

  const skippedPeriods = completedPeriods.filter(
    period => period.outcome === 'skipped'
  )

  const purchasedPeriods = completedPeriods.filter(
    period => period.outcome === 'purchased'
  )

  const consideringPeriods = completedPeriods.filter(
    period => period.outcome === 'considering'
  )

  // Count unique skipped products for potential savings
  const uniqueSkipped = [
    ...new Map(
      [...skippedPeriods]
        .reverse()
        .filter(period => {
          const currentProduct = products.find(
            product =>
              Number(product.product_id) ===
              Number(period.product_id)
          )

          return (
            currentProduct?.purchase_status ??
            period.purchase_status
          ) === 'skipped'
        })
        .map(period => [period.product_id, period])
    ).values()
  ]

  const potentialSavings = uniqueSkipped.reduce(
    (total, period) =>
      total + Number(period.original_price || 0),
    0
  )

  const avoidanceRate = completedPeriods.length
    ? Math.round(
        skippedPeriods.length /
        completedPeriods.length * 100
      )
    : 0

  const eligibleProducts = products.filter(
    product =>
      (product.purchase_status || 'considering') ===
      'considering' &&
      !activePeriods.some(
        period =>
          Number(period.product_id) ===
          Number(product.product_id)
      )
  )

  return (
    <section className="waiting-section" id="waiting">

      <p className="wp-eyebrow">
        GOOD THINGS CAN WAIT
      </p>

      <h2>My Waiting Period</h2>

      <p className="wp-subtitle">
        Give yourself time to decide what truly matters.
      </p>

      {error && (
        <div className="wp-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="wp-success" role="status">
          {success}
        </div>
      )}

      {/* START WAITING PERIOD */}

      <form
        className="wp-form"
        onSubmit={startWaiting}
      >
        <h3>Start a cooling-off period</h3>

        <label htmlFor="waiting-product">
          Choose a product
        </label>

        <select
          id="waiting-product"
          value={productId}
          onChange={e => setProductId(e.target.value)}
          disabled={saving || loading || !token}
          required
        >
          <option value="">
            Select a pending product
          </option>

          {eligibleProducts.map(product => (
            <option
              key={product.product_id}
              value={product.product_id}
            >
              {product.product_name} —{' '}
              {formatPrice(product.price)}
            </option>
          ))}
        </select>

        <label htmlFor="waiting-duration">
          How long would you like to wait?
        </label>

        <select
          id="waiting-duration"
          value={duration}
          onChange={e => setDuration(e.target.value)}
          disabled={saving || loading || !token}
        >
          <option value="24">
            24 hours — A little pause
          </option>

          <option value="72">
            3 days — Think twice
          </option>

          <option value="168">
            7 days — Take your time
          </option>
        </select>

        <button
          type="submit"
          className="wp-button"
          disabled={
            saving ||
            loading ||
            !token ||
            !productId ||
            !eligibleProducts.length
          }
        >
          {saving
            ? 'Please wait...'
            : 'Start Waiting Period ♡'}
        </button>
      </form>

      {/* ACTIVE WAITING PERIODS */}

      <h3 className="wp-section-title">
        Your active waiting periods
      </h3>

      {loading ? (
        <p>Loading waiting periods...</p>
      ) : activePeriods.length === 0 ? (
        <div className="wp-empty">
          {error
            ? 'Unable to display waiting periods.'
            : 'No active waiting periods yet.'}
        </div>
      ) : (
        <div className="wp-grid">

          {activePeriods.map(period => {
            const seconds = remainingSeconds(period)
            const finished = seconds === 0

            const currentProduct = products.find(
              product =>
                Number(product.product_id) ===
                Number(period.product_id)
            )

            const currentStatus =
              currentProduct?.purchase_status ??
              period.purchase_status

            const decisionChanged =
              currentStatus !== 'considering'

            const progress = Math.min(
              100,
              Math.max(
                0,
                100 - seconds /
                (period.duration_hours * 3600) * 100
              )
            )

            return (
              <article
                className="wp-card"
                key={period.waiting_id}
              >
                <span className="wp-tag">
                  {finished
                    ? 'Ready to reflect'
                    : 'Cooling-off period'}
                </span>

                <h3>{period.product_name}</h3>

                <p>
                  {formatPrice(period.original_price)}
                </p>

                <div className="wp-countdown">
                  {finished
                    ? 'Time to reflect! ♡'
                    : formatCountdown(seconds)}
                </div>

                <div className="wp-progress">
                  <div
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <small>
                  {Math.round(progress)}% completed
                </small>

                {decisionChanged ? (
                  <p>
                    Your purchase decision has changed.
                    Cancel this waiting period to close it.
                  </p>
                ) : finished ? (
                  <button
                    type="button"
                    className="wp-button"
                    disabled={saving || !token}
                    onClick={() => openReflection(period)}
                  >
                    Reflect on My Decision
                  </button>
                ) : (
                  <p>
                    Take your time. You don't have to
                    buy everything you like.
                  </p>
                )}

                <button
                  type="button"
                  className="wp-secondary"
                  disabled={saving || !token}
                  onClick={() => cancelWaiting(period)}
                >
                  Cancel Waiting Period
                </button>

                {reflectingId === period.waiting_id &&
                  !decisionChanged &&
                  finished && (
                  <form
                    className="wp-reflection"
                    onSubmit={e =>
                      completeWaiting(e, period)
                    }
                  >
                    <h3>Do you still want it?</h3>

                    <label>My final decision</label>

                    <select
                      value={outcome}
                      disabled={saving}
                      onChange={e =>
                        setOutcome(e.target.value)
                      }
                    >
                      <option value="considering">
                        I need more time
                      </option>

                      <option value="purchased">
                        I have purchased it
                      </option>

                      <option value="skipped">
                        I no longer want it
                      </option>
                    </select>

                    {outcome === 'purchased' && (
                      <>
                        <label>
                          Actual purchase price (₱)
                        </label>

                        <input
                          type="number"
                          min="0"
                          max="99999999.99"
                          step="0.01"
                          value={purchasePrice}
                          disabled={saving}
                          onChange={e =>
                            setPurchasePrice(e.target.value)
                          }
                          required
                        />
                      </>
                    )}

                    <label>
                      What changed after waiting?
                    </label>

                    <textarea
                      rows="3"
                      value={reflection}
                      disabled={saving}
                      onChange={e =>
                        setReflection(e.target.value)
                      }
                      placeholder="Share a little reflection..."
                      maxLength={2000}
                    />

                    <button
                      type="submit"
                      className="wp-button"
                      disabled={saving || !token}
                    >
                      {saving
                        ? 'Saving...'
                        : 'Save Reflection ♡'}
                    </button>

                    <button
                      type="button"
                      className="wp-secondary"
                      disabled={saving}
                      onClick={() =>
                        setReflectingId(null)
                      }
                    >
                      Close
                    </button>

                  </form>
                )}

              </article>
            )
          })}

        </div>
      )}

      {/* WAITING PERIOD INSIGHTS */}

      <div
        className="wp-insights"
        id="waiting-insights"
      >

        <p className="wp-eyebrow">
          YOUR MINDFUL SHOPPING JOURNEY
        </p>

        <h2>Waiting Period Insights</h2>

        {loading ? (
          <p>Preparing your waiting insights...</p>
        ) : error && periods.length === 0 ? (
          <div className="wp-empty">
            Unable to display waiting insights.
          </div>
        ) : (
          <>

            <div className="wp-stats">

              <div className="wp-stat">
                <p>Completed Reflections</p>
                <strong>
                  {completedPeriods.length}
                </strong>
              </div>

              <div className="wp-stat">
                <p>Skipped Outcomes</p>
                <strong>
                  {skippedPeriods.length}
                </strong>
              </div>

              <div className="wp-stat wp-green">
                <p>Potential Savings</p>
                <strong>
                  {formatPrice(potentialSavings)}
                </strong>
              </div>

              <div className="wp-stat wp-green">
                <p>Purchase Avoidance Rate</p>
                <strong>
                  {completedPeriods.length
                    ? `${avoidanceRate}%`
                    : 'N/A'}
                </strong>
              </div>

            </div>

            <h3>Your decisions after waiting</h3>

            {[
              {
                label: 'Skipped',
                count: skippedPeriods.length,
                color: '#b98290'
              },
              {
                label: 'Purchased',
                count: purchasedPeriods.length,
                color: '#a5b69b'
              },
              {
                label: 'Still Considering',
                count: consideringPeriods.length,
                color: '#cfb49b'
              }
            ].map(item => (
              <div
                className="wp-chart-row"
                key={item.label}
              >
                <div className="wp-chart-label">
                  <span>{item.label}</span>
                  <strong>{item.count}</strong>
                </div>

                <div className="wp-progress">
                  <div
                    style={{
                      width: `${
                        completedPeriods.length
                          ? item.count /
                            completedPeriods.length * 100
                          : 0
                      }%`,
                      background: item.color
                    }}
                  />
                </div>
              </div>
            ))}

            <div className="wp-personal-insight">
              <strong>♡ Your personal insight</strong>

              <p>
                {completedPeriods.length === 0
                  ? 'Complete your first waiting period to discover your shopping behavior.'
                  : `You chose to skip the purchase in ${avoidanceRate}% of your completed waiting period reflections. Reviewing your decisions may help you understand your shopping habits.`}
              </p>
            </div>

            <small>
              Insights describe recorded decisions.
              Potential savings are not actual deposited
              savings or proof that waiting caused the outcome.
            </small>

            {/* REFLECTION HISTORY */}

            <h3 className="wp-section-title">
              Your reflection history
            </h3>

            {completedPeriods.length === 0 ? (
              <div className="wp-empty">
                No completed reflections yet.
              </div>
            ) : completedPeriods.map(period => (
              <div
                className="wp-history"
                key={period.waiting_id}
              >
                <div>
                  <strong>{period.product_name}</strong>

                  <p>
                    {period.duration_hours / 24} day(s)
                    of waiting
                  </p>

                  <p>
                    {period.reflection ||
                      'No written reflection.'}
                  </p>
                </div>

                <span className="wp-tag">
                  {period.outcome}
                </span>
              </div>
            ))}

          </>
        )}

      </div>

    </section>
  )
}

export default WaitingPeriod
