// services/scheduler.js
import config from '../config.js';
import { sendUserFollowUpEmail } from './emailService.js';

// In-memory queue for scheduled emails (in production, use Redis/Bull/AWS SQS)
const emailQueue = [];

// Schedule follow-up email (24 hours after impression)
export function scheduleFollowUpEmail(data, delayHours = 24) {
  const { campaign, userEmail, userPrompt } = data;

  // In demo mode, send immediately
  if (config.DEMO_MODE) {
    console.log('⚡ DEMO MODE: Sending follow-up email immediately');
    
    setTimeout(async () => {
      try {
        await sendUserFollowUpEmail({ campaign, userEmail, userPrompt });
      } catch (error) {
        console.error('Error sending immediate demo email:', error);
      }
    }, 5000); // 5 seconds delay for demo
    
    return { scheduled: true, demoMode: true };
  }

  // Production: Schedule for later
  const scheduledTime = new Date();
  scheduledTime.setHours(scheduledTime.getHours() + delayHours);

  const emailTask = {
    id: `${userEmail}-${Date.now()}`,
    scheduledTime,
    data: { campaign, userEmail, userPrompt }
  };

  emailQueue.push(emailTask);

  console.log(`📅 Follow-up email scheduled for ${scheduledTime.toLocaleString()}`);

  return { scheduled: true, scheduledTime };
}

// Process scheduled emails (runs every minute)
export function startEmailScheduler() {
  setInterval(() => {
    const now = new Date();
    
    // Find emails that should be sent now
    const emailsToSend = emailQueue.filter(task => task.scheduledTime <= now);
    
    if (emailsToSend.length > 0) {
      console.log(`📧 Processing ${emailsToSend.length} scheduled emails...`);
      
      emailsToSend.forEach(async (task) => {
        try {
          await sendUserFollowUpEmail(task.data);
          
          // Remove from queue
          const index = emailQueue.indexOf(task);
          if (index > -1) {
            emailQueue.splice(index, 1);
          }
        } catch (error) {
          console.error('Error sending scheduled email:', error);
        }
      });
    }
  }, 60000); // Check every minute

  console.log('📅 Email scheduler started');
}

// Get scheduled emails count (for monitoring)
export function getScheduledEmailsCount() {
  return emailQueue.length;
}