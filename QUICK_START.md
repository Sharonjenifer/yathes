# Quick Start Installation Guide

## ⚡ 5-Minute Setup

### Prerequisites
- Node.js 14+ installed ([Download](https://nodejs.org/))
- A working email account (Gmail, Office 365, etc.)

### Step 1: Backend Setup (3 minutes)

```bash
# Create backend directory
mkdir cert-platform-backend
cd cert-platform-backend

# Copy these files to this directory:
# - server.js
# - backend-package.json (rename to package.json)

# Install dependencies
npm install

# Create .env file with your email config:
# Copy content from .env.example
cat > .env << EOF
PORT=5000
JWT_SECRET=MySecureKeyChangeInProduction2024!
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
CC_EMAIL=yatheswar.ramesh@arcadia.com
EOF

# Start server
npm start
```

**Expected output:**
```
Server running on port 5000
```

### Step 2: Frontend Setup (2 minutes)

```bash
# In a NEW terminal window, create frontend directory
cd ..
mkdir cert-platform-frontend
cd cert-platform-frontend

# Copy these files here:
# - App.jsx
# - App.css
# - index.js
# - frontend-package.json (rename to package.json)
# - public-index.html (save as public/index.html)

# Create public folder
mkdir public

# Move the HTML file
mv public-index.html public/index.html

# Install dependencies
npm install

# Start frontend
npm start
```

**Expected output:**
```
Compiled successfully!
You can now view certification-platform-frontend in the browser.
http://localhost:3000
```

---

## ✅ Verify Installation

1. **Open browser:** http://localhost:3000
2. **Create account:**
   - Click "Don't have an account? Register"
   - Fill in details
   - Click Register
3. **Login:**
   - Use your email and password
   - Click Login
4. **See Dashboard:**
   - You should see certification options
   - Status: "Not Started"

---

## 📧 Email Configuration

### For Gmail:
1. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
2. Select "Mail" and "Windows Computer"
3. Copy the 16-character password
4. Paste in `.env` as `EMAIL_PASSWORD`

### For Office 365:
```
EMAIL_HOST=smtp.office365.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@company.com
EMAIL_PASSWORD=your-password
```

### For SendGrid:
```
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=apikey
EMAIL_PASSWORD=your-sendgrid-api-key
```

---

## 🎯 Adding Your Questions

Edit the `questions` object in `server.js` (around line 235):

```javascript
const questions = {
  downloads: [
    {
      question: 'Your question here?',
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correct: 'Option C'
    },
    // Add more questions...
  ],
  uds_plg: [
    // Your UDS/PLG questions
  ]
};
```

Then restart the server.

---

## 🚀 Stop & Restart

### To stop servers:
```bash
# Press Ctrl+C in both terminal windows
```

### To restart:
```bash
# Terminal 1 (Backend)
cd cert-platform-backend
npm start

# Terminal 2 (Frontend)
cd cert-platform-frontend
npm start
```

---

## ❌ Troubleshooting

| Problem | Solution |
|---------|----------|
| **Port 5000 already in use** | Change `PORT=5001` in .env |
| **Port 3000 already in use** | Set different port: `PORT=3001 npm start` |
| **"Cannot find module"** | Run `npm install` again |
| **Email not sending** | Check .env configuration and SMTP credentials |
| **Login fails** | Make sure backend is running on port 5000 |
| **"CORS error"** | Ensure API_URL in App.jsx points to http://localhost:5000 |

---

## 📊 Test a Quiz

1. **Login** to the platform
2. **Click** "Start Exam" on any certification
3. **Answer** all questions
4. **Click** "Submit Quiz"
5. **Check email** - Results sent to CC_EMAIL
6. **View results** on platform

---

## 📁 File Structure

```
cert-platform-backend/
├── server.js                 # Main backend server
├── package.json              # Dependencies
├── .env                      # Configuration (create this)
└── certifications.db         # Database (auto-created)

cert-platform-frontend/
├── public/
│   └── index.html           # HTML entry point
├── src/
│   ├── App.jsx              # Main component
│   ├── App.css              # Styling
│   └── index.js             # React entry point
└── package.json             # Dependencies
```

---

## 🔒 Security Notes

- Change `JWT_SECRET` in .env to a random value
- Don't commit .env file to git
- Use strong passwords for user accounts
- In production, use HTTPS
- Regularly backup certifications.db

---

## 📞 Need Help?

Check the detailed `SETUP_GUIDE.md` for:
- Production deployment
- Database management
- API endpoints
- Email troubleshooting
- Advanced customization

---

**Ready to go!** 🎉

Your certification platform is now running at **http://localhost:3000**
