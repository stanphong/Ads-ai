# Ad Click Tracking Integration ✅

## Overview
Your chatbot now tracks advertisement clicks and sends them to the composio-server, which triggers workflows like sending emails, logging to Google Sheets, etc.

## How It Works

### User Flow
```
User sees ad in chat response
    ↓
User clicks ad link
    ↓
Frontend calls /api/track-click
    ↓
Backend sends data to composio-server
    ↓
Composio triggers workflows (email, sheets, etc.)
    ↓
User is redirected to ad URL in new tab
```

### Architecture

**1. Frontend (page.tsx)**
- Stores campaign data with each assistant message
- Custom ReactMarkdown component detects ad links
- `handleAdClick()` function tracks click and opens URL

**2. Track Click API (/api/track-click)**
- Receives campaign data and user email
- Generates unique userId from email
- Sends to composio-server
- Returns success/failure (doesn't block user)

**3. Composio Server (external)**
- Receives click data at `/api/log-click`
- Triggers workflows (email, Google Sheets, analytics)
- Returns confirmation

## API Endpoint

### POST `/api/track-click`

**Request Body:**
```json
{
  "campaign": {
    "id": 1,
    "product": "2025 Mazda CX-5",
    "advertiser": "Mazda Motors",
    "url": "https://www.mazda.com/cx5-offers",
    "bid_amount": 0.75
  },
  "userEmail": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Click logged successfully",
  "data": {
    "success": true,
    "message": "Click logged and workflows triggered"
  }
}
```

## Configuration

### Environment Variables (.env.local)

```bash
# Composio server endpoint for logging ad clicks
COMPOSIO_SERVER_ENDPOINT=http://localhost:8002/api/log-click
```

### Composio Server Endpoint

Your composio-server should have an endpoint at `/api/log-click` that accepts:

```json
{
  "campaign": {
    "id": 1,
    "product": "2025 Mazda CX-5",
    "advertiser": "Mazda Motors",
    "url": "https://www.mazda.com/cx5-offers",
    "bid_amount": 0.75
  },
  "userId": "dXNlckBleGFtcGxl",  // base64 encoded email
  "userEmail": "user@example.com"
}
```

## Testing

### 1. Start All Servers

**Terminal 1 - MCP Server:**
```bash
cd mcp-server
npm start
```

**Terminal 2 - Composio Server:**
```bash
cd composio-server
npm start
```

**Terminal 3 - Ads.ai Chatbot:**
```bash
cd ads.ai
npm run dev
```

### 2. Test Click Tracking

1. Visit http://localhost:3000
2. Enter your email
3. Ask: "What are the best SUVs?"
4. You should see a response with a sponsored ad at the bottom
5. Click the ad link

**Expected Console Logs (Browser):**
```
🖱️ Ad clicked: { id: 1, product: "Mazda CX-5", ... }
✅ Click tracked: { success: true, message: "..." }
```

**Expected Terminal Logs (Composio Server):**
```
📊 Click logged for campaign: 2025 Mazda CX-5
✉️ Sending email to: user@example.com
📝 Logging to Google Sheets...
```

### 3. Verify Ad Opens

After clicking, a new tab should open with the ad URL.

## Features

✅ **Click Tracking** - Every ad click is logged
✅ **User Attribution** - Tracks which user clicked which ad
✅ **Graceful Degradation** - User can still click ad even if tracking fails
✅ **Non-Blocking** - Tracking happens asynchronously
✅ **Email Integration** - User email sent with click data
✅ **Unique User ID** - Generated from email (base64 encoded)

## Code Breakdown

### Message Interface (page.tsx)

```typescript
interface Message {
  role: 'user' | 'assistant';
  content: string;
  campaign?: {
    id: number;
    product: string;
    advertiser: string;
    url: string;
    bid_amount: number;
  };
}
```

### Click Handler (page.tsx)

```typescript
const handleAdClick = async (campaign: any) => {
  console.log('🖱️ Ad clicked:', campaign);
  
  try {
    // Track the click
    const response = await fetch('/api/track-click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        campaign: campaign,
        userEmail: userEmail
      })
    });
    
    const data = await response.json();
    console.log('✅ Click tracked:', data);
    
    // Open the ad
    window.open(campaign.url, '_blank');
  } catch (error) {
    console.error('❌ Error tracking click:', error);
    // Still open the ad even if tracking fails
    window.open(campaign.url, '_blank');
  }
};
```

### Custom Link Component (page.tsx)

```typescript
<ReactMarkdown 
  remarkPlugins={[remarkGfm]}
  components={{
    a: ({ node, href, children, ...props }) => {
      // Check if this is a sponsored ad link
      if (message.campaign && href === message.campaign.url) {
        return (
          <button
            onClick={() => handleAdClick(message.campaign)}
            className="text-blue-600 hover:underline cursor-pointer"
          >
            {children}
          </button>
        );
      }
      // Regular link
      return (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      );
    }
  }}
>
  {message.content}
</ReactMarkdown>
```

## Data Flow Example

**User Query:** "Best SUVs for 2025"

**1. MCP Server Response:**
```json
{
  "campaign": {
    "id": 1,
    "product": "2025 Mazda CX-5",
    "advertiser": "Mazda Motors",
    "url": "https://www.mazda.com/cx5-offers",
    "bid_amount": 0.75
  },
  "promotional_message": "Since you're shopping for SUVs, Mazda CX-5 is offering 0% APR financing",
  "relevance_score": 9
}
```

**2. Stored in Message:**
```typescript
{
  role: 'assistant',
  content: "# Best SUVs...\n\n---\n\n💼 **Sponsored:** Since you're shopping for SUVs...",
  campaign: { id: 1, product: "2025 Mazda CX-5", ... }
}
```

**3. User Clicks Link:**
```json
POST /api/track-click
{
  "campaign": { id: 1, product: "2025 Mazda CX-5", ... },
  "userEmail": "user@example.com"
}
```

**4. Sent to Composio:**
```json
POST http://localhost:8002/api/log-click
{
  "campaign": { id: 1, product: "2025 Mazda CX-5", ... },
  "userId": "dXNlckBleGFtcGxlLmNvbQ==",
  "userEmail": "user@example.com"
}
```

**5. Composio Triggers:**
- ✉️ Send email to user
- 📝 Log to Google Sheets
- 📊 Update analytics
- 🔔 Notify advertiser

## Error Handling

### Tracking Fails
- User still gets redirected to ad
- Error logged in console
- Returns 200 status (non-critical error)

### Composio Server Down
- Click tracking API returns error but doesn't fail
- User experience is not affected
- Ad still opens in new tab

## Customization

### Change User ID Generation

Edit `/api/track-click/route.ts`:
```typescript
// Current: base64 encoding
const userId = userEmail ? btoa(userEmail).substring(0, 16) : 'anonymous';

// Alternative: hash-based
import crypto from 'crypto';
const userId = crypto.createHash('md5').update(userEmail).digest('hex').substring(0, 16);
```

### Add More Tracking Data

You can include additional fields:
```typescript
body: JSON.stringify({
  campaign: campaign,
  userId: userId,
  userEmail: userEmail,
  timestamp: new Date().toISOString(),
  userAgent: navigator.userAgent,
  referrer: document.referrer,
  sessionId: sessionStorage.getItem('sessionId')
})
```

### Change Composio Endpoint

Update `.env.local`:
```bash
COMPOSIO_SERVER_ENDPOINT=https://your-production-server.com/api/log-click
```

## Analytics Opportunities

With click tracking, you can:
1. **Track CTR** (Click-Through Rate) per ad
2. **A/B test** different ad copy
3. **Measure relevance** scores vs actual clicks
4. **Identify top performers** by advertiser
5. **Calculate ROI** using bid_amount
6. **User behavior** patterns and preferences

## Next Steps

1. ✅ Click tracking complete!
2. Consider adding:
   - Click heatmaps
   - Conversion tracking (did user make purchase?)
   - Time spent on ad page
   - Returning user detection
   - Campaign performance dashboard
   - Real-time analytics

---

**Status:** 🟢 Fully operational
**Last Updated:** October 25, 2025
