const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      unique: true,
      sparse: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    specialization: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    qualification: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    experience: {
      type: Number,
      min: 0,
      default: 0,
    },
    consultationFee: {
      type: Number,
      required: true,
      min: 0,
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

doctorSchema.index({ specialization: 1, isAvailable: 1 });

module.exports = mongoose.model('Doctor', doctorSchema);
