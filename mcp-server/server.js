// server.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { getAllCampaigns, logImpression, logClick, getAnalytics } from './database/db.js';
import { findRelevantAd } from './services/adMatcher.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8001;

// Middleware
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*'
}));
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`\n📥 ${req.method} ${req.path}`);
  next();
});

// ==========================================
// API ENDPOINTS
// ==========================================

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'MCP Ad Server',
    timestamp: new Date().toISOString()
  });
});

// Main endpoint: Query for relevant ads
app.post('/api/query-ads', async (req, res) => {
  try {
    const { user_prompt, keywords, category } = req.body;

    if (!user_prompt) {
      return res.status(400).json({
        error: 'user_prompt is required'
      });
    }

    console.log(`\n🔍 Query received: "${user_prompt}"`);

    // Get all available campaigns
    const campaigns = await getAllCampaigns();

    // Use Claude to find the most relevant ad
    const result = await findRelevantAd(user_prompt, campaigns);

    res.json({
      ...result,
      total_available_ads: campaigns.length,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error in query-ads:', error);
    res.status(500).json({
      error: 'Failed to query ads',
      message: error.message
    });
  }
});

// Log impression
app.post('/api/log-impression', async (req, res) => {
  try {
    const { campaign_id, user_id, user_email, user_prompt, reasoning } = req.body;

    if (!campaign_id || !user_id) {
      return res.status(400).json({
        error: 'campaign_id and user_id are required'
      });
    }

    await logImpression({
      campaign_id,
      user_id,
      user_email,
      user_prompt,
      reasoning
    });

    console.log(`✅ Impression logged: Campaign ${campaign_id}, User ${user_id}`);

    res.json({
      success: true,
      message: 'Impression logged successfully'
    });

  } catch (error) {
    console.error('Error logging impression:', error);
    res.status(500).json({
      error: 'Failed to log impression',
      message: error.message
    });
  }
});

// Log click
app.post('/api/log-click', async (req, res) => {
  try {
    const { campaign_id, user_id, user_email } = req.body;

    if (!campaign_id || !user_id) {
      return res.status(400).json({
        error: 'campaign_id and user_id are required'
      });
    }

    await logClick({
      campaign_id,
      user_id,
      user_email
    });

    console.log(`🖱️ Click logged: Campaign ${campaign_id}, User ${user_id}`);

    res.json({
      success: true,
      message: 'Click logged successfully'
    });

  } catch (error) {
    console.error('Error logging click:', error);
    res.status(500).json({
      error: 'Failed to log click',
      message: error.message
    });
  }
});

// Get analytics
app.get('/api/analytics', async (req, res) => {
  try {
    const analytics = await getAnalytics();

    res.json({
      ...analytics,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({
      error: 'Failed to fetch analytics',
      message: error.message
    });
  }
});

// Get all campaigns (for debugging)
app.get('/api/campaigns', async (req, res) => {
  try {
    const campaigns = await getAllCampaigns();
    res.json({ campaigns });
  } catch (error) {
    console.error('Error fetching campaigns:', error);
    res.status(500).json({
      error: 'Failed to fetch campaigns',
      message: error.message
    });
  }
});

// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {
  console.log(`\n🚀 MCP Ad Server running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`📊 Analytics: http://localhost:${PORT}/api/analytics`);
  console.log(`\n💡 Ready to serve intelligent ads!\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n👋 Shutting down gracefully...');
  process.exit(0);
});