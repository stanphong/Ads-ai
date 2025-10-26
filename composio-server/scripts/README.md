# Setup Scripts

These are utility scripts for setting up and managing Composio connections.

## check-connections.js

Checks the status of your Google Sheets and Gmail connections.

**Usage:**
```bash
npm run check-connections
```

**Output:**
- Lists all active connections for your entity
- Shows connection status and IDs
- Useful for debugging connection issues

## setup-auth.js

Legacy script for OAuth authentication setup. 

**Note:** It's recommended to use the Composio Dashboard (https://app.composio.dev/) for setting up connections instead.

## setup-google-sheets.js

Legacy script specifically for Google Sheets OAuth authentication.

**Note:** It's recommended to use the Composio Dashboard (https://app.composio.dev/) for setting up connections instead.

---

## Recommended Setup Process

Instead of using the setup scripts, we recommend:

1. Go to https://app.composio.dev/
2. Navigate to "Connected Accounts"
3. Add connections for Google Sheets and Gmail
4. Set the Entity ID to match your `COMPOSIO_ENTITY_ID` in `.env`
5. Complete the OAuth flows
6. Run `npm run check-connections` to verify

This ensures the Entity ID matches exactly and connections are properly registered.
