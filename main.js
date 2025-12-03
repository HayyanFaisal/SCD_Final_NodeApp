const readline = require('readline');
const db = require('./db');
const mongodb = require('./db/mongodb');
require('./events/logger'); // Initialize event logger

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function menu() {
  console.log(`
===== NodeVault =====
1. Add Record
2. List Records
3. Update Record
4. Delete Record
5. Search Record
6. Sort Records
7. Export Data
8. View Statistics
0. Exit
=====================
  `);

  rl.question('Choose option: ', ans => {
    switch (ans.trim()) {
      case '1':
        rl.question('Enter name: ', name => {
          rl.question('Enter value: ', value => {
            db.addRecord({ name, value });
            console.log('✅ Record added successfully!');
            menu();
          });
        });
        break;

      case '2':
        const records = db.listRecords();
        if (records.length === 0) console.log('No records found.');
        else records.forEach(r => console.log(`ID: ${r.id} | Name: ${r.name} | Value: ${r.value}`));
        menu();
        break;

      case '3':
        rl.question('Enter record ID to update: ', id => {
          rl.question('New name: ', name => {
            rl.question('New value: ', value => {
              const updated = db.updateRecord(Number(id), name, value);
              console.log(updated ? '✅ Record updated!' : '❌ Record not found.');
              menu();
            });
          });
        });
        break;

      case '4':
        rl.question('Enter record ID to delete: ', id => {
          const deleted = db.deleteRecord(Number(id));
          console.log(deleted ? '🗑️ Record deleted!' : '❌ Record not found.');
          menu();
        });
        break;
        
     case '5'://Search Records
        rl.question('Enter search keyword: ', keyword => {
          const results = db.searchRecords(keyword);
          if (results.length === 0) {
            console.log('No records found.');
          } else {
            console.log(`\nFound ${results.length} matching record(s):`);
            results.forEach((r, i) => {
              console.log(`${i + 1}. ID: ${r.id} | Name: ${r.name} | Value: ${r.value}`);
            });
          }
          menu();
        });
        break;
     case '6': //Sort Record
      console.log('\nSort by:');
      console.log('1. Name (Ascending)');
      console.log('2. Name (Descending)');
      console.log('3. ID (Ascending)');
      console.log('4. ID (Descending)');
      
      rl.question('Choose sorting option: ', sortOption => {
        const sorted = db.sortRecords(sortOption);
        if (sorted.length === 0) {
          console.log('No records to sort.');
        } else {
          console.log('\nSorted Records:');
          sorted.forEach((r, i) => {
            console.log(`${i + 1}. ID: ${r.id} | Name: ${r.name} | Value: ${r.value}`);
          });
        }
        menu();
      });
      break;
      
      case '7':  //Export Data
          db.exportData();
          menu();
      break;
      
      case '8':  //View Vault Statistics
          db.viewVaultStats();
          menu();
      break;
      
      case '0':
        console.log('👋 Exiting NodeVault...');
        rl.close();
        break;

      default:
        console.log('Invalid option.');
        menu();
    }
  });
}

async function initializeApp() {
  console.log('Initializing NodeVault...');
  
  //Connect to MongoDB with hardcoded string
  const connected = await mongodb.connect();
  if (connected) {
    //Migrate data from file to MongoDB
    const fileDB = require('./db/file');
    await mongodb.migrateFromFile(fileDB);
    console.log(' MongoDB setup complete');
  } else {
    console.log(' Using file-based storage');
  }
  
  //Start the menu
  menu();
}

initializeApp();
