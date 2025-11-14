import React from 'react'
import { Shield, MapPin, Navigation } from 'lucide-react'

const Header = () => {
  return (
    <header className="app-header">
      <div className="header-content">
        <div className="logo">
          <Shield className="logo-icon" size={28} />
          <h1>SafeRoute</h1>
        </div>
        <nav className="nav-menu">
          <button className="nav-btn">
            <MapPin size={18} />
            <span>Profile</span>
          </button>
          <button className="nav-btn">
            <Navigation size={18} />
            <span>Settings</span>
          </button>
        </nav>
      </div>
    </header>
  )
}

export default Header