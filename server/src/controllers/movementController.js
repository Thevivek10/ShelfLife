const { matchedData } = require('express-validator');
const StockMovement = require('../models/StockMovement');

const PAGE_SIZE = 20;

async function listMovements(req, res) {
  const { type, page = 1 } = matchedData(req, { locations: ['query'] });
  const filter = { owner: req.user.id, ...(type && { type }) };

  const [movements, total] = await Promise.all([
    StockMovement.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE),
    StockMovement.countDocuments(filter),
  ]);

  res.json({ movements, page, total, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) });
}

module.exports = { listMovements };
