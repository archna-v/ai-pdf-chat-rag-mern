const Document = require('../models/Document');
const { extractText, chunkText } = require('../utils/textExtractor');
const path = require('path');
const fs = require('fs');

// Upload document
const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const fileExt = path.extname(req.file.originalname).toLowerCase().slice(1);
    const fileType = ['pdf', 'txt'].includes(fileExt) ? fileExt : null;

    if (!fileType) {
      return res.status(400).json({ message: 'Only PDF and TXT files are allowed' });
    }

    // Create document record
    const document = new Document({
      userId: req.userId,
      fileName: req.file.originalname,
      fileType: fileType,
      filePath: req.file.path,
      fileSize: req.file.size,
      status: 'processing',
    });

    await document.save();

    // Extract text asynchronously
    extractAndProcessDocument(document._id, req.file.path, fileType);

    res.status(201).json({
      message: 'Document uploaded successfully',
      document: {
        id: document._id,
        fileName: document.fileName,
        status: document.status,
        createdAt: document.createdAt,
      },
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Error uploading document', error: error.message });
  }
};

// Helper function to extract and process document asynchronously
const extractAndProcessDocument = async (documentId, filePath, fileType) => {
  try {
    console.log(`\n📄 Processing document: ${documentId}`);
    const document = await Document.findById(documentId);

    if (!document) {
      console.error(`✗ Document ${documentId} not found`);
      return;
    }

    // Extract text
    console.log(`→ Extracting text...`);
    const extractedText = await extractText(filePath, fileType);
    
    if (!extractedText || extractedText.trim().length === 0) {
      throw new Error('No text extracted from document');
    }
    
    document.extractedText = extractedText;
    console.log(`✓ Extracted ${extractedText.length} characters`);

    // Split into chunks
    console.log(`→ Creating chunks...`);
    const chunks = chunkText(extractedText);
    
    if (!chunks || chunks.length === 0) {
      throw new Error('Failed to create chunks');
    }
    
    document.textChunks = chunks;
    console.log(`✓ Created ${chunks.length} chunks`);

    // Mark as ready
    document.status = 'ready';
    await document.save();

    console.log(`✅ Document ${documentId} processed successfully\n`);
  } catch (error) {
    console.error(`✗ Error processing document ${documentId}:`, error.message);
    // Update document with error status
    Document.findByIdAndUpdate(documentId, {
      status: 'failed',
      errorMessage: error.message,
    }).catch((err) => console.error('Error updating document:', err));
  }
};

// Get user documents
const getUserDocuments = async (req, res) => {
  try {
    console.log('Fetching documents for user:', req.userId);
    const documents = await Document.find({ userId: req.userId })
      .select('-extractedText -textChunks')
      .sort({ createdAt: -1 });

    console.log(`Found ${documents.length} documents for user ${req.userId}`);
    documents.forEach(doc => {
      console.log(`- Doc: ${doc.fileName}, Status: ${doc.status}, Created: ${doc.createdAt}`);
    });

    res.status(200).json({
      documents: documents,
    });
  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({ message: 'Error fetching documents', error: error.message });
  }
};

// Get document details
const getDocumentDetails = async (req, res) => {
  try {
    const { documentId } = req.params;

    const document = await Document.findById(documentId);
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    // Verify ownership
    if (document.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    res.status(200).json({
      document: document,
    });
  } catch (error) {
    console.error('Get document error:', error);
    res.status(500).json({ message: 'Error fetching document', error: error.message });
  }
};

// Delete document
const deleteDocument = async (req, res) => {
  try {
    const { documentId } = req.params;

    const document = await Document.findById(documentId);
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    // Verify ownership
    if (document.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    // Delete file from storage
    if (fs.existsSync(document.filePath)) {
      fs.unlinkSync(document.filePath);
    }

    // Delete document from database
    await Document.findByIdAndDelete(documentId);

    res.status(200).json({
      message: 'Document deleted successfully',
    });
  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({ message: 'Error deleting document', error: error.message });
  }
};

module.exports = {
  uploadDocument,
  getUserDocuments,
  getDocumentDetails,
  deleteDocument,
};
