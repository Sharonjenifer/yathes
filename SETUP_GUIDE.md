# Internal Certification Platform - Setup Guide

## Overview
This is a complete internal certification platform for multiple processes. It includes:
- ✅ User authentication with JWT tokens
- ✅ Multiple certifications (Downloads, UDS/PLG)
- ✅ 20+ questions per certification
- ✅ 90% pass threshold
- ✅ 12-hour cooldown for failed attempts
- ✅ Email notifications with results and remarks
- ✅ User dashboard with certification status
- ✅ Progress tracking and attempt history

---

## System Requirements

- **Node.js**: v14 or higher
- **npm**: v6 or higher
- **Email Service**: SMTP-compatible email (Gmail, Office 365, SendGrid, etc.)
- **Server OS**: Linux, macOS, or Windows Server

---

## Installation & Setup

### Step 1: Prepare Backend Directory

```bash
# Create a project directory
mkdir certification-platform
cd certification-platform

# Copy the backend files
# - server.js (main backend server)
# - backend-package.json (rename to package.json)
```

### Step 2: Install Backend Dependencies

```bash
# From the backend directory
npm install
```

### Step 3: Create Environment File

Create a `.env` file in the backend directory:

```
# Server Configuration
PORT=5000
JWT_SECRET=your-secret-key-change-this-in-production

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password

# CC Email Recipient
CC_EMAIL=yatheswar.ramesh@arcadia.com
```

#### Email Setup Examples:

**Gmail:**
- HOST: smtp.gmail.com
- PORT: 587
- SECURE: false
- PASSWORD: Generate an app-specific password (not your Gmail password)
  - Go to myaccount.google.com/apppasswords
  - Select Mail and Windows Computer
  - Copy the 16-character password

**Office 365:**
- HOST: smtp.office365.com
- PORT: 587
- SECURE: false
- PASSWORD: Your Office 365 password

**SendGrid:**
- HOST: smtp.sendgrid.net
- PORT: 587
- SECURE: false
- USER: apikey
- PASSWORD: Your SendGrid API key

### Step 4: Prepare Frontend Directory

```bash
# In a separate directory (or subfolder)
mkdir certification-platform-frontend
cd certification-platform-frontend

# Copy the React files:
# - App.jsx
# - App.css

# Create package.json with the content shown in frontend-package.json
```

### Step 5: Install Frontend Dependencies

```bash
npm install
```

### Step 6: Start the Backend Server

```bash
# From the backend directory
npm start

# Expected output:
# Server running on port 5000
```

### Step 7: Start the Frontend Development Server

```bash
# From the frontend directory
npm start

# This will open http://localhost:3000 in your browser
```

---

## Adding Your Questions

### Method 1: Direct Database (Recommended for Production)

Questions are auto-loaded from the database. To add your custom questions:

1. Start the server and access the init endpoint once:
   ```
   POST http://localhost:5000/api/init-certifications
   ```

2. Edit the `questions` object in `server.js` (lines ~235-260) with your actual questions:

```javascript
const questions = {
  downloads: [
    {
      question: 'What is full form of CPA',
      options: [
        'Customer Provider Accountnumber',
        'Customer Procurer Account Holder',
        'Client Provider Account',
        'Customer Provider Access number'
      ],
      correct: 'Customer Provider Access number'
    },
    // Add more questions...
  ],
  uds_plg: [
    {
      question: 'KW/KWH Energy unit will be used for what service type?',
      options: ['Water', 'Sewer', 'Natural Gas', 'Electricity'],
      correct: 'Electricity'
    },
    // Add more questions...
  ]
};
```

### Method 2: Upload from CSV/Excel

To add questions via CSV file:

1. Prepare a CSV file with columns:
   ```
   certification,question,optionA,optionB,optionC,optionD,correctAnswer
   downloads,What is full form of CPA,Customer Provider Accountnumber,Customer Procurer Account Holder,Client Provider Account,Customer Provider Access number,Customer Provider Access number
   ```

2. Create an API endpoint in `server.js` to parse and insert from CSV (we can provide this if needed)

---

## User Management

### Create Your First User

1. Open the application at http://localhost:3000
2. Click "Don't have an account? Register"
3. Fill in:
   - Full Name: Your name
   - Email: your-email@company.com
   - Password: Choose a strong password
4. Click Register
5. Login with your credentials

### Assign Users to Certifications

All registered users can access all certifications. There's no role-based assignment—everyone takes the same exams. To restrict access:

1. Add an `allowed_domains` field to the users table
2. Check domain during login (e.g., only @company.com emails)

