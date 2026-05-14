import { useState } from 'react';
import './App.css';
import { Dashboard } from './components/Dashboard';
import { CSAView } from './components/CSAView';
import { CertificationView } from './components/CertificationView';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="app">
      <header className="header">
        <h1>🎓 Certification Tracker</h1>
      </header>

      <div className="container">
        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button 
            className={`tab ${activeTab === 'csas' ? 'active' : ''}`}
            onClick={() => setActiveTab('csas')}
          >
            CSAs
          </button>
          <button 
            className={`tab ${activeTab === 'certifications' ? 'active' : ''}`}
            onClick={() => setActiveTab('certifications')}
          >
            Certifications
          </button>
        </div>

        <div className="content">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'csas' && <CSAView />}
          {activeTab === 'certifications' && <CertificationView />}
        </div>
      </div>
    </div>
  );
}

export default App;
