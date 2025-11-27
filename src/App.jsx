import React from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import './styles/index.css';

import AdminLayout from './Components/Admin/AdminLayout';
import AdminLogin from './Components/Admin/AdminLogin';
import AdminGames from './Components/Admin/AdminGames';
import AdminVacancies from './Components/Admin/AdminVacancies';
import AdminApplications from './Components/Admin/AdminApplications';
import AdminProposals from './Components/Admin/AdminProposals';
import { AuthProvider } from './Components/Admin/useAuth';

import Header from './Components/Header/Header';
import Footer from './Components/Footer/Footer';
import HomePage from './Components/HomePage/HomePage';
import GamesPage from './Components/GamesPage/GamesPage';
import GamePage from './Components/GamesPage/GamePage';
import AboutPage from './Components/AboutPage/AboutPage';
import CareersPage from './Components/CareersPage/CareersPage';
import ContactsPage from './Components/ContactsPage/ContactsPage';
import AdminSettings from './Components/Admin/AdminSettings';
import AdminAdmins from './Components/Admin/AdminAdmins';

function AppContent() {
  const location = useLocation();
  const showHeaderFooter = !location.pathname.startsWith('/admin');

  return (
    <div className="app">
      {showHeaderFooter && <Header />}
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/games" element={<GamesPage />} />
          <Route path="/game/:id" element={<GamePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminLogin />} />
            <Route path="games" element={<AdminGames />} />
            <Route path="vacancies" element={<AdminVacancies />} />
            <Route path="applications" element={<AdminApplications />} />
            <Route path="proposals" element={<AdminProposals />} />
            <Route path="admins" element={<AdminAdmins />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>

        </Routes>
      </main>
      {showHeaderFooter && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}