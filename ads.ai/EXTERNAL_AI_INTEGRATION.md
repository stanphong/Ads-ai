# External AI / MCP Server Integration Guide

This guide explains how to integrate an external AI model or MCP (Model Context Protocol) server with your chatbot to get additional analysis alongside Claude's responses.

## 🏗️ Architecture

```
User Message
     │
     ├──────────────────┬──────────────────┐
     │                  │                  │
     ▼                  ▼                  ▼
  Claude AI      External AI/MCP     (More APIs...)
  (via Lava)         Server
     │                  │                  │
     └──────────────────┴──────────────────┘
                    │
              Combined Response
                    │
                    ▼
                User sees both
```

## 📝 How It Works

1. **User sends a message** → Frontend calls `/api/chat`
2. **Backend extracts the latest user prompt**
3. **Parallel API calls** using `Promise.all()`:
   - Call Claude via Lava (main response)
   - Call your external AI/MCP server (additional analysis)
4. **Combine responses** and send back to frontend
5. **Display combined result** to user

## 🔧 Setup Instructions

### Step 1: Add Your External API Endpoint

Edit `.env.local` and add your endpoint:

```bash
# Replace with your actual MCP server or external AI endpoint
EXTERNAL_AI_ENDPOINT=https://your-mcp-server.com/api/analyze

# If your API requires authentication
EXTERNAL_AI_API_KEY=your_api_key_here
```

### Step 2: Customize the External AI Function

In `app/api/chat/route.ts`, modify the `callExternalAI()` function (lines 10-49):

#### Example 1: MCP Server

```typescript
async function callExternalAI(userPrompt: string) {
  const EXTERNAL_AI_ENDPOINT = process.env.EXTERNAL_AI_ENDPOINT;
  
  const response = await fetch(EXTERNAL_AI_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.EXTERNAL_AI_API_KEY}`,
    },
    body: JSON.stringify({
      action: 'analyze',
      text: userPrompt,
      context: 'advertising_campaign'
    })
  });

  const data = await response.json();
  
  return {
    analysis: data.insights,
    metadata: {
      sentiment: data.sentiment,
      keywords: data.keywords
    }
  };
}
```

#### Example 2: OpenAI API

```typescript
async function callExternalAI(userPrompt: string) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: 'You are an advertising analyst.' },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: 500
    })
  });

  const data = await response.json();
  
  return {
    analysis: data.choices[0].message.content,
    metadata: { model: 'gpt-4' }
  };
}
```

#### Example 3: Custom Analysis Service

```typescript
async function callExternalAI(userPrompt: string) {
  const response = await fetch('https://your-service.com/api/v1/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': process.env.EXTERNAL_AI_API_KEY,
    },
    body: JSON.stringify({
      query: userPrompt,
      mode: 'deep_analysis',
      return_metrics: true
    })
  });

  const data = await response.json();
  
  return {
    analysis: data.result.summary,
    metadata: {
      confidence: data.result.confidence,
      topics: data.result.topics,
      recommendations: data.result.recommendations
    }
  };
}
```

### Step 3: Customize Response Combination

In `route.ts` (lines 96-110), modify how responses are combined:

#### Option A: Append External Analysis (Current)

```typescript
let combinedMessage = claudeMessage;

if (externalAIResult && externalAIResult.analysis) {
  combinedMessage = `${claudeMessage}

---
📊 **Additional Analysis:**
${externalAIResult.analysis}`;
}
```

#### Option B: Structured JSON Response

```typescript
// Return separate fields for frontend to handle
return NextResponse.json({ 
  claude: {
    message: claudeMessage,
    usage: usage
  },
  external: {
    analysis: externalAIResult?.analysis,
    metadata: externalAIResult?.metadata
  }
});
```

#### Option C: Priority-Based Response

```typescript
// Use external AI as primary if it has higher confidence
let primaryMessage = claudeMessage;
let secondaryMessage = externalAIResult?.analysis;

if (externalAIResult?.metadata?.confidence > 0.9) {
  // Swap if external AI is more confident
  [primaryMessage, secondaryMessage] = [secondaryMessage, primaryMessage];
}

const combinedMessage = `${primaryMessage}

**Alternative Perspective:**
${secondaryMessage}`;
```

## 🎨 Frontend Customization

If you want to display the external AI response separately in the UI, modify `app/page.tsx`:

```typescript
// Update the interface
interface Message {
  role: 'user' | 'assistant';
  content: string;
  externalAnalysis?: string; // Add this field
}

// In handleSubmit, extract both responses
const data = await response.json();

const assistantMessage: Message = {
  role: 'assistant',
  content: data.message,
  externalAnalysis: data.externalAI?.analysis // Store separately
};

// In the render section, show both
{message.role === 'assistant' && message.externalAnalysis && (
  <div className="mt-2 p-3 bg-purple-50 rounded-lg">
    <p className="text-xs font-semibold text-purple-700">📊 External Analysis</p>
    <p className="text-sm text-gray-700">{message.externalAnalysis}</p>
  </div>
)}
```

## 🚀 Testing

### Test with Placeholder Disabled

The system works even if you don't have an external API yet:

```bash
# Leave EXTERNAL_AI_ENDPOINT commented out
# EXTERNAL_AI_ENDPOINT=https://...
```

The chatbot will work normally with just Claude responses.

### Test with Mock Server

Create a simple test endpoint:

```javascript
// test-server.js
const express = require('express');
const app = express();
app.use(express.json());

app.post('/api/analyze', (req, res) => {
  res.json({
    result: `Mock analysis of: "${req.body.prompt}"`,
    sentiment: 'positive',
    confidence: 0.95
  });
});

app.listen(3001, () => console.log('Mock server on port 3001'));
```

Then set: `EXTERNAL_AI_ENDPOINT=http://localhost:3001/api/analyze`

## 🔍 Debugging

Check the server logs in your terminal running `npm run dev`:

```
Received messages: [...]
Latest user message: "Hello"
Calling external AI with prompt: "Hello"
External AI response: { analysis: "...", metadata: {...} }
Claude response: { content: [...], usage: {...} }
Combined response with external AI data
```

## 💡 Use Cases

1. **Sentiment Analysis**: External API analyzes tone while Claude generates response
2. **Content Moderation**: Check message safety before Claude processes
3. **Fact Checking**: Verify information with specialized fact-check API
4. **Multi-Model Consensus**: Get opinions from multiple AI models
5. **Specialized Analysis**: Use domain-specific models (medical, legal, technical)

## 📊 Response Time

- **Without external AI**: ~1-2 seconds (Claude only)
- **With external AI (parallel)**: ~2-3 seconds (both APIs)
- **Sequential (not recommended)**: ~3-4 seconds (one after another)

Using `Promise.all()` keeps it fast by calling both APIs simultaneously!

## 🛠️ Next Steps

1. ✅ Set `EXTERNAL_AI_ENDPOINT` in `.env.local`
2. ✅ Customize `callExternalAI()` function for your API
3. ✅ Adjust response combination logic
4. ✅ Test with real data
5. ✅ (Optional) Update frontend to display separate responses

---

**Need help?** Check the console logs in your terminal for detailed request/response information!
