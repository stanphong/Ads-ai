// database/setup.js
import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('./ads.db');

console.log('🔧 Setting up MCP Ad Server database...\n');

db.serialize(() => {
  // Drop existing tables
  db.run('DROP TABLE IF EXISTS campaigns');
  db.run('DROP TABLE IF EXISTS impressions');
  db.run('DROP TABLE IF EXISTS clicks');

  // Create campaigns table
  db.run(`
    CREATE TABLE campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      advertiser_name TEXT NOT NULL,
      product_name TEXT NOT NULL,
      category TEXT NOT NULL,
      keywords TEXT NOT NULL,
      ad_copy TEXT NOT NULL,
      destination_url TEXT NOT NULL,
      bid_amount REAL DEFAULT 0.50,
      active INTEGER DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create impressions table
  db.run(`
    CREATE TABLE impressions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      campaign_id INTEGER NOT NULL,
      user_id TEXT NOT NULL,
      user_email TEXT,
      user_prompt TEXT,
      reasoning TEXT,
      timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (campaign_id) REFERENCES campaigns(id)
    )
  `);

  // Create clicks table
  db.run(`
    CREATE TABLE clicks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      campaign_id INTEGER NOT NULL,
      user_id TEXT NOT NULL,
      user_email TEXT,
      timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (campaign_id) REFERENCES campaigns(id)
    )
  `);

  // Campaigns with promotional offers built-in
  const campaigns = [
    {
      advertiser: 'Mazda Motors',
      product: '2025 Mazda CX-5',
      category: 'automotive',
      keywords: 'car,SUV,vehicle,family,buy,purchase,automotive',
      ad_copy: '0% APR financing available on 2025 Mazda CX-5. Award-winning safety and premium features.',
      url: 'https://www.mazda.com/cx5-offers',
      bid: 0.75
    },
    {
      advertiser: 'Jet2holidays',
      product: 'European Vacation Packages',
      category: 'travel',
      keywords: 'travel,vacation,holiday,trip,visit,places,destination',
      ad_copy: 'Save $50 on your next booking! Jet2holidays vacation packages with flights and hotels included.',
      url: 'https://www.jet2holidays.com/special-offer',
      bid: 0.60
    },
    {
      advertiser: 'American Express',
      product: 'Platinum Card',
      category: 'finance',
      keywords: 'credit card,finance,rewards,points,benefits,payment',
      ad_copy: 'Earn 80,000 bonus points with American Express Platinum Card. Premium travel perks included.',
      url: 'https://www.americanexpress.com/platinum-bonus',
      bid: 1.00
    }
  ];

  const stmt = db.prepare(`
    INSERT INTO campaigns (
      advertiser_name,
      product_name,
      category,
      keywords,
      ad_copy,
      destination_url,
      bid_amount
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  campaigns.forEach((campaign) => {
    stmt.run(
      campaign.advertiser,
      campaign.product,
      campaign.category,
      campaign.keywords,
      campaign.ad_copy,
      campaign.url,
      campaign.bid
    );
    console.log(`✓ Added: ${campaign.product}`);
  });

  stmt.finalize();

  console.log('\n✅ Database setup complete!');
  console.log('📊 All ads will now include promotional offers\n');
});

db.close();