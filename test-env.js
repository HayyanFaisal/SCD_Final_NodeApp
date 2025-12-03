require('dotenv').config();
console.log('=== Testing .env File ===');
console.log('MONGODB_URI exists:', !!process.env.MONGODB_URI);
if (process.env.MONGODB_URI) {
  const uri = process.env.MONGODB_URI;
  // Hide password for display
  const displayUri = uri.replace(/:[^:]*@/, ':****@');
  console.log('Connection string:', displayUri);
  
  // Check if password has @ symbol
  const passwordMatch = uri.match(/:\/\/([^:]+):([^@]+)@/);
  if (passwordMatch) {
    console.log('Username:', passwordMatch[1]);
    console.log('Password length:', passwordMatch[2].length);
    console.log('Password contains @:', passwordMatch[2].includes('@'));
    console.log('Password contains %40:', passwordMatch[2].includes('%40'));
  }
}
console.log('========================');
