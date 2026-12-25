const mongoose = require('mongoose');
const { EXPIRING_SOON_DAYS, daysUntil } = require('../utils/dates');

const wholeNumber = { validator: Number.isInteger, message: '{PATH} must be a whole number' };
const toJSON = { virtuals: true, versionKey: false };

const batchSchema = new mongoose.Schema(
  {
    batchNo: { type: String, required: [true, 'Batch number is required'], trim: true },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0, 'Quantity cannot be negative'],
      validate: wholeNumber,
    },
    expiryDate: { type: Date, required: [true, 'Expiry date is required'] },
  },
  { toJSON },
);

batchSchema.virtual('daysLeft').get(function daysLeft() {
  return daysUntil(this.expiryDate);
});

batchSchema.virtual('status').get(function status() {
  if (this.daysLeft < 0) return 'expired';
  return this.daysLeft <= EXPIRING_SOON_DAYS ? 'expiring' : 'ok';
});

const productSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: [true, 'Product name is required'], trim: true },
    category: { type: String, trim: true, default: 'General' },
    minStock: {
      type: Number,
      default: 0,
      min: [0, 'Minimum stock cannot be negative'],
      validate: wholeNumber,
    },
    batches: [batchSchema],
  },
  // optimisticConcurrency rejects a save if another request changed the product first
  { timestamps: true, optimisticConcurrency: true, toJSON },
);

// One owner cannot have the same product twice, ignoring upper/lower case
productSchema.index(
  { owner: 1, name: 1 },
  { unique: true, collation: { locale: 'en', strength: 2 } },
);

// Expired stock does not count, because it cannot be sold
productSchema.virtual('sellableStock').get(function sellableStock() {
  return this.batches
    .filter((batch) => batch.status !== 'expired')
    .reduce((total, batch) => total + batch.quantity, 0);
});

productSchema.virtual('stockStatus').get(function stockStatus() {
  if (this.sellableStock === 0) return 'out';
  return this.sellableStock <= this.minStock ? 'low' : 'ok';
});

module.exports = mongoose.model('Product', productSchema);
