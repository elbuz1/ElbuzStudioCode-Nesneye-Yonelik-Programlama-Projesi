import React from 'react';
import { NavLink } from 'react-router-dom';
import { FiCode, FiBook, FiGrid } from 'react-icons/fi';

export default function Navbar() {
  return (
    <nav className="navbar">
      <NavLink to="/" className="navbar-brand">
        <div className="navbar-logo">TD</div>
        <span className="navbar-title">TurkDil</span>
        <span className="navbar-version">v1.0</span>
      </NavLink>

      <div className="navbar-nav">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          <FiCode size={15} />
          Editör
        </NavLink>
        <NavLink
          to="/kurallar"
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          <FiBook size={15} />
          Dil Kuralları
        </NavLink>
        <NavLink
          to="/ornekler"
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          <FiGrid size={15} />
          Örnekler
        </NavLink>
      </div>
    </nav>
  );
}