---

## Email Configuration & Testing

### Test Email Configuration

```javascript
// Add this endpoint to server.js to test email:
app.get('/api/test-email', async (req, res) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: 'test@example.com',
      subject: 'Test Email',
      text: 'Email configuration is working!'
    });
    res.json({ message: 'Test email sent' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

Then visit: `http://localhost:5000/api/test-email`

---

## Production Deployment

### Option 1: Deploy on Company Server (Linux)

#### 1. Install Node.js (if not already installed):
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

#### 2. Clone or copy your application:
```bash
cd /var/www/
git clone <your-repo-url> certification-platform
cd certification-platform
npm install
```

#### 3. Create a systemd service file:
```bash
# /etc/systemd/system/certification-platform.service
[Unit]
Description=Certification Platform
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/certification-platform
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=10
Environment="NODE_ENV=production"
EnvironmentFile=/var/www/certification-platform/.env

[Install]
WantedBy=multi-user.target
```

#### 4. Start the service:
```bash
sudo systemctl daemon-reload
sudo systemctl enable certification-platform
sudo systemctl start certification-platform
```

#### 5. Configure Nginx Reverse Proxy:
```nginx
server {
    listen 80;
    server_name certification.company.com;

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Option 2: Using Docker

Create a `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY backend-package.json package.json
RUN npm install

COPY server.js .
COPY .env .

EXPOSE 5000

CMD ["node", "server.js"]
```

Build and run:
```bash
docker build -t certification-platform .
docker run -d -p 5000:5000 --env-file .env certification-platform
```

---

## Database Management

### View Quiz Attempts
```bash
sqlite3 certifications.db "SELECT * FROM attempts;"
```

### Reset All Data
```bash
rm certifications.db
# Restart server to recreate the database
```

### Backup Database
```bash
cp certifications.db certifications-backup.db
```

---

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - Login user

### Certifications
- `GET /api/certifications` - List all certifications
- `GET /api/certifications/:certId/status` - Check user's certification status
- `GET /api/certifications/:certId/questions` - Get quiz questions
- `POST /api/certifications/:certId/submit` - Submit quiz answers

### Dashboard
- `GET /api/dashboard` - Get user's overall certification status

---

## Troubleshooting

### Email Not Sending
1. Check `.env` file is correctly configured
2. Verify EMAIL_USER and EMAIL_PASSWORD are correct
3. For Gmail: Ensure app-specific password is used (not Gmail password)
4. Check firewall allows outbound SMTP (port 587)

### Users Can't Login
1. Verify user was registered successfully
2. Check password is correct (case-sensitive)
3. Clear browser cache and localStorage
4. Check server is running on port 5000

### Questions Not Showing
1. Ensure server.js has your questions in the `questions` object
2. Call `POST /api/init-certifications` to initialize data
3. Check database: `sqlite3 certifications.db "SELECT * FROM questions;"`

### CORS Errors
1. Ensure frontend is running on http://localhost:3000
2. Verify backend API_URL in App.jsx matches your server (line ~6)
3. Check CORS is enabled in server.js (cors package is imported)

---

## Security Notes

### For Production:
1. Change `JWT_SECRET` in `.env` to a random, strong value
2. Use HTTPS (SSL certificate from Let's Encrypt)
3. Set strong passwords for all user accounts
4. Regularly backup the `certifications.db` file
5. Keep Node.js and npm packages updated
6. Consider adding rate limiting to login endpoint
7. Use environment variables for all sensitive data

### Database Security:
- SQLite is fine for small deployments
- For larger scale, migrate to PostgreSQL or MySQL
- Implement database backups
- Restrict file access to the application

---

## Customization

### Change Pass Threshold
Edit `server.js` line 60:
```javascript
const PASS_PERCENTAGE = 90; // Change to your desired percentage
```

### Change Cooldown Period
Edit `server.js` line 61:
```javascript
const COOLDOWN_HOURS = 12; // Change to your desired hours
```

### Modify Email Template
Edit `server.js` function `sendResultsEmail()` (lines ~78-105)

### Add More Certifications
1. Add new entry in the `certifications` array
2. Add questions in the `questions` object
3. Restart server

---

## Support & Updates

For issues or feature requests, refer to the code comments in:
- `server.js` - Backend logic
- `App.jsx` - Frontend components
- `App.css` - Styling

For email-related issues, test with:
```bash
# Use nodemailer verification
npm list nodemailer
```

---

## License
Internal Use Only

---

**Last Updated**: June 2026
**Version**: 1.0.0
