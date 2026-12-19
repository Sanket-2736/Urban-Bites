import mongoose from 'mongoose';

const cafeSettingsSchema = new mongoose.Schema(
  {
    cafeName: {
      type: String,
      required: [true, 'Cafe name is required'],
      trim: true,
    },
    cafeEmail: {
      type: String,
      lowercase: true,
    },
    cafeMobile: {
      type: String,
    },
    cafeAddress: {
      type: String,
      trim: true,
    },
    cafeCity: {
      type: String,
      trim: true,
    },
    cafeState: {
      type: String,
      trim: true,
    },
    cafePincode: {
      type: String,
      trim: true,
    },
    openingTime: {
      type: String,
    },
    closingTime: {
      type: String,
    },
    dineInEnabled: {
      type: Boolean,
      default: true,
    },
    takeawayEnabled: {
      type: Boolean,
      default: true,
    },
    maxTablesAvailable: {
      type: Number,
      default: 10,
    },
    cafeDescription: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    cafeLogoUrl: {
      type: String,
      default: null,
    },
    contactNumber: {
      type: String,
    },
    contactEmail: {
      type: String,
      lowercase: true,
    },
    address: {
      street: String,
      city: String,
      state: String,
      postalCode: String,
      country: String,
    },
    openingHours: {
      monday: { open: String, close: String },
      tuesday: { open: String, close: String },
      wednesday: { open: String, close: String },
      thursday: { open: String, close: String },
      friday: { open: String, close: String },
      saturday: { open: String, close: String },
      sunday: { open: String, close: String },
    },
    socialMedia: {
      facebook: String,
      instagram: String,
      twitter: String,
      whatsapp: String,
    },
    upiId: {
      type: String,
    },
    paymentQrCodeUrl: {
      type: String,
    },
    paymentInstructions: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.CafeSettings || mongoose.model('CafeSettings', cafeSettingsSchema);
