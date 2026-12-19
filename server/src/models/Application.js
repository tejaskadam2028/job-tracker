const mongoose = require('mongoose');

const STATUSES = ['Wishlist', 'Applied', 'Online Assessment', 'Interview', 'Offer', 'Rejected'];

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: {
      type: String,
      required: [true, 'Company is required'],
      trim: true,
      minlength: [2, 'Company must be at least 2 characters'],
      maxlength: [100, 'Company must be at most 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
      minlength: [2, 'Role must be at least 2 characters'],
      maxlength: [100, 'Role must be at most 100 characters'],
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: 'Status must be one of: ' + STATUSES.join(', ') },
      default: 'Applied',
    },
    location: { type: String, trim: true, maxlength: [100, 'Location is too long'] },
    jobUrl: {
      type: String,
      trim: true,
      validate: {
        validator: (v) => !v || /^https?:\/\/\S+\.\S+$/i.test(v),
        message: 'Job URL must start with http:// or https://',
      },
    },
    appliedDate: {
      type: Date,
      default: Date.now,
      validate: {
        validator: (v) => v.getTime() <= Date.now() + 24 * 60 * 60 * 1000,
        message: 'Applied date cannot be in the future',
      },
    },
    notes: { type: String, trim: true, maxlength: [1000, 'Notes must be at most 1000 characters'] },
    followUpDate: { type: Date },
  },
  { timestamps: true }
);

applicationSchema.index({ user: 1, status: 1, appliedDate: -1 });

module.exports = mongoose.model('Application', applicationSchema);
module.exports.STATUSES = STATUSES;
