const mongoose = require('mongoose');

// Document Schema - stores documents with extracted text
const documentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    fileType: {
      type: String,
      enum: ['pdf', 'txt'],
      required: true,
    },
    filePath: {
      type: String,
      required: true,
    },
    extractedText: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['uploaded', 'processing', 'ready', 'failed'],
      default: 'uploaded',
    },
    errorMessage: {
      type: String,
      default: null,
    },
    textChunks: [
      {
        index: Number,
        text: String,
      },
    ],
    fileSize: {
      type: Number,
    },
  },
  { timestamps: true }
);

// Index for faster queries
documentSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Document', documentSchema);
