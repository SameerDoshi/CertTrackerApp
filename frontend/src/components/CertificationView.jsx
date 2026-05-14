import { useState, useEffect } from 'react';
import { api } from '../services/api';

export function CertificationView() {
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCertifications();
  }, []);

  const loadCertifications = async () => {
    try {
      const data = await api.getCertificationCompletions();
      // Sort by completion percentage (ascending) to show what needs attention
      const sorted = data.sort((a, b) => a.completionPercentage - b.completionPercentage);
      setCertifications(sorted);
    } catch (err) {
      console.error('Error loading certifications:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading certifications...</div>;

  const sharedCerts = certifications.filter(c => c.isShared);
  const specificCerts = certifications.filter(c => !c.isShared);

  return (
    <div>
      <div className="card">
        <h2>Shared Certifications</h2>
        <p style={{ color: '#888', marginBottom: '1.5rem' }}>
          These certifications apply to all CSAs regardless of qualifier
        </p>
        <table className="table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Applicable CSAs</th>
              <th>Completed</th>
              <th>Completion %</th>
            </tr>
          </thead>
          <tbody>
            {sharedCerts.map(cert => (
              <tr key={cert.id}>
                <td><strong>{cert.code}</strong></td>
                <td>{cert.name}</td>
                <td>{cert.applicableCSACount}</td>
                <td>{cert.completedCSACount}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ flex: 1, maxWidth: '200px' }}>
                      <div className="progress-bar">
                        <div 
                          className={`progress-fill ${
                            cert.completionPercentage >= 80 ? 'high' : 
                            cert.completionPercentage >= 50 ? 'medium' : 'low'
                          }`}
                          style={{ width: `${cert.completionPercentage}%` }}
                        />
                      </div>
                    </div>
                    <span style={{ fontWeight: '600', minWidth: '45px' }}>
                      {cert.completionPercentage}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2>Qualifier-Specific Certifications</h2>
        <p style={{ color: '#888', marginBottom: '1.5rem' }}>
          These certifications apply only to CSAs with specific qualifiers
        </p>
        <table className="table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Qualifiers</th>
              <th>Applicable CSAs</th>
              <th>Completed</th>
              <th>Completion %</th>
            </tr>
          </thead>
          <tbody>
            {specificCerts.map(cert => (
              <tr key={cert.id}>
                <td><strong>{cert.code}</strong></td>
                <td>{cert.name}</td>
                <td>
                  {cert.qualifiers.map(q => (
                    <span key={q} className="badge qualifier" style={{ marginRight: '0.25rem' }}>
                      {q}
                    </span>
                  ))}
                </td>
                <td>{cert.applicableCSACount}</td>
                <td>{cert.completedCSACount}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ flex: 1, maxWidth: '200px' }}>
                      <div className="progress-bar">
                        <div 
                          className={`progress-fill ${
                            cert.completionPercentage >= 80 ? 'high' : 
                            cert.completionPercentage >= 50 ? 'medium' : 'low'
                          }`}
                          style={{ width: `${cert.completionPercentage}%` }}
                        />
                      </div>
                    </div>
                    <span style={{ fontWeight: '600', minWidth: '45px' }}>
                      {cert.completionPercentage}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
