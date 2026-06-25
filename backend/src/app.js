const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const authRoutes = require('./routes/auth.routes');
const inspectionRoutes = require('./routes/inspection.routes');
const { errorMiddleware } = require('./middleware/error.middleware');

const app = express();

const uploadDir = process.env.UPLOAD_DIR || 'uploads';
fs.mkdirSync(uploadDir, { recursive: true });

app.use(cors({
  origin:
    process.env.NODE_ENV === 'development'
      ? true
      : process.env.CORS_ORIGIN || '*',
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(path.resolve(uploadDir)));

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'OK' });
});

app.use('/api/auth', authRoutes);
app.use('/api/employees', require('./routes/employee.routes'));
app.use('/api/inspections', inspectionRoutes);

app.use(errorMiddleware);

module.exports = app;
