const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const app = express();
const authRoutes = require('./routes/authRoutes');
const movieRoutes = require('./routes/movieRoutes');

app.disable('x-powered-by');

app.use(cors());
app.use(express.json());

const cspConfig = {
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdnjs.cloudflare.com'], // Removed 'unsafe-eval'
    styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    imgSrc: ["'self'", 'data:', 'blob:', 'http://localhost:5000'], // Removed '*'
    fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
    connectSrc: ["'self'", 'http://localhost:5000'], // Removed wildcard on ws://
    frameAncestors: ["'none'"],
    formAction: ["'self'"],
    objectSrc: ["'none'"],
    baseUri: ["'self'"],
    upgradeInsecureRequests: [],
    workerSrc: ["'self'", 'blob:'],
    manifestSrc: ["'self'"],
    reportUri: '/csp-report',
    reportTo: 'csp-endpoint'
  },
  reportOnly: false
};

// Custom middleware to set legacy CSP headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Security-Policy', generateLegacyCSPString(cspConfig.directives));
  res.setHeader('X-WebKit-CSP', generateLegacyCSPString(cspConfig.directives));
  next();
});

// Function to generate legacy CSP string
function generateLegacyCSPString(directives) {
  return Object.entries(directives)
    .filter(([key]) => key !== 'reportTo') // Skip reportTo for legacy browsers
    .map(([key, value]) => {
      const directiveKey = key.replace(/[A-Z]/g, m => `-${m.toLowerCase()}`);
      if (Array.isArray(value)) {
        return `${directiveKey} ${value.join(' ')}`;
      }
      return directiveKey;
    })
    .join('; ');
}

app.use(
  helmet({
    contentSecurityPolicy: cspConfig,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
    frameguard: {
      action: 'deny'
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    },
    hidePoweredBy: true
  })
);

// CSP Report endpoint configuration
app.post('/csp-report', express.json({ type: ['application/csp-report', 'application/json'] }), (req, res) => {
  const reportData = req.body['csp-report'] || req.body;
  console.log('CSP Violation:', reportData);
  res.status(204).end();
});

// Report-To header configuration
const reportToHeader = {
  group: 'csp-endpoint',
  max_age: 10886400,
  endpoints: [
    { url: '/csp-report' }
  ]
};

const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  'Report-To': JSON.stringify(reportToHeader)
};

app.use((req, res, next) => {
  res.set(securityHeaders);
  next();
});

app.use('/uploads', (req, res, next) => {
  res.set(securityHeaders);
  next();
}, express.static('uploads', {
  setHeaders: (res, path) => {
    res.set(securityHeaders);
  }
}));

if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.header('x-forwarded-proto') !== 'https') {
      res.redirect(`https://${req.header('host')}${req.url}`);
    } else {
      next();
    }
  });
}

mongoose.connect(process.env.MONGODB_URI, { 
  useNewUrlParser: true, 
  useUnifiedTopology: true 
})
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB connection error:', err));

app.use('/api/auth', authRoutes);
app.use('/api/movies', movieRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));