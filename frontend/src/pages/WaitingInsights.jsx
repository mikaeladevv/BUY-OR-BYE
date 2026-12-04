
import { Link } from 'react-router-dom'
import WaitingPeriod from '../components/WaitingPeriod'

function WaitingInsights({
  products = [],
  token,
  onProductsUpdate
}) {
  return (
    <div className="waiting-insights-page">

      {/* PAGE HEADER */}

      <section className="page-hero waiting-insights-hero">

        <div>

          <p className="eyebrow">
            EVERY PAUSE HAS A PURPOSE
          </p>

          <h1>
            Waiting Insights <em>✿</em>
          </h1>

          <p className="page-description">
            Discover how taking your time influences
            your purchase decisions. Celebrate the
            little moments when you choose intention
            over impulse.
          </p>

          <Link
            to="/waiting"
            className="primary-button dashboard-link"
          >
            Start a waiting period →
          </Link>

        </div>

        <div
          className="page-hero-decoration"
          aria-hidden="true"
        >
          ✿
        </div>

      </section>

      {/* WAITING PERIOD INSIGHTS */}

      <WaitingPeriod
        products={products}
        token={token}
        view="insights"
        onDecisionUpdate={onProductsUpdate}
      />

      {/* REFLECTION GUIDE */}

      <section className="content-section">

        <div className="section-heading">

          <div>

            <p className="eyebrow">
              GETTING TO KNOW YOURSELF
            </p>

            <h2>What your reflections tell you</h2>

          </div>

        </div>

        <div className="reflection-guide-grid">

          <article className="reflection-guide-card">

            <span className="guide-icon">♡</span>

            <h3>Mindful Purchases</h3>

            <p>
              Products you still decided to purchase
              after giving yourself time to reflect.
            </p>

          </article>

          <article className="reflection-guide-card">

            <span className="guide-icon">✧</span>

            <h3>Potential Savings</h3>

            <p>
              The value of purchases you chose to skip
              after completing your waiting periods.
            </p>

          </article>

          <article className="reflection-guide-card">

            <span className="guide-icon">◷</span>

            <h3>Still Considering</h3>

            <p>
              Products that need a little more thought
              before you make your final decision.
            </p>

          </article>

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
            Progress is found in the little pauses.
          </h3>

          <p>
            Every moment you spend reflecting is an
            opportunity to understand yourself and
            your spending habits a little better. ♡
          </p>

        </div>

      </section>

    </div>
  )
}

export default WaitingInsights
