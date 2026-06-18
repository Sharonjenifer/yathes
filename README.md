# 🎓 Internal Certification Platform

A complete web-based certification system for tracking and managing employee certifications across multiple processes. Perfect for internal training and compliance tracking.

## ✨ Features

### Core Features
- ✅ **Multiple Certifications** - Support for Downloads, UDS/PLG, and more
- ✅ **User Authentication** - Secure login and registration system
- ✅ **Quiz System** - 20+ customizable multiple-choice questions per certification
- ✅ **Smart Scoring** - Automatic calculation with 90% pass threshold
- ✅ **Cooldown Period** - 12-hour mandatory waiting period before retakes for failed attempts
- ✅ **Email Notifications** - Automatic results sent via email with remarks
- ✅ **Progress Tracking** - Complete attempt history and certification status
- ✅ **Dashboard** - Clean interface showing all certifications and status

### User Experience
- 🎨 Modern, responsive design (works on desktop, tablet, mobile)
- 📊 Real-time progress indicators
- 🔔 Email notifications with detailed remarks
- 💾 Persistent storage of attempt history
- 🔐 Secure authentication with JWT tokens

### Administration
- 📈 Easy question management
- 👥 Unlimited user registration
- 💾 SQLite database (easy backup and migration)
- ⚙️ Configurable thresholds and timings
- 📧 Email integration with any SMTP provider

---

## 📋 Quick Overview

### What You Get

```
certification-platform/
├── Backend (Node.js + Express)
│   ├── User authentication
│   ├── Quiz management
│   ├── Scoring & cooldown logic
│   ├── Email notifications
│   └── SQLite database
│
└── Frontend (React)
    ├── Login/Register
    ├── Dashboard
    ├── Quiz interface
    ├── Results display
    └── Responsive design
```

### Certifications Included

1. **Downloads Certification**
   - Focus on CPA and related topics
   - ~5-20 questions (customizable)

2. **UDS/PLG Certification**
   - Utility Data System and Process Linking Gateway
   - ~5-20 questions (customizable)

3. **PLUG Certification**
   - Service provisioning and implementation
   - ~5-20 questions (customizable)

---

## 🚀 Getting Started

### Minimum Requirements
- Node.js 14+
- npm 6+
- Email account (Gmail, Office 365, SendGrid, etc.)
- Company server or cloud hosting

### Start in 5 Minutes
See **QUICK_START.md** for immediate installation.

### Detailed Setup
See **SETUP_GUIDE.md** for comprehensive configuration.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│               Frontend (React)                          │
│  ┌──────────────┐  ┌──────────┐  ┌───────────────┐   │
│  │   Login      │  │ Dashboard │  │ Quiz/Results  │   │
│  └──────────────┘  └──────────┘  └───────────────┘   │
└─────────────────────────────────────────────────────────┘
                        │
                   HTTP/HTTPS
                        │
┌─────────────────────────────────────────────────────────┐
│               Backend (Express.js)                      │
│  ┌────────────────┐  ┌─────────────┐  ┌───────────┐  │
│  │ Authentication │  │ Quiz Engine │  │   Email   │  │
│  │     (JWT)      │  │  & Scoring  │  │  Service  │  │
│  └────────────────┘  └─────────────┘  └───────────┘  │
└─────────────────────────────────────────────────────────┘
                        │
                   SQLite DB
                        │
            [certifications.db]
```

---

## 📚 Documentation

### For Quick Setup
→ **QUICK_START.md** - Get running in 5 minutes

### For Production Deployment
→ **SETUP_GUIDE.md** - Complete setup with email config, deployment options, troubleshooting

### For Adding Questions
→ **sample-questions.csv** - Template for your questions

### For API Integration
→ **server.js** - RESTful API documentation (in comments)

---

## 💻 Technology Stack

### Backend
- **Framework**: Express.js
- **Database**: SQLite3
- **Authentication**: JWT (JSON Web Tokens)
- **Password**: bcrypt (hashed storage)
- **Email**: Nodemailer (SMTP)
- **Language**: Node.js (JavaScript)

### Frontend
- **Framework**: React 18
- **Styling**: CSS3 with modern design patterns
- **HTTP**: Fetch API
- **Storage**: Browser localStorage
- **Language**: JavaScript (JSX)

---

## 🔑 Key Files

| File | Purpose |
|------|---------|
| `server.js` | Main backend server with all APIs |
| `App.jsx` | React main component |
| `App.css` | Complete styling |
| `package.json` | Dependencies (both backend and frontend) |
| `.env` | Configuration and secrets (create yourself) |
| `certifications.db` | SQLite database (auto-created) |

---

## ⚙️ Configuration

### Essential Settings (in `.env`)

```
# Server
PORT=5000                          # Backend port
JWT_SECRET=your-secret-key        # Change in production

# Email
EMAIL_HOST=smtp.gmail.com         # SMTP server
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com   # Sender email
EMAIL_PASSWORD=app-password       # App-specific password
CC_EMAIL=recipient@company.com    # Results recipient

