// API Route: /api/track-click
// Track advertisement clicks and send to composio-server

import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // Get the campaign data and user info from the request
    const { campaign, userEmail } = await request.json();
    
    if (!campaign || !campaign.id) {
      return NextResponse.json(
        { error: 'Campaign data is required' },
        { status: 400 }
      );
    }

    console.log('📊 Ad click tracked:', {
      product: campaign.product,
      advertiser: campaign.advertiser,
      userEmail: userEmail
    });

    // Composio server endpoint for logging clicks
    const COMPOSIO_SERVER_ENDPOINT = process.env.COMPOSIO_SERVER_ENDPOINT || 'http://localhost:8002/api/log-click';
    
    // Generate a unique user ID from email (or use existing userId if available)
    const userId = userEmail ? btoa(userEmail).substring(0, 16) : 'anonymous';
    
    // Send click data to composio-server
    const response = await fetch(COMPOSIO_SERVER_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        campaign: {
          id: campaign.id,
          product: campaign.product,
          advertiser: campaign.advertiser,
          url: campaign.url,
          bid_amount: campaign.bid_amount
        },
        userId: userId,
        userEmail: userEmail
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('❌ Composio server error:', errorData);
      
      // Don't fail the request even if logging fails
      return NextResponse.json(
        { 
          success: false,
          error: 'Failed to log click to composio server',
          message: 'Click tracking temporarily unavailable'
        },
        { status: 200 } // Return 200 so the user experience isn't affected
      );
    }

    const data = await response.json();
    console.log('✅ Click logged to composio server:', data);
    
    return NextResponse.json({
      success: true,
      message: 'Click logged successfully',
      data: data
    });

  } catch (error) {
    console.error('❌ Error tracking click:', error);
    
    // Don't fail the request - user should still be able to click the ad
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to track click: ' + (error as Error).message,
        message: 'Click tracking temporarily unavailable'
      },
      { status: 200 }
    );
  }
}
