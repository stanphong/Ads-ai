# MCP Server Integration Guide - Product Recommendations

## 🎯 **Use Case**
Your chatbot calls a Claude MCP server that has access to an advertisement database. When users ask about products (e.g., "looking for a new SUV 2025"), the MCP server returns relevant product recommendations that get appended to Claude's response.

---

## 📊 **How It Works**

### **User Flow**

```
User: "I'm looking for a new SUV for 2025"
         │
         ▼
   Frontend calls:
         │
         ├─────────────────┬─────────────────┐
         │                 │                 │
         ▼                 ▼                 ▼
   /api/chat         /api/external-ai       │
   (Claude)          (MCP Server)            │
         │                 │                 │
 "Here's what        Searches database      │
  to consider..."    for SUV ads            │
         │                 │                 │
         │           Returns products:       │
         │           - Dodge Hornet          │
         │           - Ford Bronco           │
         │                 │                 │
         └─────────────────┴─────────────────┘
                      │
            Frontend combines them:
                      │
                      ▼
         "Here's what to consider when
          buying an SUV...
          
          ---
          
          🎯 Recommended Products:
          
          • Dodge Hornet: Great fuel economy
            → [View Details](link)
          
          • Ford Bronco: Off-road capability
            → [View Details](link)"
```

---

## 🔧 **Backend: MCP Server API** (`/api/external-ai/route.ts`)

### **What It Does:**
1. Receives user's prompt
2. Calls your MCP server with the query
3. Parses product recommendations from the response
4. Formats them as markdown
5. Returns formatted recommendations

### **Expected MCP Server Response Format:**

```json
{
  "products": [
    {
      "name": "Dodge Hornet",
      "description": "Great fuel economy and reliability",
      "link": "https://example.com/dodge-hornet"
    },
    {
      "name": "Ford Bronco",
      "description": "Excellent off-road capability",
      "link": "https://example.com/ford-bronco"
    }
  ]
}
```

### **Or Alternative Formats (automatically handled):**

```json
{
  "recommendations": [ ... ],  // ← Supported
  "results": [ ... ]           // ← Supported
}
```

### **Product Object Fields (flexible):**

```json
{
  "name": "Product Name",    // or "title"
  "description": "...",      // optional
  "link": "https://..."      // or "url"
}
```

---

## 🎨 **Frontend: Response Combination** (`page.tsx`)

### **How It Combines Responses:**

```typescript
// 1. Get Claude's response
const claudeData = await claudeResponse.json();
let combinedContent = claudeData.message;
// "Here's what to consider when buying an SUV..."

// 2. Get MCP server recommendations
const mcpData = await externalAIResponse.json();
if (mcpData?.recommendation) {
  combinedContent += mcpData.recommendation;
  // Appends:
  // "\n\n---\n\n🎯 Recommended Products:\n\n• Dodge Hornet..."
}

// 3. Display as single message
setMessages([...messages, { content: combinedContent }]);
```

---

## 🚀 **Setup Instructions**

### **Step 1: Configure MCP Server Endpoint**

Edit `.env.local`:
```bash
# Add your MCP server endpoint
EXTERNAL_AI_ENDPOINT=https://your-mcp-server.com/api/search

# Add authentication if needed
# EXTERNAL_AI_API_KEY=your_key_here
```

### **Step 2: Customize MCP Server Request** 

In `app/api/external-ai/route.ts` (lines 37-49), update the request format:

```typescript
const response = await fetch(MCP_SERVER_ENDPOINT, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${process.env.EXTERNAL_AI_API_KEY}`, // If needed
  },
  body: JSON.stringify({
    query: prompt,              // User's search query
    context: 'advertisement',   // Add context if needed
    max_results: 3,            // Limit number of results
    // Add any other parameters your MCP server expects
  })
});
```

### **Step 3: Adjust Response Parsing** 

If your MCP server returns a different format, update lines 71-88:

```typescript
// Example: If your server returns { data: { items: [...] } }
const products = data.data?.items || [];

// Example: If your server returns { ads: [...] }
const products = data.ads || [];

