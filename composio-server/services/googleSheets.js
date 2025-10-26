// services/googleSheets.js
import config from '../config.js';
import { Composio } from 'composio-core';

const composio = new Composio({ apiKey: config.COMPOSIO_API_KEY });

// Get the entity for executing actions
async function getEntity() {
  // Use entity ID from config (can be set via environment variable)
  return composio.getEntity(config.COMPOSIO_ENTITY_ID);
}

// Log impression to Google Sheets
export async function logImpressionToSheet(data) {
  const { campaign, userId, userEmail, userPrompt, reasoning, timestamp } = data;

  try {
    console.log('📊 Logging impression to Google Sheets...');

    const entity = await getEntity();
    const result = await entity.execute({
      actionName: 'GOOGLESHEETS_SPREADSHEETS_VALUES_APPEND',
      params: {
        spreadsheetId: config.GOOGLE_SHEET_ID,
        range: 'Impressions!A:H',
        valueInputOption: 'USER_ENTERED',
        values: [[
          timestamp || new Date().toISOString(),
          userId,
          userEmail,
          campaign.id,
          campaign.advertiser,
          campaign.product,
          userPrompt,
          reasoning
        ]]
      }
    });

    console.log('✅ Impression logged to Google Sheets');
    return { success: true };

  } catch (error) {
    console.error('❌ Error logging impression to Sheets:', error);
    throw error;
  }
}

// Log click to Google Sheets
export async function logClickToSheet(data) {
  const { campaign, userId, userEmail, timestamp } = data;

  try {
    console.log('📊 Logging click to Google Sheets...');

    const entity = await getEntity();
    const result = await entity.execute({
      actionName: 'GOOGLESHEETS_SPREADSHEETS_VALUES_APPEND',
      params: {
        spreadsheetId: config.GOOGLE_SHEET_ID,
        range: 'Clicks!A:E',
        valueInputOption: 'USER_ENTERED',
        values: [[
          timestamp || new Date().toISOString(),
          userId,
          userEmail,
          campaign.id,
          campaign.product
        ]]
      }
    });

    console.log('✅ Click logged to Google Sheets');
    return { success: true };

  } catch (error) {
    console.error('❌ Error logging click to Sheets:', error);
    throw error;
  }
}

// Get analytics from Google Sheets
export async function getAnalyticsFromSheet() {
  try {
    console.log('📊 Fetching analytics from Google Sheets...');

    const entity = await getEntity();

    // Get impressions
    const impressionsData = await entity.execute({
      actionName: 'GOOGLESHEETS_BATCH_GET',
      params: {
        spreadsheetId: config.GOOGLE_SHEET_ID,
        ranges: ['Impressions!A2:H']
      }
    });

    // Get clicks
    const clicksData = await entity.execute({
      actionName: 'GOOGLESHEETS_BATCH_GET',
      params: {
        spreadsheetId: config.GOOGLE_SHEET_ID,
        ranges: ['Clicks!A2:E']
      }
    });

    const impressions = impressionsData?.valueRanges?.[0]?.values || [];
    const clicks = clicksData?.valueRanges?.[0]?.values || [];

    // Calculate metrics
    const totalImpressions = impressions.length;
    const totalClicks = clicks.length;
    const ctr = totalImpressions > 0 
      ? ((totalClicks / totalImpressions) * 100).toFixed(2) 
      : 0;

    // Group by campaign
    const campaignStats = {};
    
    impressions.forEach(row => {
      const campaignId = row[3];
      if (!campaignStats[campaignId]) {
        campaignStats[campaignId] = {
          campaign_id: campaignId,
          advertiser: row[4],
          product: row[5],
          impressions: 0,
          clicks: 0
        };
      }
      campaignStats[campaignId].impressions++;
    });

    clicks.forEach(row => {
      const campaignId = row[3];
      if (campaignStats[campaignId]) {
        campaignStats[campaignId].clicks++;
      }
    });

    // Calculate CTR for each campaign
    Object.values(campaignStats).forEach(stats => {
      stats.ctr = stats.impressions > 0
        ? ((stats.clicks / stats.impressions) * 100).toFixed(2)
        : 0;
    });

    return {
      totals: {
        impressions: totalImpressions,
        clicks: totalClicks,
        ctr: ctr
      },
      campaigns: Object.values(campaignStats)
    };

  } catch (error) {
    console.error('❌ Error fetching analytics:', error);
    throw error;
  }
}