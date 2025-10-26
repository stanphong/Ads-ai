# Updated Architecture: Separate API Calls

## ✅ What Changed

I've **reverted** the Lava API route to keep it clean and **separated** the external AI call into its own endpoint. Now you combine responses on the **frontend**.

---

## 📁 New File Structure

```
ads.ai/
├── app/
│   ├── api/
│   │   ├── chat/
│   │   │   └── route.ts          ← Lava/Claude ONLY (clean!)
│   │   └── external-ai/
│   │       └── route.ts           ← External AI/MCP Server (separate!)
│   └── page.tsx                    ← Frontend (combines responses)
```

---

## 🔄 New Data Flow

```
User types: "Create an ad"
          │
          ▼
   Frontend (page.tsx)
          │
          ├──────────────────┬──────────────────┐
          │                  │                  │
          ▼                  ▼                  ▼
    /api/chat          /api/external-ai    (Future APIs...)
    (Lava/Claude)      (MCP Server)
          │                  │                  │
          │                  │                  │
    "Great ad copy"    "Sentiment: Positive"   ...
          │                  │                  │
          └──────────────────┴──────────────────┘
                         │
              Frontend combines both
                         │
                         ▼
                   Display to user:
                   ┌─────────────────┐
                   │ Great ad copy   │ ← Claude
                   ├─────────────────┤
                   │ 📊 Analysis:    │ ← External AI
                   │ Sentiment: +    │
                   └─────────────────┘
```

---

## 🎯 Key Files

### 1. `/api/chat/route.ts` - Claude via Lava (UNCHANGED)

```typescript
export async function POST(request: NextRequest) {
  // Get messages
  const { messages } = await request.json();
  
  // Call Lava → Claude
  const response = await fetch(lavaApiUrl, {
    headers: { 'x-api-key': encodedForwardToken, ... },
    body: JSON.stringify({ model, messages })
  });
  
  // Return Claude's response
  return NextResponse.json({ message: aiMessage, usage: ... });
}
```

**✅ Clean! No external AI logic here**

---

### 2. `/api/external-ai/route.ts` - External AI/MCP Server (NEW)

```typescript
export async function POST(request: NextRequest) {
  // Get user prompt
  const { prompt } = await request.json();
  
  // TODO: Replace with YOUR endpoint
  const EXTERNAL_AI_ENDPOINT = process.env.EXTERNAL_AI_ENDPOINT;
  
  // Call external API
  const response = await fetch(EXTERNAL_AI_ENDPOINT, {
    headers: { ... },
    body: JSON.stringify({ prompt, ... })
  });
  
  const data = await response.json();
  
  // Return analysis
  return NextResponse.json({
    analysis: data.result,
    metadata: data.metadata
  });
}
```

**🔧 Customize this for your MCP server**

---

### 3. `app/page.tsx` - Frontend (UPDATED)

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  // Save the prompt
  const currentPrompt = input;
  
  // Call BOTH APIs in parallel
  const [claudeResponse, externalAIResponse] = await Promise.all([
    fetch('/api/chat', { body: JSON.stringify({ messages }) }),
    fetch('/api/external-ai', { body: JSON.stringify({ prompt: currentPrompt }) })
  ]);
  
  const claudeData = await claudeResponse.json();
  const externalData = await externalAIResponse.json();
  
  // Combine in the message object
  const assistantMessage = {
    role: 'assistant',
    content: claudeData.message,              // Claude's response
    externalAnalysis: externalData.analysis   // External AI's response
  };
  
  setMessages([...messages, assistantMessage]);
};
```

**✨ Both APIs called in parallel, combined on frontend**

---

## 🚀 How to Use

### Step 1: Configure External AI Endpoint

Edit `.env.local`:
```bash
# Add your MCP server or external AI endpoint
EXTERNAL_AI_ENDPOINT=https://your-mcp-server.com/api/analyze

# Add authentication if needed
EXTERNAL_AI_API_KEY=your_key_here
```

---

### Step 2: Customize `/api/external-ai/route.ts`

#### Example: Your MCP Server

```typescript
const response = await fetch(EXTERNAL_AI_ENDPOINT, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${process.env.EXTERNAL_AI_API_KEY}`,
  },
  body: JSON.stringify({
    action: 'analyze_ad',
    text: prompt,
    return_metrics: true
  })
});

const data = await response.json();

return NextResponse.json({
  analysis: data.insights,
  metadata: {
    sentiment: data.sentiment,
    target_audience: data.audience,
    keywords: data.keywords
  }
});
```

---

### Step 3: (Optional) Disable External AI

If you don't have the endpoint yet, comment out the external AI call in `page.tsx`:

```typescript
const [claudeResponse, externalAIResponse] = await Promise.all([
  fetch('/api/chat', { ... }),
  
  // Comment this out to disable external AI
  // fetch('/api/external-ai', { ... }).catch(() => null)
  Promise.resolve(null) // Return null instead
]);
```

---

## 🎨 UI Display

The frontend now shows **two separate sections**:

```
┌─────────────────────────────────┐
│ Claude's Response               │  ← Main response (white)
│ Here's a great ad campaign...   │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ 📊 External AI Analysis         │  ← External analysis (green)
│ Sentiment: Positive             │
│ Target Audience: 25-40          │
│ Keywords: innovative, quality   │
└─────────────────────────────────┘
```

---

## 🧪 Testing

### Test WITHOUT External AI (Current State)
```bash
cd /Users/laptop_for_sale_3/Documents/CalHacks-Ads.ai/ads.ai
npm run dev
```

Visit `http://localhost:3000` - Works with just Claude!

The external AI call will fail gracefully and just not show the analysis section.

---

### Test WITH External AI

1. Add `EXTERNAL_AI_ENDPOINT` to `.env.local`
2. Restart: `npm run dev`
3. Type a message
4. See both Claude response + External AI analysis!

---

## 📊 Benefits of This Approach

✅ **Clean Separation**: Lava API route is untouched, easy to maintain
✅ **Flexible**: Easy to add more external APIs (just add more `fetch()` calls)
✅ **Parallel**: Both APIs called simultaneously (fast!)
✅ **Graceful Degradation**: If external API fails, Claude still works
✅ **Frontend Control**: You decide how to combine/display responses

---

## 💡 Advanced: Add More External APIs

Want to call multiple external services? Easy:

```typescript
const [claudeResponse, externalAI1, externalAI2, externalAI3] = await Promise.all([
  fetch('/api/chat', { ... }),
  fetch('/api/sentiment-analysis', { ... }),
  fetch('/api/fact-check', { ... }),
  fetch('/api/content-moderation', { ... })
]);
```

Then combine all responses in the UI however you want!

---

## 📝 Summary

| Component | Purpose | Customize? |
|-----------|---------|------------|
| `/api/chat/route.ts` | Lava/Claude | ❌ No (keep clean) |
| `/api/external-ai/route.ts` | External AI | ✅ Yes (add your endpoint) |
| `app/page.tsx` | Combine responses | ✅ Yes (customize UI) |
| `.env.local` | Configuration | ✅ Yes (add your URLs) |

---

## 🎯 Next Steps

1. ✅ Add your `EXTERNAL_AI_ENDPOINT` to `.env.local`
2. ✅ Customize the request format in `/api/external-ai/route.ts`
3. ✅ Customize the response parsing in `/api/external-ai/route.ts`
4. ✅ (Optional) Customize how responses are displayed in `page.tsx`
5. ✅ Test and iterate!

---

**Ready to integrate your MCP server? Just provide the endpoint details and I'll help you customize the external AI route!** 🚀
