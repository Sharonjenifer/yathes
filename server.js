const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Database setup
const db = new sqlite3.Database('./certifications.db');

// Initialize database
db.serialize(() => {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Certifications table
  db.run(`CREATE TABLE IF NOT EXISTS certifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT
  )`);

  // Questions table
  db.run(`CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    certificationId INTEGER NOT NULL,
    question TEXT NOT NULL,
    optionA TEXT NOT NULL,
    optionB TEXT NOT NULL,
    optionC TEXT NOT NULL,
    optionD TEXT NOT NULL,
    correctAnswer TEXT NOT NULL,
    FOREIGN KEY(certificationId) REFERENCES certifications(id)
  )`);

  // Attempts table
  db.run(`CREATE TABLE IF NOT EXISTS attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    certificationId INTEGER NOT NULL,
    score REAL NOT NULL,
    totalQuestions INTEGER NOT NULL,
    passed BOOLEAN NOT NULL,
    answers TEXT NOT NULL,
    remarks TEXT,
    attemptedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(userId) REFERENCES users(id),
    FOREIGN KEY(certificationId) REFERENCES certifications(id)
  )`);
});

// Email configuration
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const PASS_PERCENTAGE = 90;
const COOLDOWN_HOURS = 12;

// Helper functions
const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

// Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Send email function
const sendResultsEmail = async (userEmail, userName, certName, score, totalQuestions, passed, remarks, ccEmail) => {
  const percentage = ((score / totalQuestions) * 100).toFixed(2);
  const status = passed ? '✅ PASSED' : '❌ FAILED';
  
  const htmlContent = `
    <h2>Certification Exam Results</h2>
    <p><strong>Dear ${userName},</strong></p>
    <p>Your exam results for <strong>${certName}</strong> are ready:</p>
    
    <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
      <p><strong>Status:</strong> ${status}</p>
      <p><strong>Score:</strong> ${score}/${totalQuestions} (${percentage}%)</p>
      <p><strong>Pass Threshold:</strong> 90%</p>
      <p><strong>Remarks:</strong></p>
      <p>${remarks}</p>
    </div>
    
    ${!passed ? `<p style="color: #d9534f;"><strong>Note:</strong> You can retake this exam after 12 hours.</p>` : ''}
    
    <p>Please log in to the certification platform for detailed analysis.</p>
    <p>Best regards,<br/>Certification Platform</p>
  `;

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: userEmail,
    cc: ccEmail,
    subject: `Certification Results: ${certName} - ${status}`,
    html: htmlContent
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${userEmail} and CC'd to ${ccEmail}`);
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

// Routes

// Register
app.post('/api/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    await dbRun(
      'INSERT INTO users (email, password, name) VALUES (?, ?, ?)',
      [email, hashedPassword, name]
    );

    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    if (error.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'Email already registered' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await dbGet('SELECT * FROM users WHERE email = ?', [email]);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '24h' });

    res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all certifications
