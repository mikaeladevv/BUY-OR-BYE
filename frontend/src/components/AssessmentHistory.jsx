
import { useEffect, useState } from 'react'
import './AssessmentHistory.css'

import { API_BASE_URL } from '../config/api'

const API_URL = `${API_BASE_URL}/api/assessments/history`

function AssessmentHistory({ token, refreshKey = 0 }) {
  const [assessments, setAssessments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('ALL')

  useEffect(() => {
    const controller = new AbortController()

    async function fetchHistory() {
      try {
        setLoading(true)
        setError('')

        // Check authentication token
        if (!token) {
          setAssessments([])
          throw new Error(
            'Please log in to view your assessment history.'
          )
        }

        const response = await fetch(API_URL, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          },
          signal: controller.signal
        })

        const data = await response.json()

        // Handle invalid or expired sessions
        if (response.status === 401) {
          throw new Error(
            'Your session is invalid or expired. Please log in again.'
          )
        }

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || 'Unable to retrieve assessment history.'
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

    fetchHistory()

    return () => controller.abort()
  }, [token, refreshKey])

  const buyCount = assessments.filter(
    item => item.recommendation === 'BUY IT'
  ).length

  const thinkCount = assessments.filter(
    item => item.recommendation === 'THINK TWICE'
  ).length

  const byeCount = assessments.filter(
    item => item.recommendation === 'BYE FOR NOW'
  ).length

  const filteredAssessments = assessments.filter(
    item => filter === 'ALL' || item.recommendation === filter
  )

  function formatPrice(amount) {
    return `₱${Number(amount).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`
  }

  function getRecommendationClass(recommendation) {
    switch (recommendation) {
      case 'BUY IT':
        return 'ah-buy'
      case 'THINK TWICE':
        return 'ah-think'
      case 'BYE FOR NOW':
        return 'ah-bye'
      default:
        return ''
    }
  }

  return (
    <section className="assessment-history" id="history">

      <div className="ah-heading">
        <p className="ah-eyebrow">
          YOUR MINDFUL SHOPPING JOURNEY
        </p>

        <h2>Assessment History</h2>

        <p>
          Reflect on your past decisions and discover
          your shopping habits.
        </p>
      </div>

      {loading ? (
        <p className="ah-status">Loading your history...</p>
      ) : error ? (
        <p className="ah-error" role="alert">{error}</p>
      ) : (
        <>
          <div className="ah-stats">

            <div className="ah-stat ah-total">
              <span>♡</span>
              <strong>{assessments.length}</strong>
              <p>Total Assessments</p>
            </div>

            <div className="ah-stat ah-buy">
              <span>✓</span>
              <strong>{buyCount}</strong>
              <p>Buy It</p>
            </div>

            <div className="ah-stat ah-think">
              <span>✿</span>
              <strong>{thinkCount}</strong>
              <p>Think Twice</p>
            </div>

            <div className="ah-stat ah-bye">
              <span>☁</span>
              <strong>{byeCount}</strong>
              <p>Bye For Now</p>
            </div>

          </div>

          <div className="ah-filters">
            {['ALL', 'BUY IT', 'THINK TWICE', 'BYE FOR NOW'].map(
              option => (
                <button
                  type="button"
                  key={option}
                  className={`ah-filter ${
                    filter === option ? 'active' : ''
                  }`}
                  onClick={() => setFilter(option)}
                  aria-pressed={filter === option}
                >
                  {option === 'ALL' ? 'All Assessments' : option}
                </button>
              )
            )}
          </div>

          {filteredAssessments.length === 0 ? (
            <div className="ah-empty">
              <span>♡</span>

              <h3>
                {assessments.length === 0
                  ? 'Your journey starts here'
                  : 'No matching assessments'}
              </h3>

              <p>
                {assessments.length === 0
                  ? 'Complete your first purchase assessment to see your history.'
                  : 'Try selecting another recommendation filter.'}
              </p>

              {assessments.length === 0 && (
                <a href="#assessment">
                  Start an assessment →
                </a>
              )}
            </div>
          ) : (
            <div className="ah-list">

              {filteredAssessments.map(item => (
                <article
                  className="ah-card"
                  key={item.assessment_id}
                >
                  <div className="ah-product-icon">
                    ♡
                  </div>

                  <div className="ah-product-info">
                    <h3>{item.product_name}</h3>

                    <p>
                      {item.category || 'Uncategorized'}
                      {' · '}
                      {formatPrice(item.price)}
                    </p>
                  </div>

                  <div className="ah-result">
                    <span
                      className={`ah-badge ${
                        getRecommendationClass(item.recommendation)
                      }`}
                    >
                      {item.recommendation}
                    </span>

                    <p>Score: {item.total_score}/12</p>
                  </div>
                </article>
              ))}

            </div>
          )}
        </>
      )}

    </section>
  )
}

export default AssessmentHistory
