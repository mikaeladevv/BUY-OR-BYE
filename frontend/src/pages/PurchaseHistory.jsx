
import { Link } from 'react-router-dom'
import BehaviorInsights from '../components/BehaviorInsights'

function PurchaseHistory({
  products = [],
  token,
  refreshKey = 0
}) {
  return (
    <div className="purchase-history-page">

      <section className="page-hero">

        <div>
          <p className="eyebrow">
            YOUR CHOICES, YOUR JOURNEY
          </p>

          <h1>Purchase History <em>✓</em></h1>

          <p className="page-description">
            Keep track of the things you bought,
            the purchases you skipped, and the
            decisions you're still considering.
          </p>

          <Link
            to="/wishlist"
            className="primary-button dashboard-link"
          >
            Manage my wishlist →
          </Link>
        </div>

        <div className="page-hero-decoration">
          ✓
        </div>

      </section>

      <BehaviorInsights
        products={products}
        token={token}
        refreshKey={refreshKey}
        view="history"
      />

    </div>
  )
}

export default PurchaseHistory
