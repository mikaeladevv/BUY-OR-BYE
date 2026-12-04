
import BudgetManagement from '../components/BudgetManagement'

function Budget({
  products = [],
  token
}) {
  return (
    <div className="budget-page">

      {/* PAGE HEADER */}

      <section className="page-hero budget-hero">

        <div>

          <p className="eyebrow">
            MAKE ROOM FOR WHAT MATTERS
          </p>

          <h1>
            My Budget <em>₱</em>
          </h1>

          <p className="page-description">
            Take care of your finances, understand your
            spending habits, and make room for the things
            that truly matter to you.
          </p>

        </div>

        <div
          className="page-hero-decoration"
          aria-hidden="true"
        >
          ₱
        </div>

      </section>

      {/* BUDGET MANAGEMENT */}

      <BudgetManagement
        products={products}
        token={token}
      />

      {/* MINDFUL REMINDER */}

      <section className="dashboard-reminder">

        <span className="reminder-icon">✿</span>

        <div>

          <p className="eyebrow">
            A LITTLE REMINDER
          </p>

          <h3>
            A budget is a form of self-care.
          </h3>

          <p>
            Managing your money isn't about limiting
            your happiness. It's about making space
            for the life you truly want. ♡
          </p>

        </div>

      </section>

    </div>
  )
}

export default Budget
