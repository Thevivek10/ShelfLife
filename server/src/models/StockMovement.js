const mongoose = require('mongoose');

const MOVEMENT_TYPES = ['ADDED', 'SOLD', 'REMOVED'];

const stockMovementSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    // Copied, so the history still makes sense after a product is renamed or deleted
    productName: { type: String, required: true },
    type: { type: String, enum: MOVEMENT_TYPES, required: true },
    quantity: { type: Number, required: true, min: 1 },
    batches: [{ _id: false, batchNo: String, quantity: Number, expiryDate: Date }],
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);

stockMovementSchema.index({ owner: 1, createdAt: -1 });

module.exports = mongoose.model('StockMovement', stockMovementSchema);
module.exports.MOVEMENT_TYPES = MOVEMENT_TYPES;
