import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000/api';

// Login Component
function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isRegister ? '/register' : '/login';
      const body = isRegister 
        ? { email, password, name }
        : { email, password };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'An error occurred');
      }

      if (isRegister) {
        setError('');
        setIsRegister(false);
        alert('Registration successful! Please login.');
        setPassword('');
        setEmail('');
      } else {
        onLogin(data.token, data.user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Certification Platform</h1>
        <h2>{isRegister ? 'Create Account' : 'Login'}</h2>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required={isRegister}
                placeholder="Enter your full name"
              />
            </div>
          )}
          
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Loading...' : (isRegister ? 'Register' : 'Login')}
          </button>
        </form>

        <p className="toggle-auth">
          {isRegister ? 'Already have an account? ' : "Don't have an account? "}
          <button 
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
            }}
            className="link-button"
          >
            {isRegister ? 'Login' : 'Register'}
          </button>
        </p>
      </div>
    </div>
  );
}

// Dashboard Component
function Dashboard({ user, token, onLogout }) {
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCert, setSelectedCert] = useState(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await fetch(`${API_URL}/dashboard`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Failed to fetch dashboard');
      
      const data = await response.json();
      setCertifications(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (selectedCert) {
    return <Quiz cert={selectedCert} token={token} onBack={() => setSelectedCert(null)} onComplete={fetchDashboard} />;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>Certification Platform</h1>
          <p>Welcome, {user.name}</p>
        </div>
        <div>
          <p>{user.email}</p>
          <button onClick={onLogout} className="btn-logout">Logout</button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="loading">Loading certifications...</div>
      ) : (
        <div className="certifications-grid">
          {certifications.map((cert) => (
            <div key={cert.id} className="cert-card">
              <h3>{cert.title}</h3>
              <p className="cert-description">{cert.description}</p>
              
              <div className="cert-stats">
                <div className="stat">
                  <span className="stat-label">Status:</span>
                  <span className={`stat-value ${cert.status.includes('✅') ? 'passed' : cert.status.includes('Retake') ? 'warning' : 'not-started'}`}>
                    {cert.status}
                  </span>
                </div>
                {cert.attempts > 0 && (
                  <>
                    <div className="stat">
                      <span className="stat-label">Attempts:</span>
                      <span className="stat-value">{cert.attempts}</span>
                    </div>
                    <div className="stat">
                      <span className="stat-label">Last Score:</span>
                      <span className="stat-value">{cert.lastScore}%</span>
                    </div>
                  </>
                )}
              </div>

              {!cert.canRetake && (
                <div className="cooldown-notice">
                  ⏱️ Retake available in {cert.hoursUntilRetake} hours
                </div>
              )}

              <button 
                onClick={() => setSelectedCert(cert)}
                disabled={!cert.canRetake && !cert.status.includes('✅')}
                className={`btn-start ${cert.canRetake ? 'primary' : 'disabled'}`}
              >
                {cert.status.includes('✅') ? 'Review Results' : 'Start Exam'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Quiz Component
function Quiz({ cert, token, onBack, onComplete }) {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const response = await fetch(`${API_URL}/certifications/${cert.id}/questions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Failed to fetch questions');
      
      const data = await response.json();
      setQuestions(data);
      
      // Initialize answers
      const initialAnswers = {};
      data.forEach((_, index) => {
        initialAnswers[index] = '';
      });
      setAnswers(initialAnswers);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (index, answer) => {
    setAnswers({
      ...answers,
      [index]: answer
    });
  };

  const handleSubmit = async () => {
    // Check if all questions are answered
    const allAnswered = Object.values(answers).every(ans => ans !== '');
    if (!allAnswered) {
      alert('Please answer all questions before submitting');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/certifications/${cert.id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ answers: Object.values(answers) })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit quiz');
      }

      setResults(data);
      setSubmitted(true);
      onComplete();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading questions...</div>;
  }

  if (submitted && results) {
    return (
      <div className="quiz-container">
        <div className="results-card">
          <div className={`results-header ${results.passed ? 'passed' : 'failed'}`}>
            <h2>{results.passed ? '✅ PASSED' : '❌ FAILED'}</h2>
            <p className="results-score">{results.score}/{results.totalQuestions}</p>
            <p className="results-percentage">{results.percentage}%</p>
          </div>

          <div className="results-body">
            <h3>Exam Summary</h3>
            <p><strong>Certification:</strong> {cert.title}</p>
            <p><strong>Pass Threshold:</strong> 90%</p>
            <p><strong>Your Score:</strong> {results.percentage}%</p>
            <p><strong>Status:</strong> {results.passed ? 'Certified' : 'Below Passing Score'}</p>

            <div className="remarks-section">
              <h4>Remarks:</h4>
              <p>{results.remarks}</p>
            </div>

            {!results.passed && (
              <div className="retake-info">
                <p>📧 A summary of your results has been emailed to yatheswar.ramesh@arcadia.com</p>
                <p>You can retake this exam after 12 hours.</p>
              </div>
            )}

            {results.passed && (
              <div className="success-info">
                <p>🎉 Congratulations! Your certification has been awarded.</p>
                <p>📧 Your results have been sent to yatheswar.ramesh@arcadia.com</p>
              </div>
            )}
          </div>

          <button onClick={onBack} className="btn-primary">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="quiz-container">
        <div className="error-message">{error}</div>
        <button onClick={onBack} className="btn-primary">Back to Dashboard</button>
      </div>
    );
  }

  const question = questions[currentQuestion];
  const answeredCount = Object.values(answers).filter(ans => ans !== '').length;

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <h2>{cert.title}</h2>
        <div className="quiz-progress">
          Question {currentQuestion + 1} of {questions.length}
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="question-card">
        <h3>{question.question}</h3>
        
        <div className="options">
          {['optionA', 'optionB', 'optionC', 'optionD'].map((option, idx) => (
            <label key={option} className="option">
              <input
                type="radio"
                name={`question-${currentQuestion}`}
                value={String.fromCharCode(65 + idx)}
                checked={answers[currentQuestion] === String.fromCharCode(65 + idx)}
                onChange={(e) => handleAnswerChange(currentQuestion, e.target.value)}
              />
              <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
              <span className="option-text">{question[option]}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="quiz-footer">
        <button 
          onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
          disabled={currentQuestion === 0}
          className="btn-secondary"
        >
          Previous
        </button>

        <span className="answered-info">
          {answeredCount} of {questions.length} answered
        </span>

        {currentQuestion === questions.length - 1 ? (
          <button 
            onClick={handleSubmit}
            disabled={submitting || answeredCount !== questions.length}
            className="btn-primary"
          >
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </button>
        ) : (
          <button 
            onClick={() => setCurrentQuestion(currentQuestion + 1)}
            className="btn-secondary"
          >
            Next
          </button>
        )}
      </div>

      <button onClick={onBack} className="btn-back">Back to Dashboard</button>
    </div>
  );
}

// Main App Component
function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));

  const handleLogin = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  return (
    <div className="App">
      {!token ? (
        <Login onLogin={handleLogin} />
      ) : (
        <Dashboard user={user} token={token} onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;
