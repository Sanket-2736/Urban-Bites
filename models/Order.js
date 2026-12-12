import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    productName: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    selectedVariant: {
      name: String,
      price: Number,
    },
    pricePerItem: {
      type: Number,
      required: true,
    },
    itemTotal: {
      type: Number,
      required: true,
    },
  },
  { _id: true }
);

const orderStatusHistorySchema = new mongoose.Schema(
  {
    previousStatus: String,
    newStatus: {
      type: String,
      required: true,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    remarks: String,
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const paymentVerificationSchema = new mongoose.Schema(
  {
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    verificationStatus: {
      type: String,
      enum: ['VERIFIED', 'REJECTED'],
      required: true,
    },
    remarks: String,
    verificationTimestamp: {
      type: Date,
      default: Date.now,
    },
  }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: [orderItemSchema],
    orderType: {
      type: String,
      enum: ['DINE_IN', 'TAKEAWAY'],
      required: true,
    },
    tableNumber: {
      type: Number,
      default: null,
    },
    customerName: {
      type: String,
      required: true,
    },
    customerMobile: {
      type: String,
      required: true,
    },
    customerEmail: {
      type: String,
      required: true,
    },
    specialInstructions: {
      type: String,
      default: '',
    },
    subtotal: {
      type: Number,
      required: true,
    },
    finalAmount: {
      type: Number,
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'SUBMITTED', 'VERIFIED', 'REJECTED'],
      default: 'PENDING',
    },
    orderStatus: {
      type: String,
      enum: ['PAYMENT_PENDING', 'PAYMENT_SUBMITTED', 'PAYMENT_VERIFIED', 'CONFIRMED', 'PREPARING', 'READY', 'COMPLETED', 'REJECTED', 'CANCELLED'],
      default: 'PAYMENT_PENDING',
    },
    idempotencyKey: {
      type: String,
      unique: true,
      sparse: true,
    },
    paymentScreenshot: {
      cloudinaryPublicId: String,
      uploadedAt: Date,
      uploadedBy: mongoose.Schema.Types.ObjectId,
    },
    paymentVerification: paymentVerificationSchema,
    statusHistory: [orderStatusHistorySchema],
  },
  {
    timestamps: true,
  }
);

// Indexes for faster queries
orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ orderId: 1 });
orderSchema.index({ idempotencyKey: 1 }, { sparse: true });
orderSchema.index({ paymentStatus: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1, createdAt: -1 });
orderSchema.index({ createdAt: -1 });

export default mongoose.models.Order || mongoose.model('Order', orderSchema);
