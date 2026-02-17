import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Portfolio from './pages/Portfolio';
import LoanDetail from './pages/LoanDetail';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Portfolio />} />
          <Route path="/loans/:id" element={<LoanDetail />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
