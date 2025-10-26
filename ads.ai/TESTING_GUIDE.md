# Testing Guide - MCP Integration

## Step 1: Start MCP Server

In Terminal 1:
```bash
cd /Users/laptop_for_sale_3/Documents/CalHacks-Ads.ai/mcp-server
npm start
```

Expected output:
```
🚀 Ad Server listening on http://localhost:8001
📊 Loaded 3 advertisements
```

## Step 2: Start Ads.ai Chatbot

In Terminal 2:
```bash
cd /Users/laptop_for_sale_3/Documents/CalHacks-Ads.ai/ads.ai
npm run dev
```

Expected output:
```
✓ Ready in 2s
○ Local: http://localhost:3000
```

## Step 3: Open Browser Console

1. Open http://localhost:3000 in your browser
2. Open Developer Tools (F12 or Cmd+Option+I)
3. Go to the **Console** tab

## Step 4: Test Integration

### Enter your email when prompted, then ask:

**Test Query 1:** "What are the best SUVs for 2025?"

**What to look for in Console:**
```
🚀 Calling both APIs...
📝 Prompt: What are the best SUVs for 2025?
📧 Email: your-email@example.com
✅ Claude API responded: 200
✅ MCP Server API responded: 200
📦 Claude data: { message: "...", usage: {...} }
📦 MCP data: { recommendation: "...", campaign: {...}, relevance_score: 9 }
```

**Expected Response:**
```markdown
# Best SUVs for 2025

## Top Picks ⭐
- Mazda CX-5 - Great reliability and fuel efficiency
- Honda CR-V - Spacious and family-friendly
- Toyota RAV4 - Best-selling SUV with hybrid option

---

💼 Sponsored: Since you're shopping for SUVs, Mazda CX-5 is offering 0% APR financing this month https://www.mazda.com/cx5-offer
```

## Step 5: Check MCP Server Logs

Go to Terminal 1 (MCP Server), you should see:

```
🤖 Claude (via Lava) analyzing prompt: "What are the best SUVs for 2025?"
📋 Available ads: 3
✅ Selected: Mazda CX-5 (Score: 9/10)
💡 Message: Since you're shopping for SUVs, Mazda CX-5 is offering 0% APR financing this month
```

## Troubleshooting

### Problem 1: "MCP Server API responded: 404"

**Cause:** MCP server is not running

**Fix:**
```bash
cd mcp-server
npm start
```

### Problem 2: "MCP Server error: Failed to fetch"

**Cause:** CORS issue or server not accessible

**Fix:** Check `.env.local` in ads.ai folder:
```bash
EXTERNAL_AI_ENDPOINT=http://localhost:8001/api/query-ads
```

### Problem 3: No MCP data in console

**Cause:** External API call is failing silently

**Fix:** 
1. Check Network tab in browser DevTools
2. Look for request to `/api/external-ai`
3. Check response status and body
4. Verify MCP server is running on port 8001

### Problem 4: "recommendation: null"

**Cause:** MCP server returned data but parsing failed

**Fix:** Check the `/api/external-ai/route.ts` file matches the MCP response format:
```typescript
if (data.promotional_message && data.campaign) {
  recommendationText = `\n\n---\n\n💼 **Sponsored:** ${data.promotional_message} ${data.campaign.url}`;
}
```

## Test Queries

Try these different queries to test ad matching:

1. **Travel:** "Where should I visit this summer?"
   - Expected Ad: Jet2holidays

2. **Automotive:** "Looking for a reliable car"
   - Expected Ad: Mazda CX-5

3. **Finance:** "What's the best credit card for rewards?"
   - Expected Ad: American Express Platinum

## Debugging Checklist

- [ ] MCP Server running on port 8001
- [ ] Ads.ai dev server running on port 3000
- [ ] Browser console open and showing logs
- [ ] Email entered in the modal
- [ ] Network tab shows requests to both `/api/chat` and `/api/external-ai`
- [ ] Both requests return status 200
- [ ] MCP Server terminal shows Claude analysis logs

## Success Criteria

✅ Console shows "✅ MCP Server API responded: 200"
✅ Console shows "📦 MCP data:" with recommendation
✅ Chat response includes "💼 Sponsored:" section
✅ Ad URL is clickable
✅ MCP Server terminal shows ad selection logs

---

**Need Help?**

Check these files:
1. `/ads.ai/app/page.tsx` - Frontend API calls
2. `/ads.ai/app/api/external-ai/route.ts` - MCP integration
3. `/mcp-server/services/adMatcher.js` - Ad selection logic

**Last Updated:** October 25, 2025
