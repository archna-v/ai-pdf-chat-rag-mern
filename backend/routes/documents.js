const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/multer');
const documentController = require('../controllers/documentController');
const Document = require('../models/Document');

// All document routes are protected
router.use(authMiddleware);

// Upload document
router.post('/upload', upload.single('file'), documentController.uploadDocument);

// Get user documents
router.get('/', documentController.getUserDocuments);

// Get document details
router.get('/:documentId', documentController.getDocumentDetails);

// Delete document
router.delete('/:documentId', documentController.deleteDocument);

// DEBUG: Check what's actually in database
router.get('/debug/check-chunks', async (req, res) => {
  try {
    const doc = await Document.findOne({ userId: req.userId });
    if (!doc) {
      return res.json({ message: 'No documents found' });
    }
    res.json({
      fileName: doc.fileName,
      status: doc.status,
      extractedTextLength: doc.extractedText?.length || 0,
      textChunksCount: doc.textChunks?.length || 0,
      firstChunk: doc.textChunks?.[0] || null,
      allChunks: doc.textChunks || [],
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
