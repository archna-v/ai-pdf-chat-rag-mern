const mongoose = require('mongoose');

// Query History Schema - stores chat history with RAG results
const queryHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    question: {
      type: String,
      required: true,
    },
    answer: {
      type: String,
      required: true,
    },
    references: [
      {
        documentId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Document',
        },
        documentName: String,
        excerpt: String,
        chunkIndex: Number,
      },
    ],
    model: {
      type: String,
      default: 'gemini',
    },
    tokensUsed: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Index for faster queries
queryHistorySchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('QueryHistory', queryHistorySchema);
