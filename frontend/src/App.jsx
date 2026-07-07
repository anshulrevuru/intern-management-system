import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  // --- States ---
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({ total_students: 0, topper: null, unique_skills: [] });
  const [exportData, setExportData] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterEligibleOnly, setFilterEligibleOnly] = useState(false);
  const [showJsonViewer, setShowJsonViewer] = useState(false);
  
  // Form State
  const [formStudent, setFormStudent] = useState({
    student_id: '',
    name: '',
    cgpa: '',
    role: '',
    projects: '',
    skills: ''
  });
  
  // Status States
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isBackendOffline, setIsBackendOffline] = useState(false);

  // --- API Calls ---
  
  // Fetch all students
  const fetchStudents = async () => {
    try {
      const response = await fetch('/api/students');
      if (!response.ok) throw new Error('Failed to fetch students list.');
      const data = await response.json();
      setStudents(data);
      setIsBackendOffline(false);
    } catch (error) {
      console.error(error);
      setIsBackendOffline(true);
      setErrorMsg('Failed to connect to backend server. Make sure FastAPI server is running.');
    }
  };

  // Fetch challenge statistics (Challenge 1, 2, 3)
  const fetchStats = async () => {
    try {
      const response = await fetch('/api/challenges/stats');
      if (!response.ok) throw new Error('Failed to fetch statistics.');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error(error);
    }
  };

  // Fetch JSON-like structure (Challenge 5)
  const fetchExportData = async () => {
    try {
      const response = await fetch('/api/challenges/export');
      if (!response.ok) throw new Error('Failed to fetch database export.');
      const data = await response.json();
      setExportData(data);
    } catch (error) {
      console.error(error);
    }
  };

  // Search by name (Challenge 4)
  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (!query.trim()) {
      fetchStudents();
      return;
    }
    
    try {
      const response = await fetch(`/api/challenges/search?name=${encodeURIComponent(query)}`);
      if (!response.ok) throw new Error('Search failed.');
      const data = await response.json();
      setStudents(data);
    } catch (error) {
      console.error(error);
      setErrorMsg('Search request failed.');
    }
  };

  // Run on mount
  useEffect(() => {
    fetchStudents();
    fetchStats();
    fetchExportData();
  }, []);

  // Clear messages automatically after 5s
  useEffect(() => {
    if (successMsg || errorMsg) {
      const timer = setTimeout(() => {
        setSuccessMsg('');
        if (!isBackendOffline) setErrorMsg('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMsg, errorMsg, isBackendOffline]);

  // --- Form Handling ---
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormStudent(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Client-side validations
    const idVal = parseInt(formStudent.student_id);
    const cgpaVal = parseFloat(formStudent.cgpa);

    if (isNaN(idVal) || idVal <= 0) {
      setErrorMsg('Please enter a valid positive Integer for Student ID.');
      return;
    }
    if (isNaN(cgpaVal) || cgpaVal < 0 || cgpaVal > 10) {
      setErrorMsg('Please enter a valid CGPA between 0.0 and 10.0.');
      return;
    }
    if (!formStudent.name.trim()) {
      setErrorMsg('Student Name is required.');
      return;
    }

    // Split projects and skills by commas and remove empty entries
    const projectsList = formStudent.projects
      .split(',')
      .map(p => p.trim())
      .filter(p => p !== '');
      
    const skillsList = formStudent.skills
      .split(',')
      .map(s => s.trim())
      .filter(s => s !== '');

    const payload = {
      student_id: idVal,
      name: formStudent.name.trim(),
      cgpa: cgpaVal,
      role: formStudent.role.trim() || 'Software Engineer Intern',
      projects: projectsList,
      skills: skillsList
    };

    try {
      const response = await fetch('/api/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to add student.');
      }

      setSuccessMsg(`Successfully registered student: ${payload.name}!`);
      
      // Reset form
      setFormStudent({
        student_id: '',
        name: '',
        cgpa: '',
        role: '',
        projects: '',
        skills: ''
      });

      // Refresh data
      fetchStudents();
      fetchStats();
      fetchExportData();
    } catch (error) {
      console.error(error);
      setErrorMsg(error.message || 'An error occurred while adding the student.');
    }
  };

  // --- Helpers ---
  const getCgpaClass = (cgpa) => {
    if (cgpa >= 8.5) return 'cgpa-high';
    if (cgpa >= 7.0) return 'cgpa-mid';
    return 'cgpa-low';
  };

  // Filter students array based on UI toggles (e.g. eligible only)
  const displayedStudents = students.filter(student => {
    if (filterEligibleOnly && !student.is_eligible) return false;
    return true;
  });

  return (
    <div className="app-container">
      {/* Header Section */}
      <header className="app-header">
        <div className="logo-container">
          <span className="logo-icon">▲</span>
          <h1 className="app-title">Algonex Placement Engine</h1>
        </div>
        <p className="app-subtitle">
          Real-time placement readiness & eligibility validation system.
        </p>
      </header>

      {/* Backend Status Alerts */}
      {errorMsg && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.4)',
          borderRadius: '8px',
          color: '#ef4444',
          padding: '1rem 1.5rem',
          textAlign: 'center',
          fontWeight: '500'
        }}>
          ⚠️ {errorMsg}
        </div>
      )}

      {successMsg && (
        <div style={{
          background: 'rgba(16, 185, 129, 0.15)',
          border: '1px solid rgba(16, 185, 129, 0.4)',
          borderRadius: '8px',
          color: '#10b981',
          padding: '1rem 1.5rem',
          textAlign: 'center',
          fontWeight: '500'
        }}>
          ✓ {successMsg}
        </div>
      )}

      {/* Stats Cards Section (Challenge 1 & 2) */}
      <section className="stats-grid">
        <div className="stat-card primary-border">
          <div className="stat-icon">👥</div>
          <div className="stat-info">
            <span className="stat-value">{stats.total_students}</span>
            <span className="stat-label">Total Registered Students</span>
          </div>
        </div>

        <div className="stat-card secondary-border pulse-card">
          <div className="stat-icon">👑</div>
          <div className="stat-info">
            <span className="stat-value">
              {stats.topper ? `${stats.topper.name}` : 'N/A'}
            </span>
            <span className="stat-label">
              Topper (CGPA: {stats.topper ? stats.topper.cgpa : '0.0'})
            </span>
          </div>
        </div>

        <div className="stat-card primary-border">
          <div className="stat-icon">⚡</div>
          <div className="stat-info">
            <span className="stat-value">{stats.unique_skills.length}</span>
            <span className="stat-label">Unique Skills in Pool</span>
          </div>
        </div>
      </section>

      {/* Main Content Dashboard */}
      <main className="main-content-layout">
        
        {/* Left Side: Add Student Form */}
        <section className="glass-panel">
          <h2 className="panel-title"><span>＋</span> Add Student Profile</h2>
          <form className="add-student-form" onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="student_id">Student ID (Tuple Key)</label>
                <input
                  type="number"
                  id="student_id"
                  name="student_id"
                  placeholder="e.g. 106"
                  className="form-input"
                  value={formStudent.student_id}
                  onChange={handleInputChange}
                  required
                  disabled={isBackendOffline}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cgpa">CGPA (Out of 10)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  id="cgpa"
                  name="cgpa"
                  placeholder="e.g. 8.4"
                  className="form-input"
                  value={formStudent.cgpa}
                  onChange={handleInputChange}
                  required
                  disabled={isBackendOffline}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                name="name"
                placeholder="e.g. Divya Rao"
                className="form-input"
                value={formStudent.name}
                onChange={handleInputChange}
                required
                disabled={isBackendOffline}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="role">Desired Internship Role</label>
              <input
                type="text"
                id="role"
                name="role"
                placeholder="e.g. React Developer"
                className="form-input"
                value={formStudent.role}
                onChange={handleInputChange}
                disabled={isBackendOffline}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="projects">Projects (Comma-separated)</label>
              <textarea
                id="projects"
                name="projects"
                placeholder="e.g. Portfolio Website, Chat Server"
                className="form-input"
                style={{ resize: 'vertical', minHeight: '60px' }}
                value={formStudent.projects}
                onChange={handleInputChange}
                disabled={isBackendOffline}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="skills">Skills (Comma-separated, Duplicates Cleaned)</label>
              <textarea
                id="skills"
                name="skills"
                placeholder="e.g. React, Python, Git, Python"
                className="form-input"
                style={{ resize: 'vertical', minHeight: '60px' }}
                value={formStudent.skills}
                onChange={handleInputChange}
                disabled={isBackendOffline}
              />
            </div>

            <button type="submit" className="submit-btn" disabled={isBackendOffline}>
              Register Student Profile
            </button>
          </form>
        </section>

        {/* Right Side: Student Directory Table */}
        <section className="glass-panel" style={{ flex: 1 }}>
          <div className="toolbar-row">
            <h2 className="panel-title">👥 Students Directory</h2>
            
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <div className="filter-toggle">
                <button 
                  className={`filter-btn ${!filterEligibleOnly ? 'active' : ''}`}
                  onClick={() => setFilterEligibleOnly(false)}
                >
                  All
                </button>
                <button 
                  className={`filter-btn ${filterEligibleOnly ? 'active' : ''}`}
                  onClick={() => setFilterEligibleOnly(true)}
                >
                  Eligible Only (Python + CGPA ≥ 7)
                </button>
              </div>

              <button 
                className="filter-btn"
                onClick={() => window.print()}
                style={{
                  background: 'rgba(6, 182, 212, 0.12)',
                  border: '1px solid rgba(6, 182, 212, 0.3)',
                  color: '#22d3ee',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontWeight: '600'
                }}
              >
                🖨️ Download PDF
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="search-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search student by name (Challenge 4)..."
              className="form-input search-input"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              disabled={isBackendOffline}
            />
          </div>

          {/* Students list */}
          <div className="table-wrapper">
            {displayedStudents.length === 0 ? (
              <div className="no-data-msg">
                {isBackendOffline 
                  ? 'Connection Offline. Please run the FastAPI server.' 
                  : 'No student profiles matched the search criteria.'}
              </div>
            ) : (
              <table className="students-table">
                <thead>
                  <tr>
                    <th>ID & Name</th>
                    <th>CGPA</th>
                    <th>Preferred Role</th>
                    <th>Projects</th>
                    <th>Skills (Unique)</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedStudents.map((student) => (
                    <tr key={student.student_id[0]}>
                      <td>
                        <div className="student-meta">
                          <span className="student-name">{student.name}</span>
                          <span className="student-id-tag">ID: ({student.student_id[0]},)</span>
                        </div>
                      </td>
                      <td>
                        <span className={`cgpa-value ${getCgpaClass(student.cgpa)}`}>
                          {student.cgpa.toFixed(2)}
                        </span>
                      </td>
                      <td>
                        <span className="role-badge">{student.role}</span>
                      </td>
                      <td>
                        <div className="projects-list">
                          {student.projects.length > 0 ? (
                            student.projects.map((proj, idx) => (
                              <span key={idx} className="project-tag">{proj}</span>
                            ))
                          ) : (
                            <span style={{ color: 'var(--text-dark)', fontSize: '0.75rem' }}>None</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="skills-list">
                          {student.skills.map((skill, idx) => {
                            const isPython = skill.toLowerCase() === 'python';
                            return (
                              <span 
                                key={idx} 
                                className={`skill-tag ${isPython ? 'highlight' : ''}`}
                              >
                                {skill}
                              </span>
                            );
                          })}
                        </div>
                      </td>
                      <td>
                        {student.is_eligible ? (
                          <span className="badge badge-eligible">✓ Eligible</span>
                        ) : (
                          <span className="badge badge-ineligible">✗ Ineligible</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </main>

      {/* Challenge 3: Global Unique Skills Cloud */}
      <section className="glass-panel">
        <h2 className="panel-title">⚡ Global Unique Skills Cloud (Challenge 3)</h2>
        <div className="skills-cloud-container">
          {stats.unique_skills.length === 0 ? (
            <span style={{ color: 'var(--text-dark)', fontSize: '0.85rem' }}>No skills registered yet.</span>
          ) : (
            stats.unique_skills.map((skill, idx) => {
              const isPython = skill.toLowerCase() === 'python';
              return (
                <span 
                  key={idx} 
                  className={`global-skill-tag ${isPython ? 'python-special' : ''}`}
                >
                  {skill} {isPython ? '🐍' : ''}
                </span>
              );
            })
          )}
        </div>
      </section>

      {/* Challenge 5: Export Data to JSON Database representation */}
      <section className="glass-panel">
        <div className="json-viewer-header">
          <h2 className="panel-title" style={{ borderBottom: 'none', paddingBottom: 0 }}>
            📂 JSON Database Inspector (Challenge 5)
          </h2>
          <button 
            className="filter-btn" 
            style={{ 
              background: 'rgba(255,255,255,0.05)', 
              border: '1px solid var(--glass-border)',
              color: 'var(--text-main)'
            }}
            onClick={() => setShowJsonViewer(!showJsonViewer)}
          >
            {showJsonViewer ? 'Hide JSON Viewer' : 'Inspect JSON DB Structure'}
          </button>
        </div>

        {showJsonViewer && exportData && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Below is the raw nested dictionary mapping student IDs (represented as string tags matching tuple format) to profiles. Sets and Tuples are converted to serializable lists.
            </p>
            <pre className="json-pre">
              {JSON.stringify(exportData, null, 2)}
            </pre>
          </div>
        )}
      </section>
    </div>
  );
}

export default App;
