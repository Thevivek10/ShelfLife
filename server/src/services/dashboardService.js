const Product = require('../models/Product');
const { EXPIRING_SOON_DAYS, startOfToday, addDays, daysUntil } = require('../utils/dates');

async function getDashboard(ownerId) {
  const today = startOfToday();
  const soon = addDays(today, EXPIRING_SOON_DAYS);

  const sellableBatches = {
    $filter: { input: '$batches', as: 'batch', cond: { $gte: ['$$batch.expiryDate', today] } },
  };

  const [result] = await Product.aggregate([
    { $match: { owner: ownerId } },
    { $set: { sellable: sellableBatches } },
    { $set: { sellableStock: { $sum: '$sellable.quantity' } } },
    {
      // $facet answers three questions with one trip to the database
      $facet: {
        total: [{ $count: 'count' }],
        lowStock: [
          { $match: { $expr: { $lte: ['$sellableStock', '$minStock'] } } },
          { $sort: { sellableStock: 1, name: 1 } },
          { $project: { name: 1, category: 1, minStock: 1, sellableStock: 1 } },
        ],
        batches: [
          { $unwind: '$batches' },
          { $match: { 'batches.quantity': { $gt: 0 }, 'batches.expiryDate': { $lte: soon } } },
          { $sort: { 'batches.expiryDate': 1, name: 1 } },
          {
            $project: {
              _id: '$batches._id',
              productId: '$_id',
              name: 1,
              batchNo: '$batches.batchNo',
              quantity: '$batches.quantity',
              expiryDate: '$batches.expiryDate',
            },
          },
        ],
      },
    },
  ]);

  const batches = result.batches.map((b) => ({ ...b, daysLeft: daysUntil(b.expiryDate) }));
  const expired = batches.filter((batch) => batch.daysLeft < 0);
  const expiringSoon = batches.filter((batch) => batch.daysLeft >= 0);

  return {
    summary: {
      products: result.total[0]?.count || 0,
      lowStock: result.lowStock.length,
      expiringSoon: expiringSoon.length,
      expired: expired.length,
    },
    expiringSoonDays: EXPIRING_SOON_DAYS,
    lowStock: result.lowStock,
    expiringSoon,
    expired,
  };
}

module.exports = { getDashboard };
