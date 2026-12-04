
import PurchaseAssessment from '../components/PurchaseAssessment'

function Assessment({
  products = [],
  token,
  onAssessmentComplete
}) {
  const consideringProducts = products.filter(
    product =>
      (product.purchase_status || 'considering') ===
      'considering'
  )

  return (
    <div className="assessment-page">

      <section className="page-hero assessment-hero">

        <div>

          <p className="eyebrow">
            PAUSE BEFORE YOU PURCHASE
          </p>

          <h1>
            Purchase Assessment <em>✧</em>
          </h1>

          <p className="page-description">
            Is it something you need, something you want,
            or just a little impulse? Take a moment to
            reflect before making your decision.
          </p>

        </div>

        <div
          className="page-hero-decoration"
          aria-hidden="true"
        >
          ✧
        </div>

      </section>

      {/* RECOMMENDATION GUIDE */}

      <section className="assessment-guide">

        <div className="section-heading">

          <div>

            <p className="eyebrow">
              UNDERSTANDING YOUR RESULTS
            </p>

            <h2>Three little possibilities</h2>

          </div>

        </div>

        <div className="recommendation-guide-grid">

          <article className="recommendation-guide-card guide-buy">

            <span className="guide-icon">♡</span>

            <h3>BUY IT</h3>

            <p>
              Your answers suggest that this purchase
              may be useful and aligned with your needs
              and financial situation.
            </p>

          </article>

          <article className="recommendation-guide-card guide-think">

            <span className="guide-icon">✿</span>

            <h3>THINK TWICE</h3>

            <p>
              Give yourself more time to consider
              your reasons, alternatives, and budget
              before making a decision.
            </p>

          </article>

          <article className="recommendation-guide-card guide-bye">

            <span className="guide-icon">☁</span>

            <h3>BYE FOR NOW</h3>

            <p>
              This purchase may not be necessary
              right now. Consider saving your money
              for something more meaningful.
            </p>

          </article>

        </div>

      </section>

      {/* PURCHASE QUESTIONNAIRE */}

      <PurchaseAssessment
        products={consideringProducts}
        token={token}
        onAssessmentComplete={onAssessmentComplete}
      />

      {/* MINDFUL REMINDER */}

      <section className="dashboard-reminder">

        <span className="reminder-icon">✿</span>

        <div>

          <p className="eyebrow">
            A LITTLE REMINDER
          </p>

          <h3>
            A thoughtful choice is always worth the pause.
          </h3>

          <p>
            Your assessment is a guide, not a rule.
            The final decision is always yours. ♡
          </p>

        </div>

      </section>

    </div>
  )
}

export default Assessment
