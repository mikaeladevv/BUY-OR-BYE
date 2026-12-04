
import { Link } from 'react-router-dom'
import AssessmentHistory from '../components/AssessmentHistory'

function AssessmentHistoryPage({
  token,
  refreshKey = 0
}) {
  return (
    <div className="assessment-history-page">

      <section className="page-hero">

        <div>
          <p className="eyebrow">
            EVERY DECISION TELLS A STORY
          </p>

          <h1>Assessment History <em>◷</em></h1>

          <p className="page-description">
            Look back at your previous assessments
            and discover how your purchase decisions
            have changed over time.
          </p>

          <Link
            to="/assessment"
            className="primary-button dashboard-link"
          >
            Take a new assessment →
          </Link>
        </div>

        <div className="page-hero-decoration">
          ◷
        </div>

      </section>

      <AssessmentHistory
        token={token}
        refreshKey={refreshKey}
      />

    </div>
  )
}

export default AssessmentHistoryPage