app.get('/api/certifications', authenticateToken, async (req, res) => {
  try {
    const certifications = await dbAll('SELECT * FROM certifications');
    res.json(certifications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get certification details with user's attempt history
app.get('/api/certifications/:certId/status', authenticateToken, async (req, res) => {
  try {
    const { certId } = req.params;
    const userId = req.user.id;

    const cert = await dbGet('SELECT * FROM certifications WHERE id = ?', [certId]);
    if (!cert) {
      return res.status(404).json({ error: 'Certification not found' });
    }

    const attempts = await dbAll(
      'SELECT * FROM attempts WHERE userId = ? AND certificationId = ? ORDER BY attemptedAt DESC',
      [userId, certId]
    );

    const latestAttempt = attempts[0];
    let canRetake = true;
    let hoursUntilRetake = 0;

    if (latestAttempt && !latestAttempt.passed) {
      const attemptTime = new Date(latestAttempt.attemptedAt);
      const cooldownTime = new Date(attemptTime.getTime() + COOLDOWN_HOURS * 60 * 60 * 1000);
      const now = new Date();

      if (now < cooldownTime) {
        canRetake = false;
        hoursUntilRetake = Math.ceil((cooldownTime - now) / (60 * 60 * 1000));
      }
    }

    res.json({
      certification: cert,
      attempts,
      latestAttempt,
      canRetake,
      hoursUntilRetake,
      passedCert: attempts.some(a => a.passed)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get questions for a certification
app.get('/api/certifications/:certId/questions', authenticateToken, async (req, res) => {
  try {
    const { certId } = req.params;
    const questions = await dbAll('SELECT * FROM questions WHERE certificationId = ?', [certId]);
    
    // Don't send correct answers to frontend
    const questionsForQuiz = questions.map(q => ({
      id: q.id,
      question: q.question,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD
    }));

    res.json(questionsForQuiz);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Submit quiz attempt
app.post('/api/certifications/:certId/submit', authenticateToken, async (req, res) => {
  try {
    const { certId } = req.params;
    const { answers } = req.body;
    const userId = req.user.id;

    // Check if user can retake
    const latestAttempt = await dbGet(
      'SELECT * FROM attempts WHERE userId = ? AND certificationId = ? AND passed = 0 ORDER BY attemptedAt DESC LIMIT 1',
      [userId, certId]
    );

    if (latestAttempt) {
      const attemptTime = new Date(latestAttempt.attemptedAt);
      const cooldownTime = new Date(attemptTime.getTime() + COOLDOWN_HOURS * 60 * 60 * 1000);
      if (new Date() < cooldownTime) {
        return res.status(400).json({ error: 'You must wait 12 hours before retaking this exam' });
      }
    }

    // Get all questions for this certification
    const questions = await dbAll('SELECT * FROM questions WHERE certificationId = ?', [certId]);
    
    // Calculate score
    let score = 0;
    const answersArray = Array.isArray(answers) ? answers : Object.values(answers);
    
    questions.forEach((q, index) => {
      if (answersArray[index] === q.correctAnswer) {
        score++;
      }
    });

    const percentage = (score / questions.length) * 100;
    const passed = percentage >= PASS_PERCENTAGE;

    // Generate remarks
    let remarks = '';
    if (passed) {
      remarks = `Congratulations! You have successfully completed the ${await dbGet('SELECT title FROM certifications WHERE id = ?', [certId]).then(r => r.title)} certification with a score of ${percentage.toFixed(2)}%. You are now certified.`;
    } else {
      const deficit = PASS_PERCENTAGE - percentage;
      remarks = `You scored ${percentage.toFixed(2)}%, which is ${deficit.toFixed(2)}% below the passing threshold of 90%. Please review the material and retake the exam after 12 hours. You can retake this exam to achieve certification.`;
    }

    // Save attempt
    await dbRun(
      'INSERT INTO attempts (userId, certificationId, score, totalQuestions, passed, answers, remarks) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [userId, certId, score, questions.length, passed ? 1 : 0, JSON.stringify(answersArray), remarks]
    );

    // Get user and cert info for email
    const user = await dbGet('SELECT * FROM users WHERE id = ?', [userId]);
    const cert = await dbGet('SELECT * FROM certifications WHERE id = ?', [certId]);

    // Send email
    await sendResultsEmail(
      user.email,
      user.name,
      cert.title,
      score,
      questions.length,
      passed,
      remarks,
      process.env.CC_EMAIL || 'yatheswar.ramesh@arcadia.com'
    );

    res.json({
      score,
      totalQuestions: questions.length,
      percentage: percentage.toFixed(2),
      passed,
      remarks
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user dashboard
app.get('/api/dashboard', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const certifications = await dbAll('SELECT * FROM certifications');

    const certWithStatus = await Promise.all(
      certifications.map(async (cert) => {
        const attempts = await dbAll(
          'SELECT * FROM attempts WHERE userId = ? AND certificationId = ? ORDER BY attemptedAt DESC',
          [userId, cert.id]
        );

        const latestAttempt = attempts[0];
        let status = 'Not Started';
        let canRetake = true;
        let hoursUntilRetake = 0;

        if (latestAttempt) {
          if (latestAttempt.passed) {
            status = 'Certified ✅';
          } else {
            status = 'Failed - Retake Available';
            const attemptTime = new Date(latestAttempt.attemptedAt);
            const cooldownTime = new Date(attemptTime.getTime() + COOLDOWN_HOURS * 60 * 60 * 1000);
            const now = new Date();

            if (now < cooldownTime) {
              canRetake = false;
              hoursUntilRetake = Math.ceil((cooldownTime - now) / (60 * 60 * 1000));
              status = `Failed - Retake in ${hoursUntilRetake}h`;
            }
          }
        }

        return {
          ...cert,
          status,
          attempts: attempts.length,
          lastScore: latestAttempt ? ((latestAttempt.score / latestAttempt.totalQuestions) * 100).toFixed(2) : null,
          canRetake,
          hoursUntilRetake
        };
      })
    );

    res.json(certWithStatus);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Initialize certifications and questions (one-time setup)
app.post('/api/init-certifications', async (req, res) => {
  try {
    // Check if certifications already exist
    const existingCerts = await dbAll('SELECT COUNT(*) as count FROM certifications');
    if (existingCerts[0].count > 0) {
      return res.status(400).json({ message: 'Certifications already initialized' });
    }

    // Sample data for certifications
    const certifications = [
      { name: 'downloads', title: 'Downloads Certification', description: 'Certification for Downloads process' },
      { name: 'uds_plg', title: 'UDS/PLG Certification', description: 'Certification for UDS and PLG processes' },
      { name: 'plug', title: 'PLUG Certification', description: 'Certification for PLUG process' }
    ];

    // Sample questions
    const questions = {
      downloads: [
        {
          question: 'What is full form of CPA',
          options: ['Customer Provider Accountnumber', 'Customer Procurer Account Holder', 'Client Provider Account', 'Customer Provider Access number'],
          correct: 'Customer Provider Access number'
        },
        {
          question: 'What is the primary purpose of CPA?',
          options: ['User authentication', 'Data storage', 'Account access management', 'Email delivery'],
          correct: 'Account access management'
        }
      ],
      uds_plg: [
        {
          question: 'KW/KWH Energy unit will be used for what service type?',
          options: ['Water', 'Sewer', 'Natural Gas', 'Electricity'],
          correct: 'Electricity'
        },
        {
          question: 'What does UDS stand for?',
          options: ['Utility Data System', 'User Data Service', 'Unified Delivery System', 'Universal Data Source'],
          correct: 'Utility Data System'
        }
      ]
    };

    // Insert certifications and questions
    for (const cert of certifications) {
      const result = await dbRun(
        'INSERT INTO certifications (name, title, description) VALUES (?, ?, ?)',
        [cert.name, cert.title, cert.description]
      );

      const certId = result.lastID;
      const certQuestions = questions[cert.name] || [];

      for (const q of certQuestions) {
        await dbRun(
          'INSERT INTO questions (certificationId, question, optionA, optionB, optionC, optionD, correctAnswer) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [certId, q.question, q.options[0], q.options[1], q.options[2], q.options[3], q.correct]
        );
      }
    }

    res.json({ message: 'Certifications initialized successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
