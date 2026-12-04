
import { useState } from 'react'
import PurchaseDecision from '../components/PurchaseDecision'

import { API_BASE_URL } from '../config/api'

const API_URL = `${API_BASE_URL}/api/products`

const initialForm = {
  product_name: '',
  category: '',
  price: '',
  product_url: '',
  description: ''
}

function Wishlist({
  products = [],
  token,
  loading = false,
  onProductsUpdate,
  onLogout
}) {
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [formData, setFormData] = useState(initialForm)

  // ==========================================
  // PRODUCT STATISTICS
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

  const plannedSpending = consideringProducts.reduce(
    (total, product) =>
      total + Number(product.price || 0),
    0
  )

  // ==========================================
  // FIXED SEARCH AND FILTER
  // ==========================================

  const searchText = search.trim().toLowerCase()

  const filteredProducts = products.filter(product => {
    const productName = String(
      product.product_name || ''
    ).trim().toLowerCase()

    const status =
      product.purchase_status || 'considering'

    // Match only the beginning of the product name

    const matchesSearch =
      searchText === '' ||
      productName.startsWith(searchText)

    const matchesFilter =
      filter === 'all' || status === filter

    return matchesSearch && matchesFilter
  })

  function handleSearchChange(event) {
    setSearch(event.target.value)
    setFilter('all')
  }

  function handleClearSearch() {
    setSearch('')
    setFilter('all')
  }

  // ==========================================
  // HELPER FUNCTIONS
  // ==========================================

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

  function handleInputChange(event) {
    const { name, value } = event.target

    setFormData(previous => ({
      ...previous,
      [name]: value
    }))
  }

  // ==========================================
  // ADD PRODUCT
  // ==========================================

  async function handleSubmit(event) {
    event.preventDefault()

    if (saving) return

    setError('')
    setSuccess('')

    if (!token) {
      setError('Please log in to add a product.')
      return
    }

    if (!formData.product_name.trim()) {
      setError('Please enter a product name.')
      return
    }

    const price = Number(formData.price)

    if (
      !formData.price.trim() ||
      !Number.isFinite(price) ||
      price < 0.01 ||
      price > 99999999.99
    ) {
      setError('Please enter a valid product price.')
      return
    }

    if (
      formData.product_url.trim() &&
      !safeProductUrl(formData.product_url.trim())
    ) {
      setError('Please enter a valid HTTP or HTTPS link.')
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
          product_name: formData.product_name.trim(),
          category: formData.category,
          price,
          product_url: formData.product_url.trim(),
          description: formData.description.trim()
        })
      })

      if (response.status === 401) {
        setError('Your session has expired.')
        onLogout?.()
        return
      }

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Failed to save product.'
        )
      }

      setFormData(initialForm)
      setShowForm(false)
      setFilter('all')
      setSearch('')

      setSuccess(
        'Your product has been added to your wishlist! ♡'
      )

      try {
        await onProductsUpdate?.()
      } catch {
        setError(
          'Product saved, but the list could not refresh. Please reload the page.'
        )
      }

    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const filters = [
    {
      label: 'All Products',
      value: 'all',
      count: products.length
    },
    {
      label: 'Considering',
      value: 'considering',
      count: consideringProducts.length
    },
    {
      label: 'Purchased',
      value: 'purchased',
      count: purchasedProducts.length
    },
    {
      label: 'Skipped',
      value: 'skipped',
      count: skippedProducts.length
    }
  ]

  return (
    <div className="wishlist-page">

      {/* PAGE HEADER */}

      <section className="page-hero wishlist-hero">

        <div>

          <p className="eyebrow">
            THINGS ON YOUR MIND
          </p>

          <h1>My Wishlist <em>♡</em></h1>

          <p className="page-description">
            A little collection of things you want.
            Give yourself time to decide what truly
            deserves a place in your life.
          </p>

          <button
            type="button"
            className="primary-button"
            disabled={saving}
            onClick={() => {
              setShowForm(previous => !previous)
              setError('')
              setSuccess('')
            }}
          >
            {showForm
              ? 'Close form'
              : '+ Add to Wishlist'}
          </button>

        </div>

        <div
          className="page-hero-decoration"
          aria-hidden="true"
        >
          ♡
        </div>

      </section>

      {/* SAVED PRODUCTS */}

      <section className="content-section" id="wishlist">

        <div className="section-heading">

          <div>

            <p className="eyebrow">
              YOUR LITTLE COLLECTION
            </p>

            <h2>Saved products</h2>

          </div>

          <span className="subtle-note">
            Choose with intention ♡
          </span>

        </div>

        {success && (
          <p className="success-message" role="status">
            {success}
          </p>
        )}

        {error && (
          <p className="error-message" role="alert">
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
                disabled={saving}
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

        {/* LIVE PRODUCT NAME SEARCH */}

        <div className="wishlist-toolbar">

          <div className="wishlist-search">

            <span aria-hidden="true">⌕</span>

            <input
              type="search"
              name="wishlist-search"
              aria-label="Search by product name"
              placeholder="Search by product name..."
              value={search}
              onChange={handleSearchChange}
              autoComplete="off"
            />

            {search && (

              <button
                type="button"
                className="text-button"
                aria-label="Clear search"
                onClick={handleClearSearch}
              >
                Clear
              </button>

            )}

          </div>

          <div className="wishlist-filters">

            {filters.map(item => (

              <button
                type="button"
                key={item.value}
                aria-pressed={filter === item.value}
                className={`wishlist-filter ${
                  filter === item.value ? 'active' : ''
                }`}
                onClick={() => setFilter(item.value)}
              >

                {item.label}

                <span>{item.count}</span>

              </button>

            ))}

          </div>

        </div>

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
              time to decide if they're really worth it.
            </p>

            <button
              type="button"
              className="primary-button"
              onClick={() => setShowForm(true)}
            >
              Add your first product ♡
            </button>

          </div>

        ) : filteredProducts.length === 0 ? (

          <div className="empty-state">

            <span className="empty-heart">✧</span>

            <h3>No matching products</h3>

            <p>
              {searchText
                ? `No product names match "${search.trim()}".`
                : 'No products match the selected filter.'}
            </p>

            <button
              type="button"
              className="text-button"
              onClick={handleClearSearch}
            >
              Show all products
            </button>

          </div>

        ) : (

          <>

            <p
              className="wishlist-result-count"
              aria-live="polite"
            >

              Showing {filteredProducts.length} of{' '}
              {products.length} products

            </p>

            <div className="wishlist-grid">

              {filteredProducts.map(product => (

                <article
                  className="product-card"
                  key={product.product_id}
                >

                  <div className="product-card-header">

                    <span className="product-category">
                      {product.category || 'Uncategorized'}
                    </span>

                    <span
                      className="product-heart"
                      aria-hidden="true"
                    >
                      ♡
                    </span>

                  </div>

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
                        href={safeProductUrl(
                          product.product_url
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View product ↗
                      </a>

                    )}

                  </div>

                  <PurchaseDecision
                    product={product}
                    token={token}
                    onDecisionUpdate={() =>
                      onProductsUpdate?.()
                    }
                  />

                </article>

              ))}

            </div>

          </>

        )}

      </section>

      {/* WISHLIST STATISTICS */}

      <section
        className="wishlist-overview"
        style={{ marginTop: '28px' }}
      >

        <div className="stats-grid">

          <div className="stat-card pink-card">

            <span className="stat-icon">♡</span>

            <p>TOTAL PRODUCTS</p>

            <h3>
              {loading ? '—' : products.length}
            </h3>

            <span>Everything you've saved</span>

          </div>

          <div className="stat-card cream-card">

            <span className="stat-icon">◷</span>

            <p>CONSIDERING</p>

            <h3>
              {loading
                ? '—'
                : consideringProducts.length}
            </h3>

            <span>Still thinking about these</span>

          </div>

          <div className="stat-card brown-card">

            <span className="stat-icon">₱</span>

            <p>PLANNED SPENDING</p>

            <h3>
              {loading
                ? '—'
                : formatPrice(plannedSpending)}
            </h3>

            <span>Your potential purchases</span>

          </div>

          <div className="stat-card green-card">

            <span className="stat-icon">✧</span>

            <p>SKIPPED PRODUCTS</p>

            <h3>
              {loading
                ? '—'
                : skippedProducts.length}
            </h3>

            <span>Thoughtful decisions made</span>

          </div>

        </div>

      </section>

      {/* MINDFUL REMINDER */}

      <section className="dashboard-reminder">

        <span className="reminder-icon">✿</span>

        <div>

          <p className="eyebrow">
            A LITTLE REMINDER
          </p>

          <h3>
            You can love something without owning it.
          </h3>

          <p>
            Saving something to your wishlist doesn't
            mean you have to buy it. Take your time. ♡
          </p>

        </div>

      </section>

    </div>
  )
}

export default Wishlist
