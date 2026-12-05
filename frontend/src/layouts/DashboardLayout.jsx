
import { useEffect, useRef, useSyncExternalStore } from 'react'
import {
  NavLink,
  Outlet,
  useLocation
} from 'react-router-dom'

// ==========================================
// SIDEBAR NAVIGATION
// ==========================================

const menuGroups = [
  {
    label: 'OVERVIEW',
    items: [
      {
        name: 'Dashboard',
        path: '/dashboard',
        icon: '⌂'
      }
    ]
  },
  {
    label: 'MINDFUL SHOPPING',
    items: [
      {
        name: 'My Wishlist',
        path: '/wishlist',
        icon: '♡'
      },
      {
        name: 'Budget Management',
        path: '/budget',
        icon: '₱'
      },
      {
        name: 'Purchase Assessment',
        path: '/assessment',
        icon: '✧'
      },
      {
        name: 'Waiting Period',
        path: '/waiting',
        icon: '◷'
      }
    ]
  },
  {
    label: 'MY HISTORY',
    items: [
      {
        name: 'Assessment History',
        path: '/assessment-history',
        icon: '◷'
      },
      {
        name: 'Purchase History',
        path: '/purchase-history',
        icon: '✓'
      }
    ]
  },
  {
    label: 'MY INSIGHTS',
    items: [
      {
        name: 'Waiting Insights',
        path: '/waiting-insights',
        icon: '✿'
      },
      {
        name: 'Behavior Analysis',
        path: '/behavior-analysis',
        icon: '▥'
      },
      {
        name: 'Personalized Insights',
        path: '/personalized-insights',
        icon: '✧'
      }
    ]
  }
]

// ==========================================
// SHARED DASHBOARD LAYOUT
// ==========================================

const compactLayout = window.matchMedia('(max-width: 1024px)')

function subscribeLayout(listener) {
  compactLayout.addEventListener('change', listener)
  return () => compactLayout.removeEventListener('change', listener)
}

function DashboardLayout({
  user,
  onLogout
}) {
  const location = useLocation()
  const compact = useSyncExternalStore(subscribeLayout, () => compactLayout.matches)
  const drawer = useRef(null)

  useEffect(() => {
    drawer.current?.close()
  }, [location.key])

  const firstName =
    user?.full_name?.trim().split(/\s+/)[0] ||
    'Shopper'

  const currentPage = menuGroups
    .flatMap(group => group.items)
    .find(item => item.path === location.pathname)

  // Scroll to the top whenever the page changes
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant'
    })
  }, [location.pathname])

  // Update the browser tab title
  useEffect(() => {
    document.title = currentPage
      ? `${currentPage.name} | BUY OR BYE`
      : 'BUY OR BYE'
  }, [currentPage])

  const navigation = (
    <>
        {/* NAVIGATION MENU */}

        <nav
          id="dashboard-navigation"
          className="sidebar-navigation"
          aria-label="Main navigation"
        >

          {menuGroups.map(group => (

            <div
              className="sidebar-section"
              key={group.label}
            >

              <p className="menu-label">
                {group.label}
              </p>

              {group.items.map(item => (

                <NavLink
                  key={item.path}
                  onClick={() => drawer.current?.close()}
                  to={item.path}
                  end
                  className={({ isActive }) =>
                    `nav-link ${
                      isActive ? 'active' : ''
                    }`
                  }
                >

                  <span
                    className="nav-icon"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>

                  <span className="nav-text">
                    {item.name}
                  </span>

                </NavLink>

              ))}

            </div>

          ))}

        </nav>

        {/* USER PROFILE */}

        <div id="dashboard-account" className="sidebar-bottom">

          <div className="profile">

            <div className="profile-avatar">
              {firstName.charAt(0).toUpperCase()}
            </div>

            <div className="profile-details">

              <strong>
                {user?.full_name || 'Shopper'}
              </strong>

              <p>{user?.email || ''}</p>

            </div>

          </div>

          <button
            type="button"
            className="logout-button"
            onClick={onLogout}
          >

            <span aria-hidden="true">↪</span>

            Log Out

          </button>

        </div>

    </>
  )

  return (
    <div className="app-container">

      {/* SIDEBAR */}

      <aside className="sidebar">

        {/* BRAND */}

        <div className="brand">

          <NavLink
            to="/dashboard"
            className="brand-home-link"
          >
            <span className="brand-name">
              buy or bye<span>®</span>
            </span>
          </NavLink>

          <p>THOUGHTFUL SPENDING</p>

          {compact && (
            <button
              className="menu-trigger"
              aria-label="Open navigation menu"
              aria-haspopup="dialog"
              aria-controls="mobile-sidebar"
              onClick={() => drawer.current.showModal()}
            >
              <span className="menu-bars" aria-hidden="true" />
            </button>
          )}

        </div>

        {compact ? (
          <dialog
            ref={drawer}
            id="mobile-sidebar"
            aria-label="Navigation menu"
            className="navigation-drawer"
            onClick={event => {
              if (event.target === event.currentTarget) {
                const bounds = event.currentTarget.getBoundingClientRect()
                if (event.clientX < bounds.left) drawer.current.close()
              }
            }}
          >
            <button className="drawer-close" onClick={() => drawer.current.close()}>
              Close menu
            </button>
            {navigation}
          </dialog>
        ) : navigation}

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* SHARED TOPBAR */}

        <header className="topbar">

          <div className="topbar-breadcrumb">

            <p>MY PERSONAL SPACE</p>

            <span className="breadcrumb-page">
              {currentPage?.name || 'Dashboard'}
            </span>

          </div>

          <div className="topbar-right">

            <span className="today-label">
              A little wiser every day ♡
            </span>

          </div>

        </header>

        {/* INDIVIDUAL PAGE CONTENT */}

        <div className="page-content">

          <Outlet />

        </div>

        {/* SHARED FOOTER */}

        <footer className="footer">
          Made with intention ♡ BUY OR BYE
        </footer>

      </main>

    </div>
  )
}

export default DashboardLayout
