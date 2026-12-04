
import { Link } from 'react-router-dom'
import BehaviorInsights from '../components/BehaviorInsights'

function PersonalizedInsights({
  products = [],
  token,
  refreshKey = 0
}) {
  return (
    <div className="personalized-insights-page">

      <section className="page-hero">

        <div>
          <p className="eyebrow">
            A LITTLE WISER EVERY DAY
          </p>

          <h1>Personalized Insights <em>✿</em></h1>

          <p className="page-description">
            Discover personalized suggestions based
            on your purchase assessments, spending
            decisions, and shopping motivations.
          </p>

          <Link
            to="/assessment"
            className="primary-button dashboard-link"
          >
            Assess another purchase →
          </Link>
        </div>

        <div className="page-hero-decoration">
          ✿
        </div>

      </section>

      <BehaviorInsights
        products={products}
        token={token}
        refreshKey={refreshKey}
        view="insights"
      />

      <section className="dashboard-reminder">

        <span className="reminder-icon">♡</span>

        <div>
          <p className="eyebrow">
            A LITTLE REMINDER
          </p>

          <h3>
            Small choices can make a big difference.
          </h3>

          <p>
            Celebrate your progress, one thoughtful
            purchase decision at a time. ♡
          </p>
        </div>

      </section>

    </div>
  )
}

export default PersonalizedInsights
