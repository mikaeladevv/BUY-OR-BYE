
import { useState } from 'react'
import './PurchaseDecision.css'

import { API_BASE_URL } from '../config/api'

const API_URL = `${API_BASE_URL}/api/products`

const statusLabels = {
  considering: 'Still Considering',
  purchased: 'Purchased',
  skipped: 'Skipped'
}

function PurchaseDecision({
  product,
  token,
  onDecisionUpdate
}) {
  const currentStatus =
    product.purchase_status || 'considering'

  const [editing, setEditing] = useState(false)
  const [status, setStatus] = useState(currentStatus)
  const [purchasePrice, setPurchasePrice] = useState(
    product.purchased_price ?? product.price
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function formatPrice(amount) {
    return `₱${Number(amount).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`
  }

  function openEditor() {
    setStatus(currentStatus)
    setPurchasePrice(
      product.purchased_price ?? product.price
    )
    setError('')
    setSuccess('')
    setEditing(true)
  }

  async function handleSave(event) {
    event.preventDefault()

    if (saving) return

    setError('')
    setSuccess('')

    // Check authentication token
    if (!token) {
      setError('Please log in to save your decision.')
      return
    }

    const amount = Number(purchasePrice)

    if (
      status === 'purchased' &&
      (
        String(purchasePrice).trim() === '' ||
        !Number.isFinite(amount) ||
        amount < 0 ||
        amount > 99999999.99
      )
    ) {
      setError('Please enter a valid purchase price.')
      return
    }

    try {
      setSaving(true)

      const response = await fetch(
        `${API_URL}/${product.product_id}/decision`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            purchase_status: status,
            purchased_price:
              status === 'purchased'
                ? amount
                : null
          })
        }
      )

      const data = await response.json()

      if (response.status === 401) {
        throw new Error(
          'Your session is invalid or expired. Please log in again.'
        )
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to save decision.'
        )
      }

      setEditing(false)
      setSuccess('Your decision has been saved! ♡')

      await onDecisionUpdate?.()

    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="purchase-decision">

      <div className="pd-heading">
        <span className="pd-label">
          PURCHASE STATUS
        </span>

        <span
          className={`pd-badge pd-${currentStatus}`}
        >
          {currentStatus === 'purchased'
            ? '✓ '
            : currentStatus === 'skipped'
              ? '♡ '
              : '◷ '}

          {statusLabels[currentStatus]}
        </span>
      </div>

      {currentStatus === 'purchased' && (
        <div className="pd-summary">
          <span>Actual amount paid</span>
          <strong>
            {formatPrice(product.purchased_price)}
          </strong>
        </div>
      )}

      {currentStatus === 'skipped' && (
        <div className="pd-summary">
          <span>Potential spending avoided</span>
          <strong>
            {formatPrice(product.price)}
          </strong>
        </div>
      )}

      {error && (
        <div className="pd-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="pd-success" role="status">
          {success}
        </div>
      )}

      {!editing ? (
        <button
          type="button"
          className="pd-edit-button"
          onClick={openEditor}
          disabled={saving}
        >
          Update My Decision ♡
        </button>
      ) : (
        <form
          className="pd-form"
          onSubmit={handleSave}
        >

          <h4>What's your decision?</h4>

          <label
            className={`pd-option ${
              status === 'considering'
                ? 'pd-selected'
                : ''
            }`}
          >
            <input
              type="radio"
              name={`decision-${product.product_id}`}
              value="considering"
              checked={status === 'considering'}
              onChange={() => setStatus('considering')}
              disabled={saving}
            />

            <div>
              <strong>Still Considering</strong>
              <small>
                I need more time to think.
              </small>
            </div>
          </label>

          <label
            className={`pd-option ${
              status === 'purchased'
                ? 'pd-selected'
                : ''
            }`}
          >
            <input
              type="radio"
              name={`decision-${product.product_id}`}
              value="purchased"
              checked={status === 'purchased'}
              onChange={() => setStatus('purchased')}
              disabled={saving}
            />

            <div>
              <strong>Purchased</strong>
              <small>
                I have already bought this item.
              </small>
            </div>
          </label>

          <label
            className={`pd-option ${
              status === 'skipped'
                ? 'pd-selected'
                : ''
            }`}
          >
            <input
              type="radio"
              name={`decision-${product.product_id}`}
              value="skipped"
              checked={status === 'skipped'}
              onChange={() => setStatus('skipped')}
              disabled={saving}
            />

            <div>
              <strong>Skipped</strong>
              <small>
                I decided not to buy this item.
              </small>
            </div>
          </label>

          {status === 'purchased' && (
            <div className="pd-price-field">
              <label
                htmlFor={`price-${product.product_id}`}
              >
                Actual Purchase Price (₱)
              </label>

              <input
                id={`price-${product.product_id}`}
                type="number"
                min="0"
                max="99999999.99"
                step="0.01"
                value={purchasePrice}
                onChange={event =>
                  setPurchasePrice(event.target.value)
                }
                disabled={saving}
                required
              />

              <small>
                Enter the actual amount you paid,
                including any discounts.
              </small>
            </div>
          )}

          <div className="pd-actions">

            <button
              type="button"
              className="pd-cancel-button"
              onClick={() => {
                setEditing(false)
                setError('')
              }}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="pd-save-button"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : 'Save Decision'}
            </button>

          </div>

        </form>
      )}

    </div>
  )
}

export default PurchaseDecision
