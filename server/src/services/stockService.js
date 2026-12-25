const StockMovement = require('../models/StockMovement');
const AppError = require('../utils/AppError');
const { daysUntil } = require('../utils/dates');

// Decides which batches a sale should use, earliest expiry first.
// It changes nothing, so it can be tested without a database.
function planSale(batches, quantity) {
  const sellable = [...batches]
    .filter((batch) => batch.quantity > 0 && daysUntil(batch.expiryDate) >= 0)
    .sort((a, b) => a.expiryDate - b.expiryDate);

  const available = sellable.reduce((total, batch) => total + batch.quantity, 0);
  if (quantity > available) {
    throw new AppError(409, `Not enough stock. Only ${available} available to sell`);
  }

  const picks = [];
  let remaining = quantity;
  for (const batch of sellable) {
    if (remaining === 0) break;
    const taken = Math.min(batch.quantity, remaining);
    picks.push({ batch, taken });
    remaining -= taken;
  }
  return picks;
}

function recordMovement(product, type, lines) {
  return StockMovement.create({
    owner: product.owner,
    product: product.id,
    productName: product.name,
    type,
    quantity: lines.reduce((total, line) => total + line.quantity, 0),
    batches: lines,
  });
}

const toLine = (batch, quantity) => ({
  batchNo: batch.batchNo,
  expiryDate: batch.expiryDate,
  quantity,
});

async function addBatch(product, { batchNo, quantity, expiryDate }) {
  if (product.batches.some((batch) => batch.batchNo === batchNo)) {
    throw new AppError(409, `Batch ${batchNo} already exists for this product`);
  }

  product.batches.push({ batchNo, quantity, expiryDate });
  await product.save();
  return recordMovement(product, 'ADDED', [toLine(product.batches.at(-1), quantity)]);
}

async function sellStock(product, quantity) {
  const picks = planSale(product.batches, quantity);
  picks.forEach(({ batch, taken }) => {
    batch.quantity -= taken;
  });

  await product.save();
  return recordMovement(
    product,
    'SOLD',
    picks.map(({ batch, taken }) => toLine(batch, taken)),
  );
}

// Used to throw away expired stock or undo a batch entered by mistake
async function removeBatch(product, batchId) {
  const batch = product.batches.id(batchId);
  if (!batch) throw new AppError(404, 'Batch not found');

  const line = toLine(batch, batch.quantity);
  batch.deleteOne();
  await product.save();
  return line.quantity > 0 ? recordMovement(product, 'REMOVED', [line]) : null;
}

module.exports = { planSale, addBatch, sellStock, removeBatch };
