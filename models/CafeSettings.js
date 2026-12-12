import mongoose from 'mongoose';

const cafeSettingsSchema = new mongoose.Schema(
  {
    cafeName: {
      type: String,
      required: [true, 'Cafe name is required'],
      trim: true,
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
      match: [/^[6-9]\d{9}$/, 'Please provide a valid Indian mobile number'],
    },
    contactEmail: {
      type: String,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email',
      ],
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
