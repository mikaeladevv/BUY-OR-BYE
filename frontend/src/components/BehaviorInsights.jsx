
import { useEffect, useState } from 'react'
import './BehaviorInsights.css'

import { API_BASE_URL } from '../config/api'

const API_URL = `${API_BASE_URL}/api/assessments/history`

function BehaviorInsights({
  token,
  products = [],
  refreshKey = 0
}) {
  const [assessments, setAssessments] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function fetchAssessments() {
      try {
        setLoading(true)
        setError('')

        // Check authentication token
        if (!token) {
          setAssessments([])
          throw new Error(
            'Please log in to view your behavior insights.'
          )
        }

        // Retrieve authenticated user's assessments
        const response = await fetch(API_URL, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          },
          signal: controller.signal
        })

        const data = await response.json()

        if (response.status === 401) {
          throw new Error(
            'Your session is invalid or expired. Please log in again.'
          )
        }

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || 'Unable to retrieve insights.'
          )
        }

        if (!controller.signal.aborted) {
          setAssessments(data.assessments || [])
        }

      } catch (err) {
        if (
          err.name !== 'AbortError' &&
          !controller.signal.aborted
        ) {
          setAssessments([])
          setError(err.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchAssessments()

    return () => controller.abort()

  }, [token, refreshKey])

  function formatPrice(amount) {
    return `₱${Number(amount).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`
  }

  function formatDate(value) {
    if (!value) return 'Not recorded'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
      return 'Not recorded'
    }

    return date.toLocaleDateString('en-PH', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  // ==========================================
  // PURCHASE HISTORY
  // ==========================================

  const purchased = products.filter(
    product => product.purchase_status === 'purchased'
  )

  const skipped = products.filter(
    product => product.purchase_status === 'skipped'
  )

  const considering = products.filter(
    product =>
      (product.purchase_status || 'considering') ===
      'considering'
  )

  const decidedProducts = products
    .filter(product =>
      ['purchased', 'skipped'].includes(
        product.purchase_status
      )
    )
    .sort((a, b) =>
      new Date(b.decision_date || 0) -
      new Date(a.decision_date || 0)
    )

  const filteredHistory = decidedProducts.filter(
    product =>
      filter === 'all' ||
      product.purchase_status === filter
  )

  const totalSpent = purchased.reduce(
    (total, product) =>
      total + Number(product.purchased_price || 0),
    0
  )

  const potentialSavings = skipped.reduce(
    (total, product) =>
      total + Number(product.price || 0),
    0
  )

  const avoidanceRate = decidedProducts.length
    ? Math.round(
        skipped.length / decidedProducts.length * 100
      )
    : 0

  // ==========================================
  // BUYING BEHAVIOR ANALYSIS
  // ==========================================

  const totalAssessments = assessments.length

  const motivationTypes = [
    {
      value: 'need',
      label: 'Necessity',
      color: '#a5b69b'
    },
    {
      value: 'planned',
      label: 'Planned Purchase',
      color: '#c5b19c'
    },
    {
      value: 'sale',
      label: 'Sale or Discount',
      color: '#d8b0a0'
    },
    {
      value: 'trend',
      label: 'Trends',
      color: '#b98290'
    },
    {
      value: 'emotional',
      label: 'Emotional Buying',
      color: '#c997aa'
    }
  ]

  const motivations = motivationTypes.map(item => ({
    ...item,
    count: assessments.filter(
      assessment => assessment.motivation === item.value
    ).length
  }))

  const impulseIndicators = assessments.filter(
    assessment =>
      ['sale', 'trend', 'emotional'].includes(
        assessment.motivation
      )
  )

  const impulseRate = totalAssessments
    ? Math.round(
        impulseIndicators.length / totalAssessments * 100
      )
    : 0

  const sortedMotivations = [...motivations].sort(
    (a, b) => b.count - a.count
  )

  const topMotivations = sortedMotivations.filter(
    item =>
      item.count > 0 &&
      item.count === sortedMotivations[0].count
  )

  const dominantMotivation = topMotivations.length
    ? topMotivations.map(item => item.label).join(', ')
    : 'Not enough data'

  const budgetConflicts = assessments.filter(
    assessment => assessment.budget_fit === 'no'
  ).length

  const unnecessaryItems = assessments.filter(
    assessment =>
      assessment.necessity === 'nonessential'
  ).length

  const existingAlternatives = assessments.filter(
    assessment =>
      assessment.existing_alternatives === 'yes'
  ).length

  const buyRecommendations = assessments.filter(
    assessment =>
      assessment.recommendation === 'BUY IT'
  ).length

  const thinkRecommendations = assessments.filter(
    assessment =>
      assessment.recommendation === 'THINK TWICE'
  ).length

  const byeRecommendations = assessments.filter(
    assessment =>
      assessment.recommendation === 'BYE FOR NOW'
  ).length

  // ==========================================
  // CATEGORY SPENDING ANALYSIS
  // ==========================================

  const categoryTotals = purchased.reduce(
    (totals, product) => {
      const category = product.category || 'Other'

      totals[category] =
        (totals[category] || 0) +
        Number(product.purchased_price || 0)

      return totals
    },
    Object.create(null)
  )

  const categorySpending = Object.entries(
    categoryTotals
  )
    .map(([category, amount]) => ({
      category,
      amount
    }))
    .sort((a, b) => b.amount - a.amount)

  // ==========================================
  // PERSONALIZED INSIGHTS
  // ==========================================

  const insights = []

  if (totalAssessments === 0) {
    insights.push({
      icon: '♡',
      title: 'Start discovering your habits',
      message:
        'Complete purchase assessments to learn more about your buying motivations.'
    })
  }

  if (totalAssessments > 0) {
    insights.push({
      icon: '✿',
      title: 'Understand your buying motivation',
      message:
        `Your most frequently reported motivation is ${dominantMotivation}. Consider whether each purchase aligns with your priorities.`
    })
  }

  if (impulseIndicators.length > 0) {
    insights.push({
      icon: '◷',
      title: 'Give yourself time',
      message:
        `${impulseRate}% of your assessments involve sales, trends, or emotional motivations. Try using a waiting period before making these purchases.`
    })
  }

  if (budgetConflicts > 0) {
    insights.push({
      icon: '₱',
      title: 'Protect your monthly budget',
      message:
        `${budgetConflicts} assessment(s) indicate that the product did not fit your budget. Check your remaining funds before buying.`
    })
  }

  if (existingAlternatives > 0) {
    insights.push({
      icon: '✧',
      title: 'Make the most of what you own',
      message:
        `You reported existing alternatives in ${existingAlternatives} assessment(s). Consider using what you already have.`
    })
  }

  if (unnecessaryItems > 0) {
    insights.push({
      icon: '☁',
      title: 'Separate wants from needs',
      message:
        `${unnecessaryItems} assessment(s) involve nonessential products. Prioritize purchases that provide meaningful value.`
    })
  }

  if (skipped.length > 0) {
    insights.push({
      icon: '♡',
      title: 'Recognize your mindful decisions',
      message:
        `You currently have ${skipped.length} skipped product(s), representing ${formatPrice(potentialSavings)} in potential avoided spending.`
    })
  }

  if (categorySpending.length > 0) {
    insights.push({
      icon: '✿',
      title: 'Review your spending priorities',
      message:
        `${categorySpending[0].category} has the highest recorded spending at ${formatPrice(categorySpending[0].amount)}. Review whether this category matches your financial priorities.`
    })
  }

  return (
    <section className="behavior-section">

      {/* PURCHASE HISTORY */}

      <div id="purchase-history">

        <p className="bi-eyebrow">
          EVERY DECISION MATTERS
        </p>

        <h2>My Purchase History</h2>

        <p className="bi-subtitle">
          Look back at your shopping decisions.
        </p>

        <div className="bi-stats">

          {[
            {
              label: 'Purchased',
              value: purchased.length
            },
            {
              label: 'Skipped',
              value: skipped.length
            },
            {
              label: 'Still Considering',
              value: considering.length
            },
            {
              label: 'Total Recorded Spending',
              value: formatPrice(totalSpent)
            },
            {
              label: 'Potential Savings',
              value: formatPrice(potentialSavings),
              green: true
            },
            {
              label: 'Purchase Avoidance Rate',
              value: decidedProducts.length
                ? `${avoidanceRate}%`
                : 'N/A',
              green: true
            }
          ].map(item => (
            <div
              key={item.label}
              className={`bi-stat ${
                item.green ? 'bi-green' : ''
              }`}
            >
              <p>{item.label}</p>
              <strong>{item.value}</strong>
            </div>
          ))}

        </div>

        <div className="bi-filters">
          {[
            { value: 'all', label: 'All Decisions' },
            { value: 'purchased', label: 'Purchased' },
            { value: 'skipped', label: 'Skipped' }
          ].map(item => (
            <button
              key={item.value}
              className={
                filter === item.value ? 'bi-active' : ''
              }
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {filteredHistory.length === 0 ? (
          <div className="bi-empty">
            No purchase decisions to display yet.
          </div>
        ) : (
          filteredHistory.map(product => (
            <article
              className="bi-history-card"
              key={product.product_id}
            >
              <div>
                <span className="bi-category">
                  {product.category || 'Other'}
                </span>

                <h3>{product.product_name}</h3>

                <p>
                  {formatDate(product.decision_date)}
                </p>
              </div>

              <div className="bi-history-right">

                <span className={`bi-badge ${
                  product.purchase_status === 'purchased'
                    ? 'bi-purchased'
                    : 'bi-skipped'
                }`}>
                  {product.purchase_status}
                </span>

                <strong>
                  {formatPrice(
                    product.purchase_status === 'purchased'
                      ? product.purchased_price
                      : product.price
                  )}
                </strong>

                <small>
                  {product.purchase_status === 'purchased'
                    ? 'Actual price'
                    : 'Potential spending avoided'}
                </small>

              </div>
            </article>
          ))
        )}

        <small className="bi-note">
          History shows the latest recorded decision
          for each product.
        </small>

      </div>

      {/* BUYING BEHAVIOR ANALYSIS */}

      <div
        className="bi-section"
        id="behavior-analysis"
      >

        <p className="bi-eyebrow">
          KNOW YOUR SHOPPING HABITS
        </p>

        <h2>Buying Behavior Analysis</h2>

        <p className="bi-subtitle">
          Discover patterns behind your purchasing decisions.
        </p>

        {loading ? (
          <p>Analyzing your assessments...</p>
        ) : error ? (
          <div className="bi-error">{error}</div>
        ) : (
          <>

            <div className="bi-highlight">
              <p>IMPULSE-RELATED MOTIVATION RATE</p>

              <h3>
                {totalAssessments
                  ? `${impulseRate}%`
                  : 'N/A'}
              </h3>

              <p>
                {impulseIndicators.length} of{' '}
                {totalAssessments} assessments involve
                sales, trends, or emotional motivations.
              </p>

              <div className="bi-progress">
                <div
                  style={{ width: `${impulseRate}%` }}
                />
              </div>
            </div>

            <div className="bi-stats">

              {[
                {
                  label: 'Total Assessments',
                  value: totalAssessments
                },
                {
                  label: 'Budget Conflicts',
                  value: budgetConflicts
                },
                {
                  label: 'Nonessential Products',
                  value: unnecessaryItems
                },
                {
                  label: 'Existing Alternatives',
                  value: existingAlternatives
                }
              ].map(item => (
                <div
                  className="bi-stat"
                  key={item.label}
                >
                  <p>{item.label}</p>
                  <strong>{item.value}</strong>
                </div>
              ))}

            </div>

            <div className="bi-chart">

              <h3>What motivates you to buy?</h3>

              {motivations.map(item => (
                <div
                  className="bi-chart-row"
                  key={item.value}
                >
                  <div className="bi-chart-label">
                    <span>{item.label}</span>
                    <strong>{item.count}</strong>
                  </div>

                  <div className="bi-progress">
                    <div
                      style={{
                        width: `${
                          totalAssessments
                            ? item.count /
                              totalAssessments * 100
                            : 0
                        }%`,
                        background: item.color
                      }}
                    />
                  </div>
                </div>
              ))}

              <p className="bi-note">
                Most frequent motivation:{' '}
                <strong>{dominantMotivation}</strong>
              </p>

            </div>

            <div className="bi-chart">

              <h3>Recommendation Distribution</h3>

              {[
                {
                  label: 'BUY IT',
                  count: buyRecommendations,
                  color: '#a5b69b'
                },
                {
                  label: 'THINK TWICE',
                  count: thinkRecommendations,
                  color: '#cfb49b'
                },
                {
                  label: 'BYE FOR NOW',
                  count: byeRecommendations,
                  color: '#b98290'
                }
              ].map(item => (
                <div
                  className="bi-chart-row"
                  key={item.label}
                >
                  <div className="bi-chart-label">
                    <span>{item.label}</span>
                    <strong>{item.count}</strong>
                  </div>

                  <div className="bi-progress">
                    <div
                      style={{
                        width: `${
                          totalAssessments
                            ? item.count /
                              totalAssessments * 100
                            : 0
                        }%`,
                        background: item.color
                      }}
                    />
                  </div>
                </div>
              ))}

            </div>

          </>
        )}

        {/* CATEGORY SPENDING */}

        <div className="bi-chart">

          <h3>Spending by Category</h3>

          {categorySpending.length === 0 ? (
            <div className="bi-empty">
              Record a purchase to see your spending patterns.
            </div>
          ) : (
            categorySpending.map(item => (
              <div
                className="bi-chart-row"
                key={item.category}
              >
                <div className="bi-chart-label">
                  <span>{item.category}</span>

                  <strong>
                    {formatPrice(item.amount)}
                  </strong>
                </div>

                <div className="bi-progress">
                  <div
                    style={{
                      width: `${
                        totalSpent > 0
                          ? item.amount / totalSpent * 100
                          : 0
                      }%`
                    }}
                  />
                </div>
              </div>
            ))
          )}

        </div>

        <p className="bi-note">
          These indicators are based on self-reported
          assessment answers. They describe shopping
          patterns and are not a psychological diagnosis.
          Repeated assessments are counted separately.
        </p>

      </div>

      {/* PERSONALIZED INSIGHTS */}

      <div
        className="bi-section"
        id="personalized-insights"
      >

        <p className="bi-eyebrow">
          SMALL STEPS, BETTER DECISIONS
        </p>

        <h2>Personalized Insights</h2>

        <p className="bi-subtitle">
          Thoughtful suggestions based on your activity.
        </p>

        {loading ? (
          <p>Preparing your insights...</p>
        ) : error ? (
          <div className="bi-error">
            Unable to generate complete insights.
          </div>
        ) : (
          <div className="bi-insight-grid">

            {insights.map(item => (
              <article
                className="bi-insight-card"
                key={item.title}
              >
                <span className="bi-insight-icon">
                  {item.icon}
                </span>

                <h3>{item.title}</h3>

                <p>{item.message}</p>
              </article>
            ))}

          </div>
        )}

      </div>

    </section>
  )
}

export default BehaviorInsights