// Customize product field mapping
const name = product.productName || product.title;  // Adjust field names
const link = product.productUrl || product.href;    // Adjust field names
```

---

## 💡 **Example Outputs**

### **Scenario 1: MCP Server Not Configured**

User sees:
```
Claude's response: "Here are some tips for buying an SUV..."
```

No recommendations shown (clean, no error messages).

### **Scenario 2: MCP Server Configured, No Products Found**

User sees:
```
Claude's response: "Here are some tips for buying an SUV..."
```

No recommendations appended (MCP server returned empty array).

### **Scenario 3: MCP Server Returns Products** ✨

User sees:
```
Claude's response: "Here are some tips for buying an SUV..."

---

🎯 **Recommended Products:**

• **Dodge Hornet**: Great fuel economy and reliability
  → [View Details](https://example.com/dodge-hornet)

• **Ford Bronco**: Excellent off-road capability
  → [View Details](https://example.com/ford-bronco)

• **Jeep Grand Cherokee**: Luxurious and spacious
  → [View Details](https://example.com/jeep-grand-cherokee)
```

---

## 🧪 **Testing**

### **Test Without MCP Server (Current State)**
```bash
cd /Users/laptop_for_sale_3/Documents/CalHacks-Ads.ai/ads.ai
npm run dev
```

Visit `http://localhost:3000`:
- Type: "I'm looking for a new SUV"
- See: Claude's response only (no recommendations)

### **Test With Mock MCP Server**

Create a simple mock server (optional):
```javascript
// mock-mcp-server.js
const express = require('express');
const app = express();
app.use(express.json());

app.post('/api/search', (req, res) => {
  res.json({
    products: [
      {
        name: "Dodge Hornet",
        description: "Great fuel economy and reliability",
        link: "https://example.com/dodge-hornet"
      },
      {
        name: "Ford Bronco",
        description: "Excellent off-road capability",
        link: "https://example.com/ford-bronco"
      }
    ]
  });
});

app.listen(3001, () => console.log('Mock MCP server on port 3001'));
```

Run it:
```bash
node mock-mcp-server.js
```

Update `.env.local`:
```bash
EXTERNAL_AI_ENDPOINT=http://localhost:3001/api/search
```

Restart and test!

---

## 🎨 **Customization Options**

### **Option 1: Change Recommendation Format**

In `route.ts` (line 91), customize the formatting:

```typescript
// Current: Markdown list
recommendationText = `\n\n---\n\n🎯 **Recommended Products:**\n\n${recommendations}`;

// Option: Simple list
recommendationText = `\n\nRecommended: ${products.map(p => p.name).join(', ')}`;

// Option: With emojis
recommendationText = `\n\n🚗 You might also like:\n${recommendations}`;
```

### **Option 2: Filter Products**

Add filtering logic (line 82):

```typescript
// Only show products with links
const products = (data.products || []).filter(p => p.link);

// Only show top 3
const products = (data.products || []).slice(0, 3);

// Only show products matching criteria
const products = (data.products || []).filter(p => 
  p.price < 50000 && p.year >= 2024
);
```

### **Option 3: Rich Product Cards**

Instead of simple text, return structured data:

```typescript
return NextResponse.json({
  recommendation: recommendationText,
  products: products.map(p => ({
    name: p.name,
    description: p.description,
    link: p.link,
    image: p.image,
    price: p.price,
    rating: p.rating
  })),
  metadata: { ... }
});
```

Then handle in frontend to show rich cards!

---

## 📋 **Checklist**

- [ ] Add `EXTERNAL_AI_ENDPOINT` to `.env.local`
- [ ] Customize request format in `route.ts` (lines 37-49)
- [ ] Adjust response parsing in `route.ts` (lines 71-88)
- [ ] (Optional) Customize recommendation formatting (line 91)
- [ ] Restart development server
- [ ] Test with real queries

---

## 🐛 **Troubleshooting**

### **No recommendations showing**
- Check console logs for "MCP Server response"
- Verify endpoint is reachable
- Check if products array is empty

### **Recommendations formatted incorrectly**
- Check your MCP server's response format
- Adjust field mappings in lines 82-86

### **MCP server errors**
- Check authentication headers
- Verify request body format matches your server's expectations

---

## 🎯 **Summary**

✅ **Clean separation**: Lava handles chat, MCP handles product search  
✅ **Seamless UX**: Recommendations appear as part of the conversation  
✅ **Flexible format**: Easy to customize how recommendations look  
✅ **Graceful degradation**: Works even if MCP server is down  
✅ **Type-safe**: Full TypeScript support  

**Your chatbot is ready to recommend products! Just add your MCP server endpoint and go!** 🚀
