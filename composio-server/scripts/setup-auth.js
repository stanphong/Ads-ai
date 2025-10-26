// setup-auth.js
import { Composio } from 'composio-core';
import config from '../config.js';

const composio = new Composio({ apiKey: config.COMPOSIO_API_KEY });

// Auth config IDs from Composio dashboard
const GOOGLE_SHEETS_AUTH_CONFIG_ID = "ac_R-VWKaOw0fLO";
const GMAIL_AUTH_CONFIG_ID = "ac_UJoptiIY6dKF";
const USER_ID = "default"; // Using 'default' as entity ID to match our service files

async function authenticateToolkit(serviceName, authConfigId) {
  try {
    console.log(`\n🔐 Starting ${serviceName} authentication...\n`);
    
    const connectionRequest = await composio.connectedAccounts.initiate(
      USER_ID,
      authConfigId
    );

    console.log(`📋 Visit this URL to authenticate ${serviceName}:`);
    console.log(`\n${connectionRequest.redirectUrl}\n`);
    console.log('⏳ Please complete the authentication in your browser...');
    console.log('Press Enter once you have completed the authentication...\n');
    
    // Wait for user to press Enter
    await new Promise(resolve => {
      process.stdin.once('data', () => resolve());
    });
    
    // Check if connection was successful
    try {
      const connectedAccount = await composio.connectedAccounts.get(connectionRequest.connectionId);
      console.log(`✅ ${serviceName} authentication successful!`);
      console.log(`Connection ID: ${connectionRequest.connectionId}\n`);
      console.log(`📊 ${serviceName} connected account details:`);
      console.log(JSON.stringify(connectedAccount, null, 2));
      
      return connectionRequest.connectionId;
    } catch (error) {
      throw new Error(`Authentication not completed. Please try again.`);
    }
  } catch (error) {
    console.error(`❌ ${serviceName} authentication failed:`, error.message);
    throw error;
  }
}

async function setupAllConnections() {
  console.log('🚀 Starting Composio Authentication Setup');
  console.log('==========================================\n');
  console.log('This script will authenticate both Google Sheets and Gmail.');
  console.log('You will need to complete OAuth flows for each service.\n');

  const results = {
    googleSheets: null,
    gmail: null
  };

  try {
    // Authenticate Google Sheets
    results.googleSheets = await authenticateToolkit('Google Sheets', GOOGLE_SHEETS_AUTH_CONFIG_ID);
    console.log('\n✅ Google Sheets connected successfully!\n');
    console.log('═══════════════════════════════════════\n');
    
    // Authenticate Gmail
    results.gmail = await authenticateToolkit('Gmail', GMAIL_AUTH_CONFIG_ID);
    console.log('\n✅ Gmail connected successfully!\n');
    console.log('═══════════════════════════════════════\n');
    
    // Summary
    console.log('🎉 ALL SERVICES CONNECTED SUCCESSFULLY!');
    console.log('==========================================');
    console.log(`✓ Google Sheets Connection ID: ${results.googleSheets}`);
    console.log(`✓ Gmail Connection ID: ${results.gmail}`);
    console.log('\n🚀 Your server is now ready to use!');
    console.log('Run "npm start" to start the server.\n');
    
    return results;
  } catch (error) {
    console.error('\n❌ Setup failed:', error.message);
    console.log('\nPartial Results:');
    console.log(`Google Sheets: ${results.googleSheets ? '✅ Connected' : '❌ Not connected'}`);
    console.log(`Gmail: ${results.gmail ? '✅ Connected' : '❌ Not connected'}`);
    console.log('\nYou can run this script again to complete the setup.\n');
    process.exit(1);
  }
}

// Run the authentication setup
setupAllConnections()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
