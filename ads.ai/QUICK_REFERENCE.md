# Quick Reference: External AI Integration

## 📍 What Changed

### File: `app/api/chat/route.ts`

```
BEFORE                           AFTER
──────────────────────────────────────────────────────────
Single API Call                  Parallel API Calls
    │                                │
    ├─> Claude                      ├─> Claude (Main)
    │                                ├─> External AI (Added)
    └─> Response                    └─> Combined Response
```

## 🎯 Key Components

### 1. External AI Function (Lines 10-49)

```typescript
async function callExternalAI(userPrompt: string) {
  // TODO: Replace this URL with your actual endpoint
  const EXTERNAL_AI_ENDPOINT = 'https://your-mcp-server.com/api/analyze';
  
  const response = await fetch(EXTERNAL_AI_ENDPOINT, { ... });
  
  return {
    analysis: data.result,
    metadata: data.metadata
  };
}
```

**🔧 Customize this section for your MCP server**

### 2. Parallel API Calls (Lines 80-102)

```typescript
const [claudeResponse, externalAIResult] = await Promise.all([
  // Call 1: Claude via Lava
  fetch(lavaApiUrl, { ... }),
  
  // Call 2: Your external AI
  callExternalAI(latestUserMessage)
]);
```

**⚡ Both APIs are called simultaneously for speed**

### 3. Response Combination (Lines 116-125)

```typescript
let combinedMessage = claudeMessage;

if (externalAIResult && externalAIResult.analysis) {
  combinedMessage = `${claudeMessage}

---
📊 **Additional Analysis:**
${externalAIResult.analysis}`;
}
```

**🎨 Customize how responses are merged**

## 🚀 How to Use

### Step 1: Add Your Endpoint

Edit `.env.local`:
```bash
EXTERNAL_AI_ENDPOINT=https://your-mcp-server.com/api/analyze
```

### Step 2: Customize the Request

Edit the `callExternalAI()` function in `route.ts`:
```typescript
body: JSON.stringify({
  prompt: userPrompt,
  // Add your custom parameters here
  mode: 'analysis',
  temperature: 0.7
})
```

### Step 3: Parse the Response

Adjust based on your API's response format:
```typescript
return {
  analysis: data.result || data.response || data.text,
  metadata: data.metadata || {}
};
```

## 🧪 Testing

### Without External API (Safe Mode)
- Leave `EXTERNAL_AI_ENDPOINT` commented out
- Chatbot works normally with just Claude

### With External API
- Set `EXTERNAL_AI_ENDPOINT` in `.env.local`
- Both APIs will be called in parallel
- Check terminal logs for debugging

## 📊 Data Flow

```
User: "Hello"
     │
     ├──────────────────┬──────────────────┐
     │                  │                  │
     ▼                  ▼                  ▼
Claude (Lava)    External AI         (More APIs...)
     │                  │                  │
"Hi there!"      "Sentiment: Positive"    ...
     │                  │                  │
     └──────────────────┴──────────────────┘
                    │
        Combined Response:
        "Hi there!
        
        ---
        📊 Additional Analysis:
        Sentiment: Positive"
                    │
                    ▼
                  User
```

## 🔍 Logs to Watch

In your terminal running `npm run dev`, you'll see:

```bash
Received messages: [{ role: 'user', content: 'Hello' }]
Latest user message: Hello
Calling external AI with prompt: Hello
External AI response: { analysis: '...', metadata: {...} }
Claude response: { content: [...], usage: {...} }
Combined response with external AI data
```

## 💡 Common Patterns

### Pattern 1: Sentiment Analysis
```typescript
// External AI analyzes sentiment
// Claude generates contextual response
```

### Pattern 2: Fact Checking
```typescript
// External API verifies facts
// Claude provides detailed explanation
```

### Pattern 3: Multi-Model Consensus
```typescript
// Get opinions from multiple AI models
// Combine for balanced perspective
```

## ⚠️ Important Notes

1. **Graceful Degradation**: If external API fails, chatbot still works with Claude
2. **Parallel Execution**: Both APIs called simultaneously (faster!)
3. **Environment Variables**: Keep API keys in `.env.local` (never commit!)
4. **Error Handling**: External API errors are logged but don't break chat

## 📚 Full Documentation

See `EXTERNAL_AI_INTEGRATION.md` for:
- Detailed examples
- Frontend customization
- Advanced patterns
- Troubleshooting guide

---

**Ready to integrate?** Just add your endpoint to `.env.local` and customize the `callExternalAI()` function! 🚀
