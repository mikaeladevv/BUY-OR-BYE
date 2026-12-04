
function Dashboard({
  user,
  products = [],
  loading = false
}) {
  const firstName =
    user?.full_name?.trim().split(/\s+/)[0] ||
    'Shopper'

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

  function isCurrentMonth(dateValue) {
    if (!dateValue) return false

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) return false

    return (
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    )
  }

  const monthlyPurchases = purchasedProducts.filter(
    product => isCurrentMonth(product.decision_date)
  )

  const plannedSpending = consideringProducts.reduce(
    (total, product) =>
      total + Number(product.price || 0),
    0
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

  return (
    <div className="dashboard-page">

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

      {/* RECENT WISHLIST ITEMS — DISPLAY ONLY */}

      <section className="content-section dashboard-recent">

        <div className="section-heading">

          <div>

            <p className="eyebrow">
              STILL ON YOUR MIND
            </p>

            <h2>Recent wishlist items</h2>

          </div>

        </div>

        {loading ? (

          <div className="empty-state">
            <p>Loading your wishlist...</p>
          </div>

        ) : consideringProducts.length === 0 ? (

          <div className="empty-state">

            <span className="empty-heart">♡</span>

            <h3>A little room for your wishes</h3>

            <p>
              Your wishlist is currently empty.
            </p>

          </div>

        ) : (

          <div className="dashboard-recent-list">

            {consideringProducts
              .slice(0, 3)
              .map(product => (

                <div
                  className="dashboard-recent-item"
                  key={product.product_id}
                >

                  <div className="recent-product-icon">
                    ♡
                  </div>

                  <div className="recent-product-details">

                    <h3>{product.product_name}</h3>

                    <p>
                      {product.category || 'Uncategorized'}
                    </p>

                  </div>

                  <strong>
                    {formatPrice(product.price)}
                  </strong>

                </div>

              ))}

          </div>

        )}

      </section>

      {/* MINDFUL REMINDER */}

      <section className="dashboard-reminder">

        <span className="reminder-icon">✿</span>

        <div>

          <p className="eyebrow">
            A LITTLE REMINDER
          </p>

          <h3>
            Not everything you want is something you need.
          </h3>

          <p>
            Every thoughtful decision is a little gift
            to your future self. ♡
          </p>

        </div>

      </section>

    </div>
  )
}

export default Dashboard