# Node
NODE_ENV=development              # or "production"
```

### Customizable Logic (in `server.js`)

```javascript
const PASS_PERCENTAGE = 90;        // Pass threshold
const COOLDOWN_HOURS = 12;         // Hours before retake allowed
```

---

## 📊 Usage Flow

### For Employees

1. **Register/Login**
   - Create account with email
   - Set strong password

2. **View Certifications**
   - See all available certifications
   - Check current status and scores

3. **Take Exam**
   - Answer 20+ questions
   - Submit answers
   - Receive immediate results

4. **Review Results**
   - See pass/fail status
   - Get detailed remarks
   - Check email for formal notification

5. **Retake (if needed)**
   - Wait 12 hours if failed
   - Retake exam
   - Achieve certification

### For Administrators

1. **Add Questions**
   - Edit `server.js` questions object
   - Or use CSV import (guide in SETUP_GUIDE.md)

2. **Monitor Results**
   - Access SQLite database
   - Query attempts table
   - Generate reports

3. **Manage Users**
   - Register admin account
   - Create bulk user accounts (script available)

4. **Configuration**
   - Adjust pass threshold
   - Change cooldown period
   - Modify email template

---

## 🔒 Security Features

- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ Environment variable protection
- ✅ CORS enabled for secure requests
- ✅ Input validation on all endpoints
- ✅ Error handling without exposing internals

### Production Checklist
- [ ] Change JWT_SECRET to random value
- [ ] Use HTTPS/SSL certificates
- [ ] Set NODE_ENV=production
- [ ] Enable database backups
- [ ] Use strong email passwords
- [ ] Implement rate limiting
- [ ] Keep dependencies updated

---

## 📧 Email Configuration Examples

### Gmail
```
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=generated-app-password
```
👉 Get app password: [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)

### Office 365
```
EMAIL_HOST=smtp.office365.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@company.com
EMAIL_PASSWORD=your-password
```

### SendGrid
```
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=apikey
EMAIL_PASSWORD=your-sendgrid-api-key
```

---

## 🐛 Troubleshooting

### Common Issues

**"Port 5000 already in use"**
- Change PORT in .env
- Or kill process: `lsof -ti:5000 | xargs kill -9`

**"Cannot find module"**
- Run `npm install` in both directories
- Check Node.js version: `node -v` (14+ required)

**"Email not sending"**
- Verify .env configuration
- Test with: `curl http://localhost:5000/api/test-email`
- Check SMTP credentials
- Allow less secure apps (Gmail): myaccount.google.com/security

**"Login fails"**
- Ensure backend running on 5000
- Check network connectivity
- Clear browser cache
- Verify user was registered

**"CORS/network errors"**
- Check API_URL in App.jsx
- Ensure backend CORS enabled
- Check firewall settings

---

## 📈 Scaling & Performance

### For 100-1000 users:
- Current SQLite is sufficient
- No special optimization needed

### For 1000+ users:
- Migrate to PostgreSQL or MySQL
- Add caching layer (Redis)
- Implement load balancing
- Use PM2 for process management

---

## 🔄 Backup & Maintenance

### Daily Backup
```bash
cp certifications.db certifications-backup-$(date +%Y%m%d).db
```

### Database Maintenance
```bash
# Check database integrity
sqlite3 certifications.db "PRAGMA integrity_check;"

# Vacuum (optimize size)
sqlite3 certifications.db "VACUUM;"
```

### Logs
```bash
# View server logs
# For development: check terminal output
# For production: configure log file in server.js
```

---

## 📞 Support Resources

- **Installation Issues**: See QUICK_START.md
- **Configuration Help**: See SETUP_GUIDE.md
- **Adding Content**: See sample-questions.csv
- **API Documentation**: Check server.js comments
- **Frontend Issues**: Check App.jsx comments

---

## 📝 License

**Internal Use Only**

This platform is proprietary and intended for internal use only. Do not distribute without authorization.

---

## 🎉 Success Metrics

Track these metrics to measure platform effectiveness:

- Total users registered
- Certifications completed
- Pass rate percentage
- Average attempts per user
- Time to certification
- User satisfaction
- Email delivery success rate

---

## 🔮 Future Enhancements

Potential additions:
- [ ] Admin dashboard with analytics
- [ ] Bulk user import from CSV
- [ ] Certificate generation (PDF)
- [ ] Multiple email templates
- [ ] Customizable branding
- [ ] Mobile app
- [ ] API rate limiting
- [ ] Two-factor authentication
- [ ] User roles and permissions
- [ ] Certification expiry dates

---

**Version**: 1.0.0  
**Last Updated**: June 2026  
**Status**: Production Ready ✅

---

## Getting Help

1. **Quick issues**: Check QUICK_START.md
2. **Setup help**: Follow SETUP_GUIDE.md step by step
3. **Questions**: Review code comments in server.js and App.jsx
4. **Email**: Refer to email configuration section above

**Ready to launch?** → Start with QUICK_START.md! 🚀
