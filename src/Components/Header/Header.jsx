import React from 'react';
import { Link } from 'react-router-dom';
import { Gamepad2 } from 'lucide-react';
import './header.css'

export default function Header() {
  return (
    <header className="header">
      <div className="container-header">
        <div className="header-content">
          <div className="logo">
            <Gamepad2 />
            <Link to="/" className="logo-link">
              <span>MyGames</span>
            </Link>
          </div>
          <nav className="nav-links">
            {[
              { label: 'Главная', to: '/' },
              { label: 'Игры', to: '/games' },     
              { label: 'О компании', to: '/about' },
              { label: 'Карьера', to: '/careers' },
              { label: 'Контакты', to: '/contacts' }
            ].map(item => (
              <Link 
                key={item.to}
                to={item.to}
                className="nav-link"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <button className="mobile-menu-btn">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
