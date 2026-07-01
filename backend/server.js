const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

const allowedOrigins = process.env.ALLOWED_ORIGINS 
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:8085', 'http://localhost:8086', 'http://localhost:3001'];

const isAllowAll = allowedOrigins.includes('*');

app.use(cors({
  origin: function(origin, callback) {
    if (!origin || isAllowAll || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const { authenticateToken } = require('./middleware/auth');
const { csrfProtection } = require('./middleware/csrf');
const authRouter = require('./routes/auth');
const coursesRouter = require('./routes/courses');
const assignmentsRouter = require('./routes/assignments');
const examsRouter = require('./routes/exams');
const settingsRouter = require('./routes/settings');
const syncRouter = require('./routes/sync');
const billsRouter = require('./routes/bills');
const budgetsRouter = require('./routes/budgets');

app.get('/api/auth/me', authenticateToken, (req, res) => {
  res.status(200).json({ user: req.user });
});
app.put('/api/auth/me', authenticateToken, authRouter);
app.post('/api/auth/change-password', authenticateToken, authRouter);
app.use('/api/auth', authRouter);

app.use('/api/courses', authenticateToken, csrfProtection, coursesRouter);
app.use('/api/assignments', authenticateToken, csrfProtection, assignmentsRouter);
app.use('/api/exams', authenticateToken, csrfProtection, examsRouter);
app.use('/api/settings', authenticateToken, csrfProtection, settingsRouter);
app.use('/api/sync', authenticateToken, csrfProtection, syncRouter);
app.use('/api/bills', authenticateToken, csrfProtection, billsRouter);
app.use('/api/budgets', authenticateToken, csrfProtection, budgetsRouter);

app.use('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(express.static(path.join(__dirname, '../dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});

module.exports = app;