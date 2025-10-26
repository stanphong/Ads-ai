// check-connections.js
import { Composio } from 'composio-core';
import config from '../config.js';

const composio = new Composio({ apiKey: config.COMPOSIO_API_KEY });

async function checkConnections() {
  try {
    console.log(`🔍 Checking connections for entity: ${config.COMPOSIO_ENTITY_ID}\n`);
    
    const entity = composio.getEntity(config.COMPOSIO_ENTITY_ID);
    const connections = await entity.getConnections();
    
    if (connections.length === 0) {
      console.log(`❌ No connections found for entity "${config.COMPOSIO_ENTITY_ID}"`);
      console.log('\nYou need to run: npm run setup-auth');
      console.log('And complete the OAuth flow in your browser.\n');
    } else {
      console.log(`✅ Found ${connections.length} connection(s):\n`);
      connections.forEach((conn, idx) => {
        console.log(`${idx + 1}. App: ${conn.appName || conn.appUniqueId}`);
        console.log(`   Status: ${conn.status}`);
        console.log(`   Connection ID: ${conn.id}`);
        console.log(`   Entity ID: ${conn.clientUniqueUserId}\n`);
      });
    }
    
    return connections;
  } catch (error) {
    console.error('❌ Error checking connections:', error.message);
    process.exit(1);
  }
}

checkConnections()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
