import React from 'react';
import { Link } from 'react-router-dom';

function Layout({ children }) {
  return (
    <div className="layout">
      <header className="header">
        <div className="header-content">
          <Link to="/" className="logo">
            Loan Management Dashboard
          </Link>
        </div>
      </header>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}

export default Layout;
