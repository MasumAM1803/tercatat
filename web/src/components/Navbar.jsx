import { Link, useLocation } from 'react-router-dom'
import { Home, DollarSign, StickyNote, CheckSquare, LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'
import './Navbar.css'

const Navbar = ({ onLogout }) => {
  const location = useLocation()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const navItems = [
    { path: '/', label: 'Dashboard', icon: Home },
    { path: '/finance', label: 'Finance', icon: DollarSign },
    { path: '/notes', label: 'Notes', icon: StickyNote },
    { path: '/tasks', label: 'Tasks', icon: CheckSquare }
  ]

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <h2>Tercatat</h2>
        </div>

        <div className={`navbar-menu ${isMobileMenuOpen ? 'active' : ''}`}>
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`navbar-item ${isActive ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Icon className="navbar-icon" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>

        <div className="navbar-actions">
          <button onClick={onLogout} className="logout-button">
            <LogOut className="logout-icon" />
            <span>Logout</span>
          </button>
        </div>

        <button 
          className="mobile-menu-toggle"
          onClick={toggleMobileMenu}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>
    </nav>
  )
}

export default Navbar
