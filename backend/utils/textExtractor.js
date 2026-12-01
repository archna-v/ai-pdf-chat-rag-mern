const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');

// Extract text from PDF or TXT file
const extractText = async (filePath, fileType) => {
  try {
    console.log(`Extracting text from: ${filePath} (type: ${fileType})`);
    
    if (fileType === 'txt') {
      // For TXT files, just read the content
      const text = fs.readFileSync(filePath, 'utf-8');
      console.log(`✓ Extracted ${text.length} characters from TXT file`);
      return text;
    } else if (fileType === 'pdf') {
      // For PDF files, use pdf-parse
      const fileBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(fileBuffer);
      console.log(`✓ Extracted ${data.text.length} characters from PDF (${data.numpages} pages)`);
      return data.text;
    } else {
      throw new Error(`Unsupported file type: ${fileType}`);
    }
  } catch (error) {
    console.error(`✗ Error extracting text from ${filePath}:`, error.message);
    throw new Error(`Error extracting text: ${error.message}`);
  }
};

// Split text into chunks for better RAG retrieval
const chunkText = (text, chunkSize = 1000, overlap = 200) => {
  if (!text || text.trim().length === 0) {
    console.log('⚠️  chunkText: Empty text provided');
    return [];
  }

  const chunks = [];
  let index = 0;
  const cleanText = text.trim();

  // If text is smaller than chunk size, return as single chunk
  if (cleanText.length < chunkSize) {
    chunks.push({
      index: 0,
      text: cleanText,
    });
    console.log(`✓ Created 1 chunk (text smaller than chunkSize)`);
    return chunks;
  }

  // Create overlapping chunks
  for (let i = 0; i < cleanText.length; i += chunkSize - overlap) {
    const chunk = cleanText.substring(i, i + chunkSize);
    if (chunk.trim().length > 50) { // Only add chunks with at least 50 chars
      chunks.push({
        index: index++,
        text: chunk.trim(),
      });
    }
  }

  console.log(`✓ Created ${chunks.length} chunks from ${cleanText.length} characters`);
  return chunks;
};

module.exports = {
  extractText,
  chunkText,
};
