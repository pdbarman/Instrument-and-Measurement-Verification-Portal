const mongoose = require('mongoose');

const verificationRequestSchema = new mongoose.Schema(
  {
    requestId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    applicantUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    applicantRole: {
      type: String,
      required: true,
      trim: true,
    },
    licenseId: {
      type: String,
      required: true,
      trim: true,
    },
    businessName: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    instrumentType: {
      type: String,
      required: true,
      trim: true,
    },
    capacity: {
      type: String,
      trim: true,
      default: '',
    },
    serialNo: {
      type: String,
      required: true,
      trim: true,
    },
    modelNo: {
      type: String,
      required: true,
      trim: true,
    },
    preferredDate: {
      type: String,
      default: '',
    },
    requestType: {
      type: String,
      default: 'Initial Verification',
    },
    notes: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Verified', 'Rejected'],
      default: 'Pending',
    },
    autoVerified: {
      type: Boolean,
      default: false,
    },
    matchedManufacturerRequestId: {
      type: String,
      default: '',
    },
    verificationDetails: {
      standardWeight: String,
      observedWeight: String,
      sealStatus: String,
      inspectionDate: String,
      remarks: String,
      verifiedBy: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('VerificationRequest', verificationRequestSchema);