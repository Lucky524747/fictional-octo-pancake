
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and serve static files
app.use(cors());
app.use(express.static('.'));

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Proxy route
app.use('/proxy/:encodedUrl', (req, res, next) => {
  try {
    const targetUrl = decodeURIComponent(req.params.encodedUrl);

    // Validate URL
    const url = new URL(targetUrl);
    if (!['http:', 'https:'].includes(url.protocol)) {
      return res.status(400).send('Invalid URL protocol');
    }

    // Create proxy middleware dynamically
    const proxy = createProxyMiddleware({
      target: targetUrl,
      changeOrigin: true,
      selfHandleResponse: false,
      onError: (err, req, res) => {
        console.error('Proxy error:', err.message);
        res.status(502).send('Proxy error: Unable to fetch the requested page');
      },
      onProxyReq: (proxyReq, req, res) => {
        // Remove forwarding headers for privacy
        proxyReq.removeHeader('x-forwarded-for');
        proxyReq.removeHeader('x-forwarded-host');
        proxyReq.removeHeader('x-forwarded-proto');
      },
      onProxyRes: (proxyRes, req, res) => {
        // Remove security headers that block iframe embedding
        delete proxyRes.headers['x-frame-options'];
        delete proxyRes.headers['content-security-policy'];
        delete proxyRes.headers['x-content-type-options'];
      }
    });

    return proxy(req, res, next);
  } catch (error) {
    console.error('URL parsing error:', error.message);
    return res.status(400).send('Invalid URL format');
  }
});

// Handle 404s
app.use('*', (req, res) => {
  res.status(404).send('Page not found');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`EduProxy server running on port ${PORT}`);
  console.log(`Access your proxy at: http://localhost:${PORT}`);
});
