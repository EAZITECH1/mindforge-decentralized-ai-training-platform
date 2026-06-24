import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Landing from './pages/Landing';
import Campaigns from './pages/Campaigns';
import Contribute from './pages/Contribute';
import Dashboard from './pages/Dashboard';
import Deploy from './pages/Deploy';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
        <Header />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/campaigns" element={<Campaigns />} />
          <Route path="/campaigns/:id/contribute" element={<Contribute />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/deploy" element={<Deploy />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
