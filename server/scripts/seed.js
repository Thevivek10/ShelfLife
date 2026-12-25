// Creates (or resets) one demo account with sample products. Other accounts are not touched.
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const Product = require('../src/models/Product');
const StockMovement = require('../src/models/StockMovement');
const User = require('../src/models/User');
const stockService = require('../src/services/stockService');
const { startOfToday, addDays } = require('../src/utils/dates');

const DEMO_USER = { name: 'Demo Shop', email: 'demo@shelflife.test', password: 'demo-shop-2026' };

// Each batch is [batch number, quantity, days until expiry]
const DEMO_PRODUCTS = [
  {
    name: 'Paracetamol 500mg',
    category: 'Tablets',
    minStock: 20,
    batches: [
      ['P100', 10, 12],
      ['P101', 20, 24],
      ['P102', 40, 210],
    ],
    sell: 15,
  },
  {
    name: 'Cough Syrup 100ml',
    category: 'Syrups',
    minStock: 10,
    batches: [['C201', 6, 95]],
    sell: 2,
  },
  {
    name: 'Vitamin C 60 Tablets',
    category: 'Supplements',
    minStock: 5,
    batches: [
      ['V301', 12, -6],
      ['V302', 25, 320],
    ],
  },
  {
    name: 'Hand Sanitizer 200ml',
    category: 'Hygiene',
    minStock: 8,
    batches: [['H401', 30, 11]],
    sell: 4,
  },
  { name: 'Digital Thermometer', category: 'Devices', minStock: 3, batches: [] },
  {
    name: 'ORS Sachets',
    category: 'General',
    minStock: 25,
    batches: [['O501', 120, 400]],
    sell: 30,
  },
];

async function seed() {
  await connectDB(process.env.MONGO_URI);

  let user = await User.findOne({ email: DEMO_USER.email });
  if (user) {
    user.set(DEMO_USER);
    await user.save();
  } else {
    user = await User.create(DEMO_USER);
  }
  await Product.deleteMany({ owner: user.id });
  await StockMovement.deleteMany({ owner: user.id });

  const today = startOfToday();
  for (const { batches, sell, ...details } of DEMO_PRODUCTS) {
    const product = await Product.create({ ...details, owner: user.id });
    for (const [batchNo, quantity, days] of batches) {
      await stockService.addBatch(product, { batchNo, quantity, expiryDate: addDays(today, days) });
    }
    if (sell) await stockService.sellStock(product, sell);
  }

  console.log(`Demo account ready: ${DEMO_USER.email} / ${DEMO_USER.password}`);
}

seed()
  .catch((err) => {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
