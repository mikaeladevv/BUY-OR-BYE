import { Link } from 'react-router-dom'
import { useState } from 'react'
import './PurchaseAssessment.css'

import { API_BASE_URL } from '../config/api'

const API_URL = `${API_BASE_URL}/api/assessments`

const questions = [
  {
    name: 'necessity',
    question: 'How important is this product to you?',
    options: [
      { value: 'essential', label: 'Essential', description: 'I genuinely need this item.' },
      { value: 'useful', label: 'Useful', description: 'It would make my life easier.' },
      { value: 'nonessential', label: 'Nonessential', description: 'I simply want to have it.' }
    ]
  },
  {
    name: 'existing_alternatives',
    question: 'Do you already own something similar?',
    options: [
      { value: 'yes', label: 'Yes', description: 'I already have an alternative.' },
      { value: 'no', label: 'No', description: 'I do not have an alternative.' }
    ]
  },
  {
    name: 'expected_usage',
    question: 'How often will you use this product?',
    options: [
      { value: 'daily', label: 'Daily', description: 'Almost every day.' },
      { value: 'weekly', label: 'Weekly', description: 'Every week.' },
      { value: 'monthly', label: 'Monthly', description: 'Occasionally.' },
      { value: 'rarely', label: 'Rarely', description: 'Only once in a while.' }
    ]
  },
  {
    name: 'motivation',
    question: 'What motivates you to buy this product?',
    options: [
      { value: 'need', label: 'Need', description: 'I genuinely need it.' },
      { value: 'planned', label: 'Planned purchase', description: 'I have planned to buy it.' },
      { value: 'sale', label: 'Sale or discount', description: 'It is currently on sale.' },
      { value: 'trend', label: 'Trend', description: 'It is popular right now.' },
      { value: 'emotional', label: 'Emotional', description: 'Shopping makes me feel better.' }
    ]
  },
  {
    name: 'budget_fit',
    question: 'Does this purchase fit your budget?',
    options: [
      { value: 'yes', label: 'Yes', description: 'I can afford it within my budget.' },
      { value: 'no', label: 'No', description: 'It would exceed my budget.' }
    ]
  }
]

const recommendations = {
  'BUY IT': {
    icon: '♡',
    className: 'buy-result',
    message: 'Your answers suggest that this could be a worthwhile purchase. Remember to prioritize your financial goals.'
  },
  'THINK TWICE': {
    icon: '✿',
    className: 'think-result',
    message: 'Give yourself more time to reflect. Consider whether this purchase is truly necessary.'
  },
  'BYE FOR NOW': {
    icon: '☁',
    className: 'bye-result',
    message: 'Consider skipping this purchase for now and saving your money for something more meaningful.'
  }
}

