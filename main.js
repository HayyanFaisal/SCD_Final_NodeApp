require('dotenv').config();
const db = require('./db');

console.log('='.repeat(60));
console.log('🚀 NodeVault - Production Container');
console.log('🌐 Environment:', process.env.NODE_ENV || 'development');
console.log('🔗 MongoDB:', process.env.MONGODB_URI ? 'Configured' : 'Not configured');
console.log('='.repeat(60));

// Show initial status
console.log('\n📊 Initial Status:');
const records = db.listRecords();
console.log(`   Records in vault: ${records.length}`);

// Show MongoDB status
if (process.env.MONGODB_URI) {
  const safeUri = process.env.MONGODB_URI.replace(/Hayyan%40123/, '*******');
  console.log(`   MongoDB URI: ${safeUri}`);
}

console.log('\n✅ Container is running and ready');
console.log('💓 Health check endpoint available');

// Create a simple HTTP server for health checks
const http = require('http');
const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      records: db.listRecords().length,
      mongoConfigured: !!process.env.MONGODB_URI
    }));
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(3000, () => {
  console.log(`🌐 Health check server running on port 3000`);
  console.log('   Access: http://localhost:3000/health');
});

// Keep process running
console.log('\n' + '='.repeat(60));
console.log('📦 Container will run until stopped');
console.log('👋 Use Ctrl+C or docker stop to terminate');
console.log('='.repeat(60));
