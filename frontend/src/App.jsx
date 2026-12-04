
import './App.css'

function App() {
  return (
    <div className="app-container">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-name">buy or bye<span>®</span></span>
          <p>THOUGHTFUL SPENDING</p>
        </div>

        <div className="sidebar-section">
          <p className="menu-label">MENU</p>

          <a href="#dashboard" className="nav-link active">
            <span>⌂</span> Dashboard
          </a>

          <a href="#wishlist" className="nav-link">
            <span>♡</span> My Wishlist
          </a>

          <a href="#assessment" className="nav-link">
            <span>✧</span> Purchase Assessment
          </a>

          <a href="#history" className="nav-link">
            <span>◷</span> Purchase History
          </a>
        </div>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="profile-avatar">M</div>
            <div>
              <strong>My Account</strong>
              <p>Personal space</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content" id="dashboard">

        <header className="topbar">
          <p>MY PERSONAL SPACE</p>
          <div className="topbar-right">
            <span className="today-label">A little wiser every day ♡</span>
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <p className="eyebrow">YOUR MONEY, YOUR CHOICES</p>
            <h1>Spend with intention,<br />
              <em>not impulse.</em>
            </h1>
            <p className="welcome-description">
              A little space to pause, reflect, and make
              thoughtful decisions before you buy.
            </p>
            <button className="primary-button"
              onClick={() => document.getElementById('assessment')?.scrollIntoView({ behavior: 'smooth' })}>
              Start a purchase assessment <span>→</span>
            </button>
          </div>

          <div className="welcome-decoration">
            <span className="decoration-heart">♡</span>
            <p>LESS IMPULSE.<br />MORE INTENTION.</p>
            <span className="decoration-star">✳</span>
          </div>
        </section>

        {/* OVERVIEW */}
        <section className="overview-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">YOUR FINANCIAL SNAPSHOT</p>
              <h2>A little overview</h2>
            </div>
            <span className="subtle-note">Your journey starts here ♡</span>
          </div>

          <div className="stats-grid">
            <div className="stat-card pink-card">
              <span className="stat-icon">♡</span>
              <p>WISHLIST ITEMS</p>
              <h3>0</h3>
              <span>Things you're considering</span>
            </div>

            <div className="stat-card cream-card">
              <span className="stat-icon">₱</span>
              <p>PLANNED SPENDING</p>
              <h3>₱0.00</h3>
              <span>Your potential purchases</span>
            </div>

            <div className="stat-card brown-card">
              <span className="stat-icon">✧</span>
              <p>MONEY SAVED</p>
              <h3>₱0.00</h3>
              <span>From thoughtful decisions</span>
            </div>
          </div>
        </section>

        {/* WISHLIST */}
        <section className="content-section" id="wishlist">
          <div className="section-heading">
            <div>
              <p className="eyebrow">THINGS ON YOUR MIND</p>
              <h2>Your wishlist</h2>
            </div>
            <button className="text-button"
              onClick={() => document.getElementById('assessment')?.scrollIntoView({ behavior: 'smooth' })}>
              View all →
            </button>
          </div>

          <div className="empty-state">
            <span className="empty-heart">♡</span>
            <h3>Your wishlist is waiting</h3>
            <p>Save the things you want and give yourself<br />
              time to decide if they're really worth it.</p>
          </div>
        </section>

        {/* ASSESSMENT */}
        <section className="content-section assessment-section" id="assessment">
          <div>
            <p className="eyebrow">BEFORE YOU BUY</p>
            <h2>Is it a want or a need?</h2>
            <p>Take a moment to think about your next purchase.</p>
          </div>
          <span className="assessment-decoration">✿</span>
        </section>

        <footer className="footer">
          Made with intention ♡ BUY OR BYE
        </footer>

      </main>
    </div>
  )
}

export default App
