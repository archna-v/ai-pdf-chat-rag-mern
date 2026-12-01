const Document = require('../models/Document');

// Simple keyword-based retrieval (no vector embeddings)
// Finds chunks that match question keywords
const retrieveRelevantChunks = async (userId, question, limit = 3) => {
  try {
    // Extract keywords from question (simple approach)
    const allWords = question.toLowerCase().split(/\s+/);
    const keywords = allWords.filter((word) => word.length > 3); // Filter out short words
    
    // If no keywords found (all words < 3 chars), use original words
    const searchTerms = keywords.length > 0 ? keywords : allWords;

    console.log(`\n📝 Searching for: "${question}"`);
    console.log(`🔍 Keywords (${searchTerms.length}): ${searchTerms.join(', ')}`);

    // Get all user documents
    const documents = await Document.find({ userId, status: 'ready' });
    console.log(`📚 Found ${documents.length} ready documents`);

    if (documents.length === 0) {
      console.log('⚠️  No ready documents found');
      return [];
    }

    documents.forEach((doc, idx) => {
      console.log(`  [${idx + 1}] ${doc.fileName} - ${doc.textChunks?.length || 0} chunks, extracted text: ${doc.extractedText?.length || 0} chars`);
    });

    // Score each chunk based on keyword matches
    const scoredChunks = [];

    for (const doc of documents) {
      if (!doc.textChunks || doc.textChunks.length === 0) {
        console.log(`⚠️  No chunks in ${doc.fileName}, skipping`);
        continue;
      }

      for (const chunk of doc.textChunks) {
        if (!chunk || !chunk.text) {
          console.log(`⚠️  Invalid chunk in ${doc.fileName}, skipping`);
          continue;
        }

        const chunkText = chunk.text.toLowerCase();
        let score = 0;

        // Count keyword matches
        searchTerms.forEach((keyword) => {
          if (keyword.length > 0) {
            const matches = chunkText.match(new RegExp(keyword, 'g'));
            score += matches ? matches.length : 0;
          }
        });

        // Also check for partial matches with full question
        if (chunkText.includes(question.toLowerCase())) {
          score += 5; // Boost score for exact phrase match
        }

        // If no keyword matches, include all chunks with lower priority
        if (score === 0) {
          score = 1; // Include all chunks as fallback with minimal score
        }

        scoredChunks.push({
          documentId: doc._id,
          documentName: doc.fileName,
          excerpt: chunk.text.substring(0, 300), // First 300 chars
          fullText: chunk.text,
          chunkIndex: chunk.index,
          score: score,
        });
      }
    }

    console.log(`✓ Found ${scoredChunks.length} total chunks, selecting top ${Math.min(limit, scoredChunks.length)}`);

    // Sort by score and return top chunks
    const topChunks = scoredChunks.sort((a, b) => b.score - a.score).slice(0, limit);
    
    if (topChunks.length > 0) {
      console.log(`✓ Top chunk score: ${topChunks[0].score}, Last chunk score: ${topChunks[topChunks.length - 1].score}`);
    }
    
    return topChunks;
  } catch (error) {
    console.error('❌ Error retrieving chunks:', error);
    return [];
  }
};

// Format chunks for AI prompt
const formatChunksForPrompt = (chunks) => {
  if (!chunks || chunks.length === 0) {
    return "No document context available.";
  }
  
  return chunks
    .map((chunk, idx) => {
      const text = chunk.fullText || chunk.text || "";
      return `[Document: ${chunk.documentName}]\n${text}`;
    })
    .join("\n\n---\n\n");
};
module.exports = {
  retrieveRelevantChunks,
  formatChunksForPrompt,
};
