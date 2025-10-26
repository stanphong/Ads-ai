// services/emailService.js
import config from '../config.js';
import { Composio } from 'composio-core';
import { 
  getAdminNotificationTemplate, 
  getUserFollowUpTemplate, 
  getUserThankYouTemplate,
  getUrgentClickNotificationTemplate 
} from '../templates/emailTemplates.js';

const composio = new Composio({ apiKey: config.COMPOSIO_API_KEY });

// Get the entity for executing actions
async function getEntity() {
  return composio.getEntity(config.COMPOSIO_ENTITY_ID);
}

// Send admin notification when ad is shown
export async function sendAdminImpressionNotification(data) {
  const { campaign, userId, userEmail, userPrompt } = data;

  try {
    console.log('📧 Sending admin notification email...');

    const emailContent = getAdminNotificationTemplate({
      campaign,
      userId,
      userEmail,
      userPrompt,
      type: 'impression'
    });

    const entity = await getEntity();
    await entity.execute({
      actionName: 'GMAIL_SEND_EMAIL',
      params: {
        recipient_email: config.ADMIN_EMAIL,
        subject: emailContent.subject,
        body: emailContent.body
      }
    });

    console.log('✅ Admin notification sent');
    return { success: true };

  } catch (error) {
    console.error('❌ Error sending admin notification:', error);
    throw error;
  }
}

// Send urgent admin notification when ad is clicked
export async function sendAdminClickNotification(data) {
  const { campaign, userId, userEmail } = data;

  try {
    console.log('🚨 Sending urgent admin notification...');

    const emailContent = getUrgentClickNotificationTemplate({
      campaign,
      userId,
      userEmail
    });

    const entity = await getEntity();
    await entity.execute({
      actionName: 'GMAIL_SEND_EMAIL',
      params: {
        recipient_email: config.ADMIN_EMAIL,
        subject: emailContent.subject,
        body: emailContent.body
      }
    });

    console.log('✅ Urgent admin notification sent');
    return { success: true };

  } catch (error) {
    console.error('❌ Error sending urgent notification:', error);
    throw error;
  }
}

// Send follow-up email to user (24h after impression)
export async function sendUserFollowUpEmail(data) {
  const { campaign, userEmail, userPrompt } = data;

  try {
    console.log(`📧 Sending follow-up email to ${userEmail}...`);

    const emailContent = getUserFollowUpTemplate({
      campaign,
      userPrompt
    });

    const entity = await getEntity();
    await entity.execute({
      actionName: 'GMAIL_SEND_EMAIL',
      params: {
        recipient_email: userEmail,
        subject: emailContent.subject,
        body: emailContent.body
      }
    });

    console.log('✅ User follow-up email sent');
    return { success: true };

  } catch (error) {
    console.error('❌ Error sending follow-up email:', error);
    throw error;
  }
}

// Send immediate thank you email when user clicks ad
export async function sendUserThankYouEmail(data) {
  const { campaign, userEmail } = data;

  try {
    console.log(`📧 Sending thank you email to ${userEmail}...`);

    const emailContent = getUserThankYouTemplate({ campaign });

    const entity = await getEntity();
    await entity.execute({
      actionName: 'GMAIL_SEND_EMAIL',
      params: {
        recipient_email: userEmail,
        subject: emailContent.subject,
        body: emailContent.body
      }
    });

    console.log('✅ Thank you email sent');
    return { success: true };

  } catch (error) {
    console.error('❌ Error sending thank you email:', error);
    throw error;
  }
}