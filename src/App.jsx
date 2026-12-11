import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import HomePage from './features/home/pages/HomePage';
import ReservedFlightsPage from './features/reservations/pages/ReservedFlightsPage';
import FlightsPage from './features/flights/pages/FlightsPage';
import AdminPanelPage from './features/admin/pages/AdminPanelPage';

function App() {
  return (
    //<AuthProvider>
      <Router>
        <div>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/reserved-flights" element={<ReservedFlightsPage />} />
            <Route path="/flights" element={<FlightsPage />} />
            <Route path="/adminPanel" element={<AdminPanelPage />} />
          </Routes>
        </div>
      </Router>
    //</AuthProvider>
  );
}

export default App;