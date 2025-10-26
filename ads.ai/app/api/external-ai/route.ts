// API Route: /api/external-ai
// Claude MCP Server for Advertisement Database Recommendations

import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // Get the user prompt and email from the request
    const { prompt, userEmail } = await request.json();
    
    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    console.log('MCP Server request for prompt:', prompt);
    console.log('User email:', userEmail);

    // MCP Server endpoint (your advertisement database API)
    const MCP_SERVER_ENDPOINT = process.env.EXTERNAL_AI_ENDPOINT || 'http://localhost:8001/api/query-ads';
    
    // Call your MCP server
    const response = await fetch(MCP_SERVER_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_prompt: prompt,      // Your MCP server expects "user_prompt"
        userEmail: userEmail,     // Pass email for personalization
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('MCP Server error:', errorData);
      return NextResponse.json(
        { 
          recommendation: null,
          error: 'Failed to get recommendations from MCP server',
          metadata: { hasRecommendation: false }
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log('MCP Server response:', data);
    
    // Extract the promotional message from your MCP server response
    // Response format:
    // {
    //   "campaign": { id, advertiser, product, category, ad_copy, url, bid_amount },
    //   "reasoning": "Full message with URL",
    //   "promotional_message": "Short promotional text",
    //   "user_intent": "...",
    //   "relevance_score": 9,
    //   "total_available_ads": 3,
    //   "timestamp": "..."
    // }
    
    let recommendationText = null;
    
    if (data.promotional_message && data.campaign) {
      // Format as a sponsored ad section
      recommendationText = `\n\n---\n\n💼 **Sponsored:** ${data.promotional_message} ${data.campaign.url}`;
    }
    
    return NextResponse.json({
      recommendation: recommendationText,
      campaign: data.campaign || null,
      relevance_score: data.relevance_score || 0,
      user_intent: data.user_intent || '',
      metadata: {
        configured: true,
        hasRecommendation: !!recommendationText,
        total_available_ads: data.total_available_ads || 0
      }
    });

  } catch (error) {
    console.error('Error calling MCP server:', error);
    return NextResponse.json(
      { 
        recommendation: null,
        error: 'Failed to call MCP server: ' + (error as Error).message,
        metadata: { hasRecommendation: false }
      },
      { status: 500 }
    );
  }
}
