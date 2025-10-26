// templates/emailTemplates.js
import config from '../config.js';

export function getAdminNotificationTemplate(data) {
  const { campaign, userId, userEmail, userPrompt, type } = data;

  return {
    subject: `🎯 Ad Impression: ${campaign.product}`,
    body: `
Hi Admin,

A user just viewed an ad on the platform!

📊 IMPRESSION DETAILS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
👤 User Email: ${userEmail}
🆔 User ID: ${userId}
💬 User Query: "${userPrompt}"

🎯 AD DETAILS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📱 Product: ${campaign.product}
🏢 Advertiser: ${campaign.advertiser}
💰 Bid Amount: $${campaign.bid_amount}
🔗 URL: ${campaign.url}

⏰ Time: ${new Date().toLocaleString()}

📊 View Dashboard: ${config.DASHBOARD_URL}

---
AdChat Platform - Automated Notification
    `.trim()
  };
}

export function getUrgentClickNotificationTemplate(data) {
  const { campaign, userId, userEmail } = data;

  return {
    subject: `🚨 URGENT: User Clicked Ad - ${campaign.product}`,
    body: `
🎉 HOT LEAD ALERT!

A user just CLICKED on an advertisement! This is a high-intent prospect.

🔥 CLICK DETAILS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
👤 User Email: ${userEmail}
🆔 User ID: ${userId}

🎯 AD CLICKED:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📱 Product: ${campaign.product}
🏢 Advertiser: ${campaign.advertiser}
💰 Revenue: $${campaign.bid_amount}
🔗 Destination: ${campaign.url}

⏰ Clicked At: ${new Date().toLocaleString()}

✅ ACTIONS TAKEN:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✓ Click logged to tracking sheet
✓ User sent thank you email
✓ Advertiser will be notified

📊 View Full Dashboard: ${config.DASHBOARD_URL}

🎯 RECOMMENDED NEXT STEPS:
1. Review user's search history in the sheet
2. Consider personal outreach to user
3. Forward lead details to advertiser
4. Monitor for conversion

---
AdChat Platform - High Priority Alert
    `.trim()
  };
}

export function getUserFollowUpTemplate(data) {
  const { campaign, userPrompt } = data;

  return {
    subject: `Still interested in ${campaign.product}? Special offer inside! 🎁`,
    body: `
Hi there!

We noticed you were recently searching for: "${userPrompt}"

We wanted to follow up and let you know that ${campaign.product} might be exactly what you're looking for!

🎁 SPECIAL OFFER FOR YOU:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${campaign.ad_copy}

👉 Check it out here: ${campaign.url}

💡 WHY YOU'LL LOVE IT:
This offer is specially curated based on your recent search. Don't miss out on this limited-time promotion!

❓ HAVE QUESTIONS?
Just reply to this email and our team will get back to you within 24 hours.

Or continue chatting with our AI assistant anytime:
${config.MAIN_APP_URL}

Best regards,
The AdChat Team

---
P.S. You're receiving this because you interacted with our AI assistant. 
Reply "STOP" to unsubscribe from promotional emails.
    `.trim()
  };
}

export function getUserThankYouTemplate(data) {
  const { campaign } = data;

  return {
    subject: `Thanks for your interest in ${campaign.product}! 🙏`,
    body: `
Hi!

Thanks for clicking on our recommendation for ${campaign.product}!

We're glad we could help you find what you're looking for. 

🎯 NEXT STEPS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
You should now be on the ${campaign.advertiser} website. Take your time exploring their offer!

If you have any questions or need more recommendations, we're here to help:
- Reply to this email
- Or continue chatting with our AI: ${config.MAIN_APP_URL}

💡 EXCLUSIVE TIP:
Based on your interest, you might also want to check out:
${campaign.ad_copy}

Thanks for using AdChat! We're always here to help you discover great products and services.

Best regards,
The AdChat Team

---
Need help? Just reply to this email.
    `.trim()
  };
}