function PurchaseAssessment({
  products = [],
  token,
  onAssessmentComplete
}) {
  const [productId, setProductId] = useState('')
  const [started, setStarted] = useState(false)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const currentQuestion = questions[step]

  const selectedProduct = products.find(
    product => String(product.product_id) === productId
  )

  const progress = ((step + 1) / questions.length) * 100

  function handleAnswer(value) {
    setAnswers(previous => ({
      ...previous,
      [currentQuestion.name]: value
    }))
    setError('')
  }

  function startAssessment() {
    if (!token) {
      setError('Please log in to start an assessment.')
      return
    }

    if (!selectedProduct) {
      setError('Please select a product first.')
      return
    }

    setError('')
    setStarted(true)
  }

  function nextQuestion() {
    if (!answers[currentQuestion.name]) {
      setError('Please select an answer.')
      return
    }

    setError('')

    if (step < questions.length - 1) {
      setStep(previous => previous + 1)
    }
  }

  function previousQuestion() {
    setError('')

    if (step > 0) {
      setStep(previous => previous - 1)
    } else {
      setStarted(false)
    }
  }

  async function submitAssessment() {
    if (submitting) return

    // Check authentication token
    if (!token) {
      setError('Please log in to submit your assessment.')
      return
    }

    if (!selectedProduct) {
      setError('Please select a valid product.')
      return
    }

    if (questions.some(question => !answers[question.name])) {
      setError('Please complete all assessment questions.')
      return
    }

    try {
      setSubmitting(true)
      setError('')

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          product_id: Number(productId),
          ...answers
        })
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
          data.message || 'Unable to submit assessment.'
        )
      }

      setResult(data)

      // Automatically refresh assessment history
      // and behavior insights
      onAssessmentComplete?.()

    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  function resetAssessment() {
    setProductId('')
    setStarted(false)
    setStep(0)
    setAnswers({})
    setResult(null)
    setError('')
  }

  return (
    <section className="purchase-assessment" id="assessment">

      <div className="pa-heading">
        <p className="pa-eyebrow">BEFORE YOU BUY</p>
        <h2>Is it a want or a need?</h2>
        <p>
          A little reflection before your next purchase.
          Make mindful decisions, one item at a time.
        </p>
      </div>

      {error && (
        <div className="pa-error" role="alert">
          {error}
        </div>
      )}

      {!started && !result && (
        <div className="pa-start">

          <h3>What are you thinking of buying?</h3>

          {products.length === 0 ? (
            <div className="pa-empty">
              <span>♡</span>
              <p>Your wishlist is empty.</p>
              <p>Add a product before starting an assessment.</p>
             <Link to="/wishlist">Go to wishlist</Link>
            </div>
          ) : (
            <>
              <label htmlFor="assessment-product">
                Select a product from your wishlist
              </label>

              <select
                id="assessment-product"
                value={productId}
                onChange={event => {
                  setProductId(event.target.value)
                  setAnswers({})
                  setStep(0)
                  setError('')
                }}
              >
                <option value="">Choose a product</option>

                {products.map(product => (
                  <option
                    key={product.product_id}
                    value={product.product_id}
                  >
                    {product.product_name} — ₱
                    {Number(product.price).toLocaleString('en-PH', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="pa-primary-button"
                onClick={startAssessment}
                disabled={!productId}
              >
                Start Assessment ♡
              </button>
            </>
          )}

        </div>
      )}

      {started && !result && (
        <div className="pa-questionnaire">

          <div className="pa-product">
            <span className="pa-product-icon">♡</span>

            <div>
              <h3>{selectedProduct?.product_name}</h3>
              <p>
                ₱{Number(selectedProduct?.price || 0).toLocaleString('en-PH', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </p>
            </div>
          </div>

          <div className="pa-progress-info">
            <span>QUESTION {step + 1} OF {questions.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>

          <div className="pa-progress-track">
            <div
              className="pa-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          <h3 className="pa-question">
            {currentQuestion.question}
          </h3>

          <div className="pa-options">
            {currentQuestion.options.map(option => (
              <button
                type="button"
                key={option.value}
                disabled={submitting}
                aria-pressed={
                  answers[currentQuestion.name] === option.value
                }
                className={`pa-option ${
                  answers[currentQuestion.name] === option.value
                    ? 'selected'
                    : ''
                }`}
                onClick={() => handleAnswer(option.value)}
              >
                <span className="pa-radio">
                  {answers[currentQuestion.name] === option.value
                    ? '●'
                    : '○'}
                </span>

                <span className="pa-option-text">
                  <strong>{option.label}</strong>
                  <small>{option.description}</small>
                </span>
              </button>
            ))}
          </div>

          <div className="pa-navigation">

            <button
              type="button"
              className="pa-secondary-button"
              onClick={previousQuestion}
              disabled={submitting}
            >
              ← Back
            </button>

            {step === questions.length - 1 ? (
              <button
                type="button"
                className="pa-primary-button"
                onClick={submitAssessment}
                disabled={
                  submitting || !answers[currentQuestion.name]
                }
              >
                {submitting ? 'Submitting...' : 'See My Result ♡'}
              </button>
            ) : (
              <button
                type="button"
                className="pa-primary-button"
                onClick={nextQuestion}
                disabled={!answers[currentQuestion.name]}
              >
                Continue →
              </button>
            )}

          </div>

        </div>
      )}

      {result && (
        <div
          className={`pa-result ${
            recommendations[result.recommendation]?.className || ''
          }`}
        >
          <div className="pa-result-icon">
            {recommendations[result.recommendation]?.icon}
          </div>

          <p className="pa-eyebrow">
            YOUR PERSONALIZED RECOMMENDATION
          </p>

          <h2>{result.recommendation}</h2>

          <h3>{selectedProduct?.product_name}</h3>

          <p className="pa-result-message">
            {recommendations[result.recommendation]?.message}
          </p>

          <div className="pa-score">
            <strong>{result.total_score} / 12</strong>
            <span>Assessment Score</span>
          </div>

          <p className="pa-saved">
            ✓ Your assessment has been saved successfully.
          </p>

          <button
            type="button"
            className="pa-primary-button"
            onClick={resetAssessment}
          >
            Assess Another Product
          </button>
        </div>
      )}

    </section>
  )
}

export default PurchaseAssessment
