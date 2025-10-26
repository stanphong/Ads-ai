// server.js
import express from 'express';
import cors from 'cors';
import config from './config.js';
import { 
  logImpressionToSheet, 
  logClickToSheet, 
  getAnalyticsFromSheet 
} from './services/googleSheets.js';
import { 
  sendAdminImpressionNotification, 
  sendAdminClickNotification,
  sendUserThankYouEmail 
} from './services/emailService.js';
import { 
  scheduleFollowUpEmail, 
  startEmailScheduler,
  getScheduledEmailsCount 
} from './services/scheduler.js';

const app = express();
const PORT = config.PORT;

// Middleware
app.use(cors({
  origin: config.ALLOWED_ORIGINS
}));
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`\n📥 ${req.method} ${req.path}`);
  next();
});

// Start email scheduler
startEmailScheduler();

// ==========================================
// API ENDPOINTS
// ==========================================

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Composio Workflow Server',
    scheduledEmails: getScheduledEmailsCount(),
    timestamp: new Date().toISOString()
  });
});

// Log impression (when user sees ad)
app.post('/api/log-impression', async (req, res) => {
  try {
    const { campaign, userId, userEmail, userPrompt, reasoning } = req.body;

    if (!campaign || !userId || !userEmail) {
      return res.status(400).json({
        error: 'campaign, userId, and userEmail are required'
      });
    }

    console.log(`\n🎯 Processing impression for: ${campaign.product}`);

    const timestamp = new Date().toISOString();

    // 1. Log to Google Sheets
    await logImpressionToSheet({
      campaign,
      userId,
      userEmail,
      userPrompt,
      reasoning,
      timestamp
    });

    // 2. Send admin notification
    await sendAdminImpressionNotification({
      campaign,
      userId,
      userEmail,
      userPrompt
    });

    // 3. Schedule follow-up email to user (24h later, or immediate in demo mode)
    const scheduleResult = scheduleFollowUpEmail({
      campaign,
      userEmail,
      userPrompt
    });

    console.log('✅ All impression workflows completed');

    res.json({
      success: true,
      message: 'Impression logged and workflows triggered',
      scheduled: scheduleResult
    });

  } catch (error) {
    console.error('❌ Error in log-impression:', error);
    res.status(500).json({
      error: 'Failed to log impression',
      message: error.message
    });
  }
});

// Log click (when user clicks ad)
app.post('/api/log-click', async (req, res) => {
  try {
    const { campaign, userId, userEmail } = req.body;

    if (!campaign || !userId || !userEmail) {
      return res.status(400).json({
        error: 'campaign, userId, and userEmail are required'
      });
    }

    console.log(`\n🖱️ Processing click for: ${campaign.product}`);

    const timestamp = new Date().toISOString();

    // 1. Log to Google Sheets
    await logClickToSheet({
      campaign,
      userId,
      userEmail,
      timestamp
    });

    // 2. Send urgent admin notification
    await sendAdminClickNotification({
      campaign,
      userId,
      userEmail
    });

    // 3. Send immediate thank you email to user
    await sendUserThankYouEmail({
      campaign,
      userEmail
    });

    console.log('✅ All click workflows completed');

    res.json({
      success: true,
      message: 'Click logged and workflows triggered'
    });

  } catch (error) {
    console.error('❌ Error in log-click:', error);
    res.status(500).json({
      error: 'Failed to log click',
      message: error.message
    });
  }
});

// Get analytics from Google Sheets
app.get('/api/analytics', async (req, res) => {
  try {
    const analytics = await getAnalyticsFromSheet();

    res.json({
      ...analytics,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Error fetching analytics:', error);
    res.status(500).json({
      error: 'Failed to fetch analytics',
      message: error.message
    });
  }
});

// Test email endpoint (for debugging)
app.post('/api/test-email', async (req, res) => {
  try {
    const { type, userEmail } = req.body;

    const testCampaign = {
      id: 1,
      product: 'Test Product',
      advertiser: 'Test Advertiser',
      ad_copy: 'This is a test ad',
      url: 'https://example.com',
      bid_amount: 0.50
    };

    if (type === 'follow-up') {
      await scheduleFollowUpEmail({
        campaign: testCampaign,
        userEmail: userEmail || 'test@example.com',
        userPrompt: 'test query'
      });
    } else if (type === 'thank-you') {
      await sendUserThankYouEmail({
        campaign: testCampaign,
        userEmail: userEmail || 'test@example.com'
      });
    }

    res.json({ success: true, message: 'Test email sent' });

  } catch (error) {
    console.error('Error sending test email:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {
  console.log(`\n🚀 Composio Workflow Server running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`📊 Analytics: http://localhost:${PORT}/api/analytics`);
  console.log(`\n💡 Ready to automate workflows!\n`);
  console.log(`📧 Demo Mode: ${config.DEMO_MODE ? 'ON (immediate emails)' : 'OFF (24h delay)'}\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n👋 Shutting down gracefully...');
  process.exit(0);
});