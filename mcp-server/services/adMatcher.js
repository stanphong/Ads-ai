// services/adMatcher.js
import fetch from 'node-fetch';

export async function findRelevantAd(userPrompt, availableAds) {
  console.log(`\n🤖 Claude (via Lava) analyzing prompt: "${userPrompt}"`);
  console.log(`📋 Available ads: ${availableAds.length}`);

  try {
    // Create Lava forward token
    const lavaForwardToken = {
      secret_key: process.env.LAVA_API_KEY,
      connection_secret: process.env.LAVA_SELF_CONNECTION_SECRET,
      product_secret: process.env.LAVA_SELF_PRODUCT_SECRET
    };

    const encodedForwardToken = Buffer.from(JSON.stringify(lavaForwardToken)).toString('base64');

    // Build Lava API URL
    const lavaForwardUrl = process.env.LAVA_FORWARD_URL || 'https://api.lavapayments.com/v1/forward?u=';
    const chatEndpoint = process.env.AI_CHAT_URL || 'https://api.anthropic.com/v1/messages';
    const lavaApiUrl = lavaForwardUrl + chatEndpoint;

    // Updated system prompt - ALWAYS return an ad
    const systemPrompt = `You are an advertising copywriter. Your job is to:
1. Analyze the user's query
2. Pick the MOST relevant ad from the available options (you MUST pick one)
3. Write a short, promotional message that connects the user's query to the ad

You must respond in valid JSON format:
{
  "selected_ad_id": <number - REQUIRED, pick the best match>,
  "relevance_score": <1-10>,
  "promotional_message": "<short promotional message>",
  "user_intent": "<what user wants>"
}

RULES FOR PROMOTIONAL MESSAGE:
- Start with: "Since you're [doing something related to their query]..."
- Mention a benefit, discount, or special offer
- Keep it to ONE sentence, maximum 20 words
- Include words like "offering", "save", "discount", "special deal"
- Be casual and friendly

EXAMPLES:
Query: "best SUVs" → "Since you're shopping for SUVs, Mazda CX-5 is offering 0% APR financing this month"
Query: "visit Paris" → "Since you're planning travel, Jet2holidays has 20% off European packages right now"
Query: "credit cards" → "Since you're exploring credit cards, American Express Platinum offers 80K bonus points"

IMPORTANT: You MUST select an ad even if the match isn't perfect. Pick the closest category match.`;

    const userMessage = `User's query: "${userPrompt}"

Available advertisements:
${availableAds.map((ad, i) => `
${i + 1}. ID: ${ad.id}
   Product: ${ad.product_name}
   Category: ${ad.category}
   Advertiser: ${ad.advertiser_name}
`).join('\n')}

Pick the most relevant ad and write a promotional message. You MUST select one ad.`;

    // Call Claude via Lava
    const response = await fetch(lavaApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': encodedForwardToken,  // Anthropic uses x-api-key, not Authorization
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 512,
        system: systemPrompt,
        messages: [{
          role: 'user',
          content: userMessage
        }]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Lava API error:', errorText);
      throw new Error(`Lava API error: ${response.status}`);
    }

    const data = await response.json();
    const responseText = data.content[0].text;
    
    console.log(`\n📤 Claude's response:\n${responseText}\n`);

    // Parse Claude's JSON response
    // Strip markdown code blocks if present (e.g., ```json ... ```)
    let cleanedResponse = responseText.trim();
    if (cleanedResponse.startsWith('```json')) {
      cleanedResponse = cleanedResponse.replace(/^```json\s*\n?/, '').replace(/\n?```\s*$/, '');
    } else if (cleanedResponse.startsWith('```')) {
      cleanedResponse = cleanedResponse.replace(/^```\s*\n?/, '').replace(/\n?```\s*$/, '');
    }
    
    const analysis = JSON.parse(cleanedResponse);

    // Find the selected ad
    const selectedAd = availableAds.find(ad => ad.id === analysis.selected_ad_id);
    
    if (selectedAd) {
      console.log(`✅ Selected: ${selectedAd.product_name} (Score: ${analysis.relevance_score}/10)`);
      console.log(`💡 Message: ${analysis.promotional_message}`);
      
      // Format the final reasoning with the ad link
      const reasoning = `${analysis.promotional_message} ${selectedAd.destination_url}`;
      
      return {
        campaign: {
          id: selectedAd.id,
          advertiser: selectedAd.advertiser_name,
          product: selectedAd.product_name,
          category: selectedAd.category,
          ad_copy: selectedAd.ad_copy,
          url: selectedAd.destination_url,
          bid_amount: selectedAd.bid_amount
        },
        reasoning: reasoning,
        promotional_message: analysis.promotional_message,
        user_intent: analysis.user_intent,
        relevance_score: analysis.relevance_score
      };
    }

    // Fallback if parsing failed
    throw new Error('Failed to parse ad selection');

  } catch (error) {
    console.error('❌ Error in ad matching:', error);
    
    // Fallback: pick the highest bid ad and create simple message
    return createFallbackAd(userPrompt, availableAds);
  }
}

// Fallback: Always return an ad even if API fails
function createFallbackAd(userPrompt, availableAds) {
  console.log('⚠️ Using fallback ad selection');
  
  // Sort by bid amount (highest first)
  const sortedAds = availableAds.sort((a, b) => b.bid_amount - a.bid_amount);
  const selectedAd = sortedAds[0];

  // Create simple category-based message
  const categoryMessages = {
    'automotive': 'Since you might be interested in vehicles, check out special financing offers on',
    'travel': 'Planning your next adventure? Get exclusive discounts with',
    'finance': 'Looking for better financial benefits? Special rewards available with'
  };

  const baseMessage = categoryMessages[selectedAd.category] || 'You might be interested in';
  const reasoning = `${baseMessage} ${selectedAd.product_name} ${selectedAd.destination_url}`;

  return {
    campaign: {
      id: selectedAd.id,
      advertiser: selectedAd.advertiser_name,
      product: selectedAd.product_name,
      category: selectedAd.category,
      ad_copy: selectedAd.ad_copy,
      url: selectedAd.destination_url,
      bid_amount: selectedAd.bid_amount
    },
    reasoning: reasoning,
    promotional_message: `${baseMessage} ${selectedAd.product_name}`,
    user_intent: "Unknown (fallback mode)",
    relevance_score: 3
  };
}