
import WaitingPeriod from '../components/WaitingPeriod'

function Waiting({
  products = [],
  token,
  onProductsUpdate
}) {
  return (
    <div className="waiting-page">

      {/* PAGE HEADER */}

      <section className="page-hero waiting-hero">

        <div>

          <p className="eyebrow">
            GOOD THINGS CAN WAIT
          </p>

          <h1>
            My Waiting Period <em>◷</em>
          </h1>

          <p className="page-description">
            Give yourself a little breathing room before
            making a purchase. Sometimes, time is all
            you need to make a better decision.
          </p>

        </div>

        <div
          className="page-hero-decoration"
          aria-hidden="true"
        >
          ◷
        </div>

      </section>

      {/* WAITING PERIOD GUIDE */}

      <section className="waiting-guide">

        <div className="section-heading">

          <div>

            <p className="eyebrow">
              TAKE YOUR TIME
            </p>

            <h2>Choose your little pause</h2>

          </div>

        </div>

        <div className="waiting-guide-grid">

          <article className="waiting-guide-card">

            <span className="waiting-guide-icon">
              ☀
            </span>

            <p className="eyebrow">
              A LITTLE PAUSE
            </p>

            <h3>24 Hours</h3>

            <p>
              Give yourself a day to think about
              smaller purchases and sudden wants.
            </p>

          </article>

          <article className="waiting-guide-card">

            <span className="waiting-guide-icon">
              ✿
            </span>

            <p className="eyebrow">
              A MOMENT TO REFLECT
            </p>

            <h3>3 Days</h3>

            <p>
              Take a few days to consider your needs,
              alternatives, and available budget.
            </p>

          </article>

          <article className="waiting-guide-card">

            <span className="waiting-guide-icon">
              ☾
            </span>

            <p className="eyebrow">
              A MINDFUL RESET
            </p>

            <h3>7 Days</h3>

            <p>
              Give bigger purchases more thought
              before making a financial commitment.
            </p>

          </article>

        </div>

      </section>

      {/* WAITING PERIOD MANAGEMENT */}

      <WaitingPeriod
        products={products}
        token={token}
        view="waiting"
        onDecisionUpdate={onProductsUpdate}
      />

      {/* MINDFUL REMINDER */}

      <section className="dashboard-reminder">

        <span className="reminder-icon">✿</span>

        <div>

          <p className="eyebrow">
            A LITTLE REMINDER
          </p>

          <h3>
            If it's worth having, it's worth thinking about.
          </h3>

          <p>
            You don't have to make every decision today.
            Give yourself permission to wait. ♡
          </p>

        </div>

      </section>

    </div>
  )
}

export default Waiting
