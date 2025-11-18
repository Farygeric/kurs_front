import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import './styles/index.css';

import Header from './Components/Header/Header.jsx';
import Footer from './Components/Footer/Footer.jsx';

import HomePage from './Components/HomePage/HomePage.jsx';
import GamesPage from './Components/GamesPage/GamesPage.jsx';
import GamePage from './Components/GamesPage/GamePage.jsx';
import AboutPage from './Components/AboutPage/AboutPage.jsx';
import CareersPage from './Components/CareersPage/CareersPage.jsx';
import ContactsPage from './Components/ContactsPage/ContactsPage.jsx';
import AdminPanel from './Components/Admin/Admin.jsx';

function AppContent() {
  const location = useLocation();

  const showFooterAndHeader = !location.pathname.startsWith('/admin');

  return (
    <div className="app">
      {showFooterAndHeader && <Header />}
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/games" element={<GamesPage />} />
          <Route path="/game/:id" element={<GamePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="/admin/*" element={<AdminPanel />} />
        </Routes>
      </main>
      {showFooterAndHeader && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}