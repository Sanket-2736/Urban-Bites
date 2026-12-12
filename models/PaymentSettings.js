import mongoose from 'mongoose';

const paymentSettingsSchema = new mongoose.Schema(
  {
    upiId: {
      type: String,
      trim: true,
    },
    paymentDisplayName: {
      type: String,
      trim: true,
    },
    qrCodeCloudinaryId: {
      type: String,
      default: null,
    },
    paymentInstructions: {
      type: String,
      default: 'Please scan the QR code and make payment using your UPI app.',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.PaymentSettings ||
  mongoose.model('PaymentSettings', paymentSettingsSchema);
