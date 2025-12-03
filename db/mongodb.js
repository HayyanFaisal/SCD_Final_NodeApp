const mongoose = require('mongoose');

require('dotenv').config();  // Load .env file


// Try to load Record model, but handle if mongoose fails
let Record;
try {
  Record = require('../models/Record');
} catch (error) {
  console.log('⚠️  Could not load Record model:', error.message);
}

class MongoDB {
  constructor() {
    this.connected = false;
  }

  async connect() {
    try {
      // Check Node.js version
      const nodeVersion = process.version;
      console.log(`Node.js version: ${nodeVersion}`);
      
      const uri = process.env.MONGODB_URI;
      
      if (!uri) {
        console.log('⚠️  MONGODB_URI not found in .env file');
        console.log('⚠️  Using file-based storage');
        return false;
      }
      
      console.log('🔗 Attempting to connect to MongoDB Atlas...');
      
      // Use simpler connection options for older mongoose
      await mongoose.connect(uri);
      
      this.connected = true;
      console.log('✅ Connected to MongoDB Atlas successfully!');
      return true;
    } catch (error) {
      console.error('❌ MongoDB connection error:', error.message);
      console.log('⚠️  Using file-based storage as fallback');
      return false;
    }
  }

  async migrateFromFile(fileDB) {
    if (!this.connected || !Record) return false;
    
    try {
      const count = await Record.countDocuments();
      
      if (count === 0) {
        console.log('📦 Migrating existing data to MongoDB Atlas...');
        const data = fileDB.readDB();
        
        let migratedCount = 0;
        for (const record of data) {
          try {
            const newRecord = new Record({
              id: record.id,
              name: record.name,
              value: record.value,
              created: record.created ? new Date(record.created) : new Date()
            });
            await newRecord.save();
            migratedCount++;
          } catch (err) {
            // Skip errors
          }
        }
        console.log(`✅ Successfully migrated ${migratedCount} records`);
      }
      return true;
    } catch (error) {
      console.error('❌ Migration error:', error.message);
      return false;
    }
  }
}

module.exports = new MongoDB();
