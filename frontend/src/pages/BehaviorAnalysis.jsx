
import BehaviorInsights from '../components/BehaviorInsights'

function BehaviorAnalysis({
  products = [],
  token,
  refreshKey = 0
}) {
  return (
    <div className="behavior-analysis-page">

      <section className="page-hero">

        <div>
          <p className="eyebrow">
            UNDERSTANDING YOUR SHOPPING HABITS
          </p>

          <h1>Behavior Analysis <em>✧</em></h1>

          <p className="page-description">
            Explore your shopping motivations,
            spending patterns, and impulse-related
            purchase decisions.
          </p>
        </div>

        <div className="page-hero-decoration">
          ▥
        </div>

      </section>

      <BehaviorInsights
        products={products}
        token={token}
        refreshKey={refreshKey}
        view="analysis"
      />

      <section className="dashboard-reminder">

        <span className="reminder-icon">✿</span>

        <div>
          <p className="eyebrow">
            A LITTLE REMINDER
          </p>

          <h3>
            Awareness is the beginning of change.
          </h3>

          <p>
            Understanding your habits can help you
            make more intentional choices. ♡
          </p>
        </div>

      </section>

    </div>
  )
}

export default BehaviorAnalysis
