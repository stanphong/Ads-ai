# Composio Workflow Server Setup

This server automates workflows for ad tracking using Composio, Google Sheets, and Gmail.

## Prerequisites

- Node.js v18+ installed
- Composio account with API key
- Google account for Sheets and Gmail

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file with the following:

```env
# Server Configuration
PORT=8002
NODE_ENV=development

# Composio Configuration
COMPOSIO_API_KEY=your_composio_api_key_here
COMPOSIO_ENTITY_ID=your_entity_id_here

# Google Sheets Configuration
GOOGLE_SHEET_ID=your_google_sheet_id_here

# Email Configuration
ADMIN_EMAIL=your_admin_email@example.com
SENDER_EMAIL=noreply@adsai.com

# App URLs
MAIN_APP_URL=http://localhost:3000
DASHBOARD_URL=https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID

# Demo Mode (sends emails immediately instead of waiting 24h)
DEMO_MODE=true

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8001
```

### 3. Authenticate Google Services

**IMPORTANT:** Before starting the server, you must connect both Google Sheets and Gmail:

1. Go to https://app.composio.dev/
2. Log in with your Composio account
3. Navigate to "Connected Accounts"
4. Add connections for:
   - **Google Sheets** (set Entity ID to match your `COMPOSIO_ENTITY_ID`)
   - **Gmail** (set Entity ID to match your `COMPOSIO_ENTITY_ID`)
5. Complete the OAuth flows for both services
6. Verify both connections show as "ACTIVE"

**Verify connections:**
```bash
npm run check-connections
```

You should see both Gmail and Google Sheets with status "ACTIVE".

### 4. Start the Server

```bash
npm start
```

The server will start on `http://localhost:8002`

## Available Scripts

- `npm start` - Start the production server
- `npm run dev` - Start the server with auto-reload (nodemon)
- `npm run check-connections` - Verify Google Sheets and Gmail connections

## API Endpoints

### Health Check
```bash
GET /health
```

### Log Ad Impression
```bash
POST /api/log-impression
Content-Type: application/json

{
  "campaign": {
    "id": 1,
    "product": "Product Name",
    "advertiser": "Advertiser Name",
    "ad_copy": "Ad copy text",
    "url": "https://example.com",
    "bid_amount": 0.75
  },
  "userId": "user123",
  "userEmail": "user@example.com",
  "userPrompt": "user's search query",
  "reasoning": "Why this ad was shown"
}
```

### Log Ad Click
```bash
POST /api/log-click
Content-Type: application/json

{
  "campaign": {
    "id": 1,
    "product": "Product Name",
    "advertiser": "Advertiser Name",
    "url": "https://example.com",
    "bid_amount": 0.75
  },
  "userId": "user123",
  "userEmail": "user@example.com"
}
```

### Get Analytics
```bash
GET /api/analytics
```

### Test Email
```bash
POST /api/test-email
Content-Type: application/json

{
  "type": "follow-up",  // or "thank-you"
  "userEmail": "test@example.com"
}
```

## Workflows

### When an ad is shown (impression):
1. ✅ Logs to Google Sheets (Impressions tab)
2. 📧 Sends admin notification email
3. ⏰ Schedules follow-up email to user (24h later, or 5s in demo mode)

### When an ad is clicked:
1. ✅ Logs to Google Sheets (Clicks tab)
2. 🚨 Sends urgent admin notification email
3. 📧 Sends immediate thank you email to user

## Google Sheets Setup

Your Google Sheet should have two tabs:

### Impressions Tab
Columns: Timestamp | User ID | User Email | Campaign ID | Advertiser | Product | User Prompt | Reasoning

### Clicks Tab
Columns: Timestamp | User ID | User Email | Campaign ID | Product

## Troubleshooting

### "No connected account found" error
Run `npm run setup-auth` to authenticate your Google account.

### "API Key is not provided" error
Check that your `.env` file has the correct `COMPOSIO_API_KEY`.

### Emails not sending
1. Make sure you've authenticated Gmail with `npm run setup-auth`
2. Check that the admin email in `.env` is correct
3. Verify Gmail permissions in your Google account

### Sheet not updating
1. Make sure you've authenticated Google Sheets with `npm run setup-auth`
2. Verify the `GOOGLE_SHEET_ID` in `.env` is correct
3. Check that the sheet has "Impressions" and "Clicks" tabs

## Demo Mode

When `DEMO_MODE=true` in `.env`:
- Follow-up emails are sent after 5 seconds instead of 24 hours
- Useful for testing the workflow

When `DEMO_MODE=false`:
- Follow-up emails are sent 24 hours after impression
- Production behavior

## Support

For Composio-related issues:
- Documentation: https://docs.composio.dev
- Discord: https://dub.composio.dev/discord
- GitHub Issues: https://github.com/ComposioHQ/composio/issues
