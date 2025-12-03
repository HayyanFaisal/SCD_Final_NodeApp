const mongoose = require('mongoose');
const Record = require('../models/Record');

class MongoDB {
  constructor() {
    this.connected = false;
  }

  async connect() {
    try {
      // HARDCODED CONNECTION STRING (Step 1)
      const uri = 'mongodb://localhost:27017/nodevault';
      
      await mongoose.connect(uri, {
        useNewUrlParser: true,
        useUnifiedTopology: true
      });
      this.connected = true;
      console.log('✅ Connected to MongoDB');
      return true;
    } catch (error) {
      console.error('❌ MongoDB connection error:', error.message);
      console.log('⚠️  Using file-based storage (MongoDB not available)');
      return false;
    }
  }

  async migrateFromFile(fileDB) {
    try {
      const count = await Record.countDocuments();
      
      if (count === 0) {
        console.log('Migrating data from file to MongoDB...');
        const data = fileDB.readDB();
        
        for (const record of data) {
          const newRecord = new Record({
            id: record.id,
            name: record.name,
            value: record.value,
            created: record.created ? new Date(record.created) : new Date(parseInt(record.id))
          });
          await newRecord.save();
        }
        console.log(`✅ Migrated ${data.length} records to MongoDB`);
      }
      return true;
    } catch (error) {
      console.error('Error during data migration:', error.message);
      return false;
    }
  }

  // Add MongoDB CRUD operations
  async addRecordMongo(recordData) {
    const record = new Record({
      id: recordData.id,
      name: recordData.name,
      value: recordData.value,
      created: new Date(recordData.created)
    });
    return await record.save();
  }

  async listRecordsMongo() {
    return await Record.find().sort({ id: 1 });
  }

  async searchRecordsMongo(keyword) {
    return await Record.find({
      $or: [
        { name: { $regex: keyword, $options: 'i' } },
        { value: { $regex: keyword, $options: 'i' } }
      ]
    });
  }
}

module.exports = new MongoDB();
