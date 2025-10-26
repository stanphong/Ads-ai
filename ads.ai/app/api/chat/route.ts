// API Route: /api/chat
// Anthropic Claude integration with Lava

import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // Check for Lava API key
    if (!process.env.LAVA_API_KEY) {
      return NextResponse.json(
        { error: 'LAVA_API_KEY is not configured. Please add it to your .env.local file.' },
        { status: 500 }
      );
    }

    // Get the messages and user email from the request body
    const { messages, userEmail } = await request.json();
    console.log('Received messages:', messages);
    console.log('User email:', userEmail); // Log email for backend processing

    // Create the Lava forward token
    const lavaForwardToken = {
      secret_key: process.env.LAVA_API_KEY,
      connection_secret: process.env.LAVA_SELF_CONNECTION_SECRET,
      product_secret: process.env.LAVA_SELF_PRODUCT_SECRET
    };

    // Encode the forward token using base64
    const encodedForwardToken = Buffer.from(JSON.stringify(lavaForwardToken)).toString('base64');

    // Configure the Lava API URL for Anthropic Claude
    const lavaForwardUrl = process.env.LAVA_FORWARD_URL || 'https://api.lavapayments.com/v1/forward?u=';
    const chatEndpoint = process.env.AI_CHAT_URL || 'https://api.anthropic.com/v1/messages';
    const lavaApiUrl = lavaForwardUrl + chatEndpoint;
    const model = 'claude-sonnet-4-5-20250929';

    // System prompt to format responses nicely
    const systemPrompt = `You are a helpful AI assistant. When providing answers, format your responses using clean Markdown structure:

1. Use a main heading (# Title) for the topic
2. Use subheadings (## Section) for major points
3. Use bold (**text**) to highlight key information
4. Use bullet points (-) for lists
5. Use emoji sparingly to add visual interest (⭐ ❄️ 🎯 ✅ etc.)
6. Include a "Quick Tips" or "Bottom Line" section at the end when relevant
7. Keep formatting clean, organized, and easy to scan

Make responses informative, well-structured, and visually appealing.`;

    // Add system message to the messages array
    const messagesWithSystem = [
      { role: 'user', content: systemPrompt },
      { role: 'assistant', content: 'I understand. I will format all my responses using clean Markdown with headers, bullet points, bold text, and occasional emoji to make them easy to read and visually appealing.' },
      ...messages
    ];

    // Call the Lava API with Anthropic format
    const response = await fetch(lavaApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': encodedForwardToken,  // Anthropic uses x-api-key
        'anthropic-version': '2023-06-01'  // Required by Anthropic
      },
      body: JSON.stringify({
        model,
        max_tokens: 1024,  // Required by Anthropic
        messages: messagesWithSystem
      })
    });

    // Check for errors
    if (!response.ok) {
      const errorData = await response.text();
      console.error('Lava API error:', errorData);
      return NextResponse.json(
        { error: 'Failed to get response from Lava API. Check your endpoint and API key.' },
        { status: response.status }
      );
    }

    // Parse and return the response
    const data = await response.json();
    console.log('Claude response:', data);

    // Anthropic returns content array (not choices array like OpenAI)
    const aiMessage = data.content[0].text;

    // Also return usage data if available
    const usage = data.usage || {};

    return NextResponse.json({ 
      message: aiMessage,
      usage: {
        inputTokens: usage.input_tokens || 0,
        outputTokens: usage.output_tokens || 0,
        totalTokens: (usage.input_tokens || 0) + (usage.output_tokens || 0)
      }
    });

  } catch (error) {
    console.error('Error in chat API:', error);
    return NextResponse.json(
      { error: 'Failed to get response from AI: ' + (error as Error).message },
      { status: 500 }
    );
  }
}
