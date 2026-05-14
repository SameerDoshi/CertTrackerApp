import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { ProgressBar } from './Common';

export function CSAView() {
  const [csas, setCSAs] = useState([]);
  const [selectedCSA, setSelectedCSA] = useState(null);
  const [csaDetails, setCSADetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCSAs();
  }, []);

  useEffect(() => {
    if (selectedCSA) {
      loadCSADetails(selectedCSA);
    }
  }, [selectedCSA]);

  const loadCSAs = async () => {
    try {
      const data = await api.getAllCSAs();
      setCSAs(data);
      if (data.length > 0 && !selectedCSA) {
        setSelectedCSA(data[0].id);
      }
    } catch (err) {
      console.error('Error loading CSAs:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadCSADetails = async (csaId) => {
    try {
      const data = await api.getCSACompletion(csaId);
      setCSADetails(data);
    } catch (err) {
      console.error('Error loading CSA details:', err);
    }
  };

  if (loading) return <div className="loading">Loading CSAs...</div>;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '2rem' }}>
      <div>
        <h3 style={{ marginBottom: '1rem' }}>CSAs ({csas.length})</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {csas.map(csa => (
            <button
              key={csa.id}
              onClick={() => setSelectedCSA(csa.id)}
              style={{
                padding: '0.75rem',
                background: selectedCSA === csa.id ? '#0078d4' : 'white',
                color: selectedCSA === csa.id ? 'white' : '#323130',
                border: '1px solid #e1dfdd',
                borderRadius: '4px',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <div style={{ fontWeight: '600' }}>{csa.name}</div>
              <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>
                <span className="badge qualifier" style={{ 
                  background: selectedCSA === csa.id ? 'rgba(255,255,255,0.2)' : '#e3f2fd',
                  color: selectedCSA === csa.id ? 'white' : '#1976d2'
                }}>
                  {csa.qualifier}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div>
        {csaDetails ? (
          <div className="card">
            <div style={{ marginBottom: '2rem' }}>
              <h2>{csaDetails.name}</h2>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <span className="badge qualifier">{csaDetails.qualifier}</span>
                <span style={{ color: '#888' }}>
                  {csaDetails.completedCount} of {csaDetails.requiredCount} completed
                </span>
              </div>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <ProgressBar 
                percentage={csaDetails.completion} 
                label="Overall Completion"
              />
            </div>

            <h3>Required Certifications</h3>
            <div className="cert-list">
              {csaDetails.certifications && csaDetails.certifications.map(cert => (
                <div key={cert.id} className="cert-item">
                  <div className="cert-info">
                    <div className="cert-code">{cert.code}</div>
                    <div className="cert-name">{cert.name}</div>
                    {cert.isShared && (
                      <div style={{ fontSize: '0.8rem', color: '#888', marginTop: '0.25rem' }}>
                        📋 Shared certification
                      </div>
                    )}
                  </div>
                  <div className={`cert-status ${cert.completed ? 'completed' : 'pending'}`}>
                    {cert.completed ? '✓ Completed' : 'Pending'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="card">
            <div className="empty-state">Select a CSA to view details</div>
          </div>
        )}
      </div>
    </div>
  );
}
