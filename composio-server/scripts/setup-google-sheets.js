// setup-google-sheets.js
import { Composio } from 'composio-core';
import config from '../config.js';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);
const composio = new Composio({ apiKey: config.COMPOSIO_API_KEY });

const GOOGLE_SHEETS_AUTH_CONFIG_ID = "ac_R-VWKaOw0fLO";
const USER_ID = "default";

async function setupGoogleSheets() {
  try {
    console.log('🔐 Setting up Google Sheets authentication...\n');
    
    // Check existing connections first
    const entity = composio.getEntity(USER_ID);
    const existingConnections = await entity.getConnections();
    const sheetsConnection = existingConnections.find(conn => 
      conn.appName === 'googlesheets' || conn.appUniqueId === 'googlesheets'
    );
    
    if (sheetsConnection && sheetsConnection.status === 'ACTIVE') {
      console.log('✅ Google Sheets is already connected!');
      console.log(`   Connection ID: ${sheetsConnection.id}`);
      console.log(`   Status: ${sheetsConnection.status}\n`);
      return sheetsConnection.id;
    }
    
    console.log('📋 Initiating Google Sheets OAuth flow...\n');
    
    const connectionRequest = await composio.connectedAccounts.initiate(
      USER_ID,
      GOOGLE_SHEETS_AUTH_CONFIG_ID
    );

    const authUrl = connectionRequest.redirectUrl;
    console.log('🌐 Opening authentication URL in your browser...\n');
    console.log(`   ${authUrl}\n`);
    
    // Try to open the URL in the default browser
    try {
      await execAsync(`open "${authUrl}"`);
      console.log('✅ Browser opened successfully!');
    } catch {
      console.log('⚠️  Could not auto-open browser. Please copy the URL above manually.');
    }
    
    console.log('\n⏳ Waiting for you to complete authentication...');
    console.log('   1. Authorize Google Sheets access in the browser');
    console.log('   2. Wait for the "Success" page');
    console.log('   3. Come back here and press Enter\n');
    
    // Wait for user confirmation
    await new Promise(resolve => {
      process.stdin.once('data', () => resolve());
    });
    
    console.log('\n🔍 Verifying connection...');
    
    // Check if connection was successful
    const connections = await entity.getConnections();
    const newSheetsConnection = connections.find(conn => 
      (conn.appName === 'googlesheets' || conn.appUniqueId === 'googlesheets') && 
      conn.status === 'ACTIVE'
    );
    
    if (newSheetsConnection) {
      console.log('✅ Google Sheets connected successfully!');
      console.log(`   Connection ID: ${newSheetsConnection.id}\n`);
      console.log('🎉 You can now start the server with: npm start\n');
      return newSheetsConnection.id;
    } else {
      throw new Error('Connection not found. Please make sure you completed the OAuth flow.');
    }
    
  } catch (error) {
    console.error('\n❌ Setup failed:', error.message);
    console.log('\n💡 Troubleshooting:');
    console.log('   1. Make sure you clicked "Allow" in the OAuth screen');
    console.log('   2. Wait for the success page before pressing Enter');
    console.log('   3. Try running this script again\n');
    process.exit(1);
  }
}

console.log('📦 Google Sheets Setup for Composio');
console.log('===================================\n');

setupGoogleSheets()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
