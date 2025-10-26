// database/db.js
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

let db = null;

export async function getDatabase() {
  if (db) return db;

  db = await open({
    filename: process.env.DATABASE_PATH || './ads.db',
    driver: sqlite3.Database
  });

  return db;
}

export async function getAllCampaigns() {
  const database = await getDatabase();
  return await database.all('SELECT * FROM campaigns WHERE active = 1');
}

export async function logImpression(data) {
  const database = await getDatabase();
  const { campaign_id, user_id, user_email, user_prompt, reasoning } = data;

  await database.run(
    `INSERT INTO impressions (campaign_id, user_id, user_email, user_prompt, reasoning)
     VALUES (?, ?, ?, ?, ?)`,
    [campaign_id, user_id, user_email, user_prompt, reasoning]
  );

  return { success: true };
}

export async function logClick(data) {
  const database = await getDatabase();
  const { campaign_id, user_id, user_email } = data;

  await database.run(
    `INSERT INTO clicks (campaign_id, user_id, user_email)
     VALUES (?, ?, ?)`,
    [campaign_id, user_id, user_email]
  );

  return { success: true };
}

export async function getAnalytics() {
  const database = await getDatabase();

  const campaigns = await database.all(`
    SELECT 
      c.id,
      c.advertiser_name,
      c.product_name,
      c.category,
      COUNT(DISTINCT i.id) as impressions,
      COUNT(DISTINCT cl.id) as clicks,
      ROUND(CAST(COUNT(DISTINCT cl.id) AS FLOAT) / 
            NULLIF(COUNT(DISTINCT i.id), 0) * 100, 2) as ctr,
      c.bid_amount * COUNT(DISTINCT i.id) as revenue
    FROM campaigns c
    LEFT JOIN impressions i ON c.id = i.campaign_id
    LEFT JOIN clicks cl ON c.id = cl.campaign_id
    WHERE c.active = 1
    GROUP BY c.id
  `);

  const totalImpressions = campaigns.reduce((sum, c) => sum + c.impressions, 0);
  const totalClicks = campaigns.reduce((sum, c) => sum + c.clicks, 0);
  const totalRevenue = campaigns.reduce((sum, c) => sum + c.revenue, 0);

  return {
    campaigns,
    totals: {
      impressions: totalImpressions,
      clicks: totalClicks,
      ctr: totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : 0,
      revenue: totalRevenue.toFixed(2)
    }
  };
}