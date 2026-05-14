import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { StatCard, ProgressBar } from './Common';

const QUALIFIERS = ['Apps', 'Infrastructure', 'Data', 'CAI'];

export function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [m1SortOrder, setM1SortOrder] = useState('name');
  const [expandedM1s, setExpandedM1s] = useState(new Set());
  const [m1Details, setM1Details] = useState({});
  const [selectedQualifiers, setSelectedQualifiers] = useState(new Set(QUALIFIERS)); // All selected by default
  const [allCertifications, setAllCertifications] = useState([]);
  const [selectedCerts, setSelectedCerts] = useState(new Set());

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const [dashboard, certifications] = await Promise.all([
        api.getDashboard(),
        api.getAllCertifications()
      ]);
      
      setData(dashboard);
      setAllCertifications(certifications || []); // certifications is already an array
      
      // Pre-load all M1 details for filtering
      const m1Ids = dashboard.m2s?.flatMap(m2 => m2.m1s?.map(m1 => m1.id) || []) || [];
      const m1DetailsPromises = m1Ids.map(id => 
        api.getM1Completion(id).catch(err => {
          console.error(`Failed to load M1 ${id}:`, err);
          return null;
        })
      );
      
      const m1DetailsArray = await Promise.all(m1DetailsPromises);
      const m1DetailsMap = {};
      m1DetailsArray.forEach(details => {
        if (details) {
          m1DetailsMap[details.id] = details;
        }
      });
      setM1Details(m1DetailsMap);
      
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleM1Expansion = (m1Id) => {
    const newExpanded = new Set(expandedM1s);
    
    if (newExpanded.has(m1Id)) {
      newExpanded.delete(m1Id);
    } else {
      newExpanded.add(m1Id);
    }
    setExpandedM1s(newExpanded);
  };

  const toggleQualifier = (qualifier) => {
    const newSelected = new Set(selectedQualifiers);
    if (newSelected.has(qualifier)) {
      newSelected.delete(qualifier);
    } else {
      newSelected.add(qualifier);
    }
    setSelectedQualifiers(newSelected);
  };

  const toggleCert = (certId) => {
    const newSelected = new Set(selectedCerts);
    if (newSelected.has(certId)) {
      newSelected.delete(certId);
    } else {
      newSelected.add(certId);
    }
    setSelectedCerts(newSelected);
  };

  const filterCSAsByQualifier = (csas) => {
    if (selectedQualifiers.size === 0 || selectedQualifiers.size === QUALIFIERS.length) {
      return csas; // All selected or none selected = show all
    }
    return csas.filter(csa => selectedQualifiers.has(csa.qualifier));
  };

  const calculateFilteredCompletion = (csas) => {
    const filtered = filterCSAsByQualifier(csas);
    if (filtered.length === 0) return 0;
    const sum = filtered.reduce((acc, csa) => acc + csa.completion, 0);
    return Math.round(sum / filtered.length);
  };

  const getRAGStatus = (completion) => {
    if (completion >= 70) return { color: '#107c10', label: 'Good' };
    if (completion >= 40) return { color: '#ff8c00', label: 'Warning' };
    return { color: '#d13438', label: 'Critical' };
  };

  const getCSAsMissingCerts = () => {
    if (selectedCerts.size === 0) return [];
    
    const allCSAs = data.m2s?.flatMap(m2 => 
      m2.m1s?.flatMap(m1 => {
        const details = m1Details[m1.id];
        return details?.csas || [];
      }) || []
    ) || [];

    // Filter by qualifier first
    const qualifierFiltered = filterCSAsByQualifier(allCSAs);
    
    // Then find CSAs missing any of the selected certs
    return qualifierFiltered
      .map(csa => {
        const missingCerts = Array.from(selectedCerts).filter(certId => {
          const cert = allCertifications.find(c => c.id === certId);
          if (!cert) return false;
          
          // Check if cert applies to this CSA's qualifier
          const certApplies = cert.qualifiers.length === 0 || cert.qualifiers.includes(csa.qualifier);
          // Check if CSA hasn't completed it
          const notCompleted = !csa.completedCertIds.includes(certId);
          
          return certApplies && notCompleted;
        });
        
        const missingCertObjects = missingCerts
          .map(certId => allCertifications.find(c => c.id === certId))
          .filter(Boolean);
        
        return {
          ...csa,
          missingCerts: missingCertObjects,
          missingCount: missingCertObjects.length
        };
      })
      .filter(csa => csa.missingCount > 0)
      .sort((a, b) => b.missingCount - a.missingCount); // Most missing first
  };

  const sortM1s = (m1s, csas) => {
    if (!m1s) return [];
    const sorted = m1s.map(m1 => {
      const m1CSAs = csas.filter(csa => csa.m1Id === m1.id);
      const filteredCompletion = calculateFilteredCompletion(m1CSAs);
      return { ...m1, filteredCompletion };
    });
    
    switch (m1SortOrder) {
      case 'completion-asc':
        return sorted.sort((a, b) => a.filteredCompletion - b.filteredCompletion);
      case 'completion-desc':
        return sorted.sort((a, b) => b.filteredCompletion - a.filteredCompletion);
      case 'name':
      default:
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
  };

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  if (!data) return null;

  // Collect all CSAs for filtering
  const allCSAs = data.m2s?.flatMap(m2 => 
    m2.m1s?.flatMap(m1 => {
      const details = m1Details[m1.id];
      return details?.csas || [];
    }) || []
  ) || [];

  return (
    <div>
      {/* Qualifier Filter Pills */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: '600', color: '#605e5c' }}>Filter by Qualifier:</span>
          {QUALIFIERS.map(qualifier => {
            const isSelected = selectedQualifiers.has(qualifier);
            return (
              <button
                key={qualifier}
                onClick={() => toggleQualifier(qualifier)}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '20px',
                  border: isSelected ? '2px solid #0078d4' : '2px solid #e1dfdd',
                  backgroundColor: isSelected ? '#0078d4' : 'white',
                  color: isSelected ? 'white' : '#323130',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: isSelected ? '600' : '400',
                  transition: 'all 0.2s ease',
                  minWidth: '100px'
                }}
              >
                {qualifier}
              </button>
            );
          })}
          {selectedQualifiers.size > 0 && selectedQualifiers.size < QUALIFIERS.length && (
            <button
              onClick={() => setSelectedQualifiers(new Set(QUALIFIERS))}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#0078d4',
                cursor: 'pointer',
                fontSize: '0.85rem',
                textDecoration: 'underline'
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Certification Filter Pills */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: '600', color: '#605e5c', paddingTop: '0.5rem' }}>Find CSAs Missing:</span>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', flex: 1 }}>
            {allCertifications.map(cert => {
              const isSelected = selectedCerts.has(cert.id);
              return (
                <button
                  key={cert.id}
                  onClick={() => toggleCert(cert.id)}
                  style={{
                    padding: '0.4rem 0.75rem',
                    borderRadius: '16px',
                    border: isSelected ? '2px solid #d13438' : '1px solid #e1dfdd',
                    backgroundColor: isSelected ? '#d13438' : 'white',
                    color: isSelected ? 'white' : '#323130',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: isSelected ? '600' : '400',
                    transition: 'all 0.2s ease'
                  }}
                  title={cert.name}
                >
                  {cert.code}
                </button>
              );
            })}
          </div>
          {selectedCerts.size > 0 && (
            <button
              onClick={() => setSelectedCerts(new Set())}
              style={{
                padding: '0.4rem 0.75rem',
                borderRadius: '16px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#d13438',
                cursor: 'pointer',
                fontSize: '0.85rem',
                textDecoration: 'underline',
                whiteSpace: 'nowrap'
              }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Missing Certifications Section */}
      {selectedCerts.size > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem', backgroundColor: '#fff4f4', borderLeft: '4px solid #d13438' }}>
          <h3 style={{ margin: '0 0 1rem 0', color: '#d13438', fontSize: '1.1rem' }}>
            CSAs Missing Selected Certifications
          </h3>
          {(() => {
            const csasWithMissing = getCSAsMissingCerts();
            if (csasWithMissing.length === 0) {
              return (
                <div style={{ padding: '1rem', color: '#107c10', fontWeight: '500' }}>
                  ✓ All filtered CSAs have completed the selected certifications!
                </div>
              );
            }
            
            return (
              <div>
                <div style={{ marginBottom: '0.5rem', color: '#605e5c', fontSize: '0.9rem' }}>
                  {csasWithMissing.length} CSA{csasWithMissing.length !== 1 ? 's' : ''} need{csasWithMissing.length === 1 ? 's' : ''} these certifications
                </div>
                <div style={{ 
                  display: 'grid', 
                  gap: '0.75rem',
                  maxHeight: '400px',
                  overflowY: 'auto'
                }}>
                  {csasWithMissing.map(csa => {
                    const rag = getRAGStatus(csa.completion);
                    return (
                      <div 
                        key={csa.id}
                        style={{
                          padding: '0.75rem 1rem',
                          backgroundColor: 'white',
                          borderRadius: '4px',
                          border: '1px solid #edebe9',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
                          <div 
                            style={{
                              width: '10px',
                              height: '10px',
                              borderRadius: '50%',
                              backgroundColor: rag.color,
                              flexShrink: 0
                            }}
                            title={rag.label}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                              <span style={{ fontWeight: '600' }}>{csa.name}</span>
                              <span 
                                style={{ 
                                  fontSize: '0.75rem',
                                  color: 'white',
                                  backgroundColor: '#605e5c',
                                  padding: '0.15rem 0.5rem',
                                  borderRadius: '10px'
                                }}
                              >
                                {csa.qualifier}
                              </span>
                              <span style={{ fontSize: '0.85rem', color: '#605e5c' }}>
                                {csa.completion}% complete
                              </span>
                            </div>
                            <div style={{ fontSize: '0.85rem', color: '#d13438' }}>
                              Missing: {csa.missingCerts.map(cert => cert.code).join(', ')}
                            </div>
                          </div>
                        </div>
                        <div style={{ 
                          fontSize: '1.5rem', 
                          fontWeight: '700',
                          color: '#d13438',
                          minWidth: '40px',
                          textAlign: 'right'
                        }}>
                          {csa.missingCount}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      <div className="stats-grid">
        <StatCard value={`${data.overallCompletion}%`} label="Overall Completion" />
        <StatCard value={data.totalM2s} label="M2 Leaders" />
        <StatCard value={data.totalM1s} label="M1 Managers" />
        <StatCard value={data.totalCSAs} label="CSAs" />
        <StatCard value={data.totalCertifications} label="Certifications" />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Organization Hierarchy</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label style={{ fontSize: '0.9rem', color: '#605e5c' }}>Sort M1s by:</label>
          <select 
            value={m1SortOrder}
            onChange={(e) => setM1SortOrder(e.target.value)}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '4px',
              border: '1px solid #e1dfdd',
              fontSize: '0.9rem',
              cursor: 'pointer',
              backgroundColor: 'white'
            }}
          >
            <option value="name">Name</option>
            <option value="completion-desc">Completion (High to Low)</option>
            <option value="completion-asc">Completion (Low to High)</option>
          </select>
        </div>
      </div>

      {data.m2s && data.m2s.map(m2 => {
        // Collect all CSAs under this M2 for filtering
        const m2CSAs = m2.m1s?.flatMap(m1 => {
          const details = m1Details[m1.id];
          return details?.csas || [];
        }) || [];
        
        const filteredM2CSAs = filterCSAsByQualifier(m2CSAs);
        const m2FilteredCompletion = m2CSAs.length > 0 ? calculateFilteredCompletion(m2CSAs) : m2.completion;

        return (
          <div key={m2.id} className="card">
            <div className="hierarchy-item m2">
              <div className="hierarchy-header">
                <div>
                  <span className="hierarchy-name">{m2.name}</span>
                  <span style={{ marginLeft: '0.5rem', color: '#888' }}>(M2)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  {selectedQualifiers.size < QUALIFIERS.length && (
                    <span style={{ fontSize: '0.85rem', color: '#605e5c' }}>
                      {filteredM2CSAs.length} of {m2.totalCSAs} CSAs
                    </span>
                  )}
                  {selectedQualifiers.size === QUALIFIERS.length && (
                    <span style={{ fontSize: '0.9rem' }}>{m2.totalCSAs} CSAs</span>
                  )}
                  <span style={{ fontSize: '1.25rem', fontWeight: '700', color: '#0078d4' }}>
                    {m2FilteredCompletion}%
                  </span>
                </div>
              </div>
              <ProgressBar percentage={m2FilteredCompletion} />
            </div>

            {sortM1s(m2.m1s, m2CSAs).map(m1 => {
              const isExpanded = expandedM1s.has(m1.id);
              const m1DetailsData = m1Details[m1.id];
              const m1CSAs = m1DetailsData?.csas || [];
              const filteredM1CSAs = filterCSAsByQualifier(m1CSAs);
              
              return (
                <div key={m1.id}>
                  <div 
                    className="hierarchy-item m1"
                    onClick={() => toggleM1Expansion(m1.id)}
                    style={{ cursor: 'pointer', userSelect: 'none' }}
                  >
                    <div className="hierarchy-header">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '1.2rem', color: '#605e5c' }}>
                          {isExpanded ? '▼' : '▶'}
                        </span>
                        <span className="hierarchy-name">{m1.name}</span>
                        <span style={{ marginLeft: '0.5rem', color: '#888' }}>(M1)</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        {selectedQualifiers.size < QUALIFIERS.length && m1CSAs.length > 0 && (
                          <span style={{ fontSize: '0.85rem', color: '#605e5c' }}>
                            {filteredM1CSAs.length} of {m1.csaCount} CSAs
                          </span>
                        )}
                        {(selectedQualifiers.size === QUALIFIERS.length || m1CSAs.length === 0) && (
                          <span style={{ fontSize: '0.9rem' }}>{m1.csaCount} CSAs</span>
                        )}
                        <span style={{ fontSize: '1.1rem', fontWeight: '700', color: '#8764b8' }}>
                          {m1.filteredCompletion}%
                        </span>
                      </div>
                    </div>
                    <ProgressBar percentage={m1.filteredCompletion} />
                  </div>

                  {/* Expanded CSA List */}
                  {isExpanded && m1DetailsData && (
                    <div style={{ 
                      marginLeft: '2rem', 
                      marginTop: '0.5rem',
                      marginBottom: '1rem',
                      border: '1px solid #edebe9',
                      borderRadius: '4px',
                      backgroundColor: '#faf9f8'
                    }}>
                      {filteredM1CSAs.length === 0 && (
                        <div style={{ padding: '1rem', color: '#605e5c', fontStyle: 'italic' }}>
                          No CSAs match the selected qualifiers
                        </div>
                      )}
                      {filteredM1CSAs.map(csa => {
                        const rag = getRAGStatus(csa.completion);
                        return (
                          <div 
                            key={csa.id}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              padding: '0.75rem 1rem',
                              borderBottom: '1px solid #edebe9'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                              <div 
                                style={{
                                  width: '12px',
                                  height: '12px',
                                  borderRadius: '50%',
                                  backgroundColor: rag.color,
                                  flexShrink: 0
                                }}
                                title={rag.label}
                              />
                              <span style={{ fontWeight: '500' }}>{csa.name}</span>
                              <span 
                                style={{ 
                                  fontSize: '0.85rem',
                                  color: 'white',
                                  backgroundColor: '#605e5c',
                                  padding: '0.15rem 0.5rem',
                                  borderRadius: '12px'
                                }}
                              >
                                {csa.qualifier}
                              </span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                              <span style={{ fontSize: '0.85rem', color: '#605e5c' }}>
                                {csa.completedCertCount} / {csa.requiredCertCount} certs
                              </span>
                              <span 
                                style={{ 
                                  fontSize: '1rem', 
                                  fontWeight: '600',
                                  color: rag.color,
                                  minWidth: '50px',
                                  textAlign: 'right'
                                }}
                              >
                                {csa.completion}%
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
