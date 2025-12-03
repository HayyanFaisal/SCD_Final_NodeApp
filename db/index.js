const fileDB = require('./file');
const recordUtils = require('./record');
const vaultEvents = require('../events');

//Create Backup
function createBackup(data) {
  const now = new Date();
  const timestamp = now.toISOString()
    .replace(/:/g, '-')
    .replace(/\..+/, '');
  
  const backupDir = path.join(__dirname, '..', 'backups');
  
  // Create backups directory if it doesn't exist
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }
  
  const backupFileName = `backup_${timestamp}.json`;
  const backupFilePath = path.join(backupDir, backupFileName);
  
  try {
    const backupData = {
      metadata: {
        backupDate: now.toISOString(),
        totalRecords: data.length,
        sourceFile: 'data/vault.json'
      },
      data: data
    };
    
    fs.writeFileSync(backupFilePath, JSON.stringify(backupData, null, 2));
    console.log(`📁 Backup created: ${backupFileName}`);
    return true;
  } catch (error) {
    console.error('❌ Error creating backup:', error.message);
    return false;
  }
}

function addRecord({ name, value }) {
  recordUtils.validateRecord({ name, value });
  const data = fileDB.readDB();
  const newRecord = { id: recordUtils.generateId(), name, value, created: new Date().ISOString() };
  data.push(newRecord);
  fileDB.writeDB(data);
  vaultEvents.emit('recordAdded', newRecord);
  //Backup
  createBackup(data);
  return newRecord;
}

function listRecords() {
  return fileDB.readDB();
}

function updateRecord(id, newName, newValue) {
  const data = fileDB.readDB();
  const record = data.find(r => r.id === id);
  if (!record) return null;
  record.name = newName;
  record.value = newValue;
  fileDB.writeDB(data);
  vaultEvents.emit('recordUpdated', record);
  //Backup
  createBackup(data);
  return record;
}

function deleteRecord(id) {
  let data = fileDB.readDB();
  const record = data.find(r => r.id === id);
  if (!record) return null;
  data = data.filter(r => r.id !== id);
  fileDB.writeDB(data);
  vaultEvents.emit('recordDeleted', record);
  //Backup
  createBackup(data);
  return record;
}
//========================================================================================================
/*Added Search Function*/
function searchRecords(keyword) {
  const data = fileDB.readDB();
  if (!keyword || keyword.trim() === '') return [];
  
  const searchTerm = keyword.toLowerCase().trim();
  return data.filter(record => {
    return (
      (record.id && record.id.toString().toLowerCase().includes(searchTerm)) ||
      (record.name && record.name.toLowerCase().includes(searchTerm)) ||
      (record.value && record.value.toString().toLowerCase().includes(searchTerm))
    );
  });
}
//Sort Records
function sortRecords(option) {
  const data = fileDB.readDB();
  const sorted = [...data]; // Create a copy
  
  switch(option) {
    case '1': // Name Ascending
      return sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    case '2': // Name Descending
      return sorted.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
    case '3': // ID Ascending
      return sorted.sort((a, b) => a.id - b.id);
    case '4': // ID Descending
      return sorted.sort((a, b) => b.id - a.id);
    default:
      return data;
  }
}
//Export Function
const fs = require('fs');
const path = require('path');

function exportData() {
  const data = fileDB.readDB();
  const now = new Date();
  const timestamp = now.toISOString().replace(/T/, ' ').replace(/\..+/, '');
  
  const header = `=== NodeVault Data Export ===\n`;
  const info = `Export Date: ${timestamp}\n`;
  const total = `Total Records: ${data.length}\n`;
  const separator = '='.repeat(40) + '\n\n';
  
  let body = '';
  data.forEach((record, index) => {
    body += `${index + 1}. ID: ${record.id}\n`;
    body += `   Name: ${record.name}\n`;
    body += `   Value: ${record.value}\n`;
    body += `   ${'-'.repeat(30)}\n`;
  });
  
  const exportContent = header + info + total + separator + body;
  
  try {
    fs.writeFileSync('export.txt', exportContent);
    console.log('\n Data exported successfully to export.txt');
    console.log(` Total records exported: ${data.length}`);
    return true;
  } catch (error) {
    console.error('\n Error exporting data:', error.message);
    return false;
  }
}
//View Statistics
function viewVaultStats() {
  const data = fileDB.readDB();
  const vaultFilePath = path.join(__dirname, '..', 'data', 'vault.json');
  
  console.log('\n' + '='.repeat(40));
  console.log('VAULT STATISTICS');
  console.log('='.repeat(40));
  
  // Total records
  console.log(`Total Records: ${data.length}`);
  
  // Last modified time of vault file
  try {
    const stats = fs.statSync(vaultFilePath);
    const lastModified = new Date(stats.mtime);
    console.log(`Last Modified: ${lastModified.toLocaleString()}`);
  } catch (error) {
    console.log('Last Modified: Unable to determine');
  }
  
  // Longest name
  if (data.length > 0) {
    let longestNameRecord = data[0];
    
    data.forEach(record => {
      if ((record.name || '').length > (longestNameRecord.name || '').length) {
        longestNameRecord = record;
      }
    });
    
    console.log(`Longest Name: ${longestNameRecord.name} (${longestNameRecord.name.length} characters)`);
    
    // Earliest and latest records (by ID, since ID is timestamp)
    const sortedById = [...data].sort((a, b) => a.id - b.id);
    const earliest = new Date(parseInt(sortedById[0].id));
    const latest = new Date(parseInt(sortedById[sortedById.length - 1].id));
    
    console.log(`Earliest Record: ${earliest.toISOString().split('T')[0]}`);
    console.log(`Latest Record: ${latest.toISOString().split('T')[0]}`);
  } else {
    console.log('Longest Name: No records available');
    console.log('Earliest Record: No records available');
    console.log('Latest Record: No records available');
  }
  
  console.log('='.repeat(40));
}
//Added searchRecords, SortRecords, exportData, viewVaultStats for export
module.exports = { addRecord, listRecords, updateRecord, deleteRecord, searchRecords, sortRecords, exportData, viewVaultStats};
