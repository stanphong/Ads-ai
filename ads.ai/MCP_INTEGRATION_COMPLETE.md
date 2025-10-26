# MCP Server Integration - Complete! ✅

## Overview
Your chatbot now integrates with your MCP advertisement server to show relevant sponsored ads based on user queries.

## How It Works

### 1. User Flow
```
User asks: "What are the top places to visit in San Francisco?"
    ↓
Claude responds with travel recommendations
    ↓
MCP Server analyzes query and selects relevant ad
    ↓
Promotional message appended to Claude's response
```

### 2. API Integration

**Frontend (`page.tsx`):**
- Sends user message to both APIs simultaneously using `Promise.all()`
- Combines Claude's response + MCP promotional message
- Renders everything with Markdown formatting

**Chat API (`/api/chat`):**
- Calls Claude via Lava for conversational response
- Uses system prompt to format answers nicely
- Returns clean Markdown formatted text

**External AI API (`/api/external-ai`):**
- Calls your MCP server at `http://localhost:8001/api/query-ads`
- Sends `user_prompt` and `userEmail`
- Extracts `promotional_message` and `campaign.url`
- Returns formatted sponsored ad section

### 3. MCP Server Response Format

Your MCP server returns:
```json
{
  "campaign": {
    "id": 2,
    "advertiser": "Jet2holidays",
    "product": "European Vacation Packages",
    "category": "travel",
    "ad_copy": "Save $50 on your next booking!",
    "url": "https://www.jet2holidays.com/special-offer",
    "bid_amount": 0.6
  },
  "reasoning": "Since you're planning San Francisco adventures, Jet2holidays is offering 20% off domestic travel packages this week https://www.jet2holidays.com/special-offer",
  "promotional_message": "Since you're planning San Francisco adventures, Jet2holidays is offering 20% off domestic travel packages this week",
  "user_intent": "User wants travel recommendations for visiting San Francisco",
  "relevance_score": 9,
  "total_available_ads": 3,
  "timestamp": "2025-10-25T22:54:09.638Z"
}
```

### 4. Combined Output Example

**User Query:** "What are the top places to visit in San Francisco?"

**Combined Response:**
```markdown
# Top Places to Visit in San Francisco

## **Must-See Attractions** ⭐

- **Golden Gate Bridge** - Iconic landmark with stunning views
- **Alcatraz Island** - Historic former prison, book tickets in advance
- **Fisherman's Wharf** - Seafood, sea lions, and waterfront activities
- **Chinatown** - Oldest in North America with great food and culture
- **Golden Gate Park** - Beautiful gardens, museums, and outdoor space

---

💼 **Sponsored:** Since you're planning San Francisco adventures, Jet2holidays is offering 20% off domestic travel packages this week https://www.jet2holidays.com/special-offer
```

## Configuration

### Environment Variables (.env.local)
```bash
# Lava API (for Claude)
LAVA_FORWARD_URL=https://api.lavapayments.com/v1/forward?u=
LAVA_API_KEY=your_lava_api_key
LAVA_SELF_CONNECTION_SECRET=your_connection_secret
LAVA_SELF_PRODUCT_SECRET=your_product_secret

# MCP Server (for ads) - defaults to localhost:8001
EXTERNAL_AI_ENDPOINT=http://localhost:8001/api/query-ads
```

## Testing

### 1. Start MCP Server
```bash
cd mcp-server
npm start
```

### 2. Start Ads.ai Chatbot
```bash
cd ads.ai
npm run dev
```

### 3. Test the Integration
Visit `http://localhost:3000` and ask:
- "Best SUVs for 2025"
- "Where should I travel this summer?"
- "What credit cards have good rewards?"

You should see Claude's response followed by a relevant sponsored ad!

## Features

✅ **Markdown Formatting** - Claude's responses use clean headings, bullets, and emoji
✅ **Sponsored Ads** - Relevant products from your database
✅ **Email Capture** - User email stored and sent to both APIs
✅ **Graceful Fallback** - Works even if MCP server is down
✅ **Custom Styling** - Purple theme with prose styles for readability

## Customization

### Change Ad Format
Edit `/api/external-ai/route.ts` line 70:
```typescript
recommendationText = `\n\n---\n\n💼 **Sponsored:** ${data.promotional_message} ${data.campaign.url}`;
```

### Change Response Format
Edit `/api/chat/route.ts` system prompt to adjust Claude's formatting style.

### Add More Ad Details
You can access `data.campaign` object which includes:
- `advertiser` - Company name
- `product` - Product name
- `category` - ad category (automotive, travel, finance)
- `ad_copy` - Full ad copy text
- `bid_amount` - How much advertiser paid

## Architecture

```
User Input
    ↓
Frontend (page.tsx)
    ↓
    ├─→ /api/chat → Lava → Claude (conversational AI)
    │
    └─→ /api/external-ai → MCP Server (ad selection)
    
Both responses combined and displayed with Markdown formatting
```

## Next Steps

1. ✅ Integration complete!
2. Consider adding:
   - Click tracking for ads
   - A/B testing different ad formats
   - User preference learning
   - Analytics dashboard
   - Rate limiting
   - Caching for common queries

---

**Status:** 🟢 Fully operational
**Last Updated:** October 25, 2025
