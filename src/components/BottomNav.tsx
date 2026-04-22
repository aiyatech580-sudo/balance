import { NavLink } from 'react-router-dom'

// Bottom navigation with main sections.
export default function BottomNav() {
  const tabs = [
    { to: '/home', icon: '🏠', label: 'Home' },
    { to: '/goals', icon: '🎯', label: 'Goals' },
    { to: '/balance', icon: '⚖️', label: 'Balance' },
    { to: '/chat', icon: '💬', label: 'AI Coach' },
  ]

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `bottom-nav__item ${isActive ? 'bottom-nav__item--active' : ''}`
          }
        >
          <span className="bottom-nav__icon" aria-hidden="true">
            {tab.icon}
          </span>
          <span className="bottom-nav__label">{tab.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
