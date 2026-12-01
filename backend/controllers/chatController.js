const QueryHistory = require('../models/QueryHistory');
const { retrieveRelevantChunks, formatChunksForPrompt } = require('../utils/ragRetrieval');
const { callAI } = require('../utils/aiIntegration');

// Ask question and get AI response with RAG
const askQuestion = async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || question.trim().length === 0) {
      console.log('❌ Empty question received');
      return res.status(400).json({ message: 'Question is required' });
    }

    console.log(`\n💬 User asking: "${question}"`);

    // Retrieve relevant chunks from user documents
    const relevantChunks = await retrieveRelevantChunks(req.userId, question, 5);

    if (!relevantChunks || relevantChunks.length === 0) {
      console.log('❌ No relevant chunks found - no documents or no matches');
      return res.status(400).json({
        message: 'No relevant information found in your documents. Try asking different keywords or upload more documents.',
      });
    }

    console.log(`✓ Retrieved ${relevantChunks.length} relevant chunks`);

    // Format chunks for AI prompt
    const context = formatChunksForPrompt(relevantChunks);
    console.log(`📋 Context length: ${context.length} characters`);

    // Validate API key before calling AI
    const apiKey = process.env.GEMINI_API_KEY;
    const provider = 'gemini';
    
    if (!apiKey || apiKey.includes('your_') || apiKey.length < 20) {
      console.error(`❌ Invalid API key for ${provider}`);
      return res.status(500).json({ 
        message: `Invalid or missing GEMINI API key. Please configure GEMINI_API_KEY in .env file.` 
      });
    }

    // Call AI to get answer
    console.log(`🤖 Calling ${provider} API...`);
    const aiResponse = await callAI(question, context);
    console.log(`✅ Got response from AI`);

    if (!aiResponse || !aiResponse.answer) {
      throw new Error('Invalid response from AI');
    }

    // Create query history record
    const queryHistory = new QueryHistory({
      userId: req.userId,
      question: question,
      answer: aiResponse.answer,
      model: aiResponse.model,
      tokensUsed: aiResponse.tokensUsed || 0,
      references: relevantChunks.map((chunk) => ({
        documentId: chunk.documentId,
        documentName: chunk.documentName,
        excerpt: chunk.excerpt,
        chunkIndex: chunk.chunkIndex,
      })),
    });

    await queryHistory.save();
    console.log(`💾 Saved to chat history`);

    res.status(200).json({
      question: question,
      answer: aiResponse.answer,
      references: relevantChunks.map((chunk) => ({
        documentName: chunk.documentName,
        excerpt: chunk.excerpt,
      })),
      model: aiResponse.model,
    });
  } catch (error) {
    console.error('\n❌ Ask question error:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({ 
      message: error.message || 'Error processing question',
      error: error.message
    });
  }
};

// Get chat history
const getChatHistory = async (req, res) => {
  try {
    const history = await QueryHistory.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(50); // Get last 50 queries

    res.status(200).json({
      history: history,
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ message: 'Error fetching chat history', error: error.message });
  }
};

// Delete chat history entry
const deleteChatEntry = async (req, res) => {
  try {
    const { historyId } = req.params;

    const history = await QueryHistory.findById(historyId);
    if (!history) {
      return res.status(404).json({ message: 'History entry not found' });
    }

    // Verify ownership
    if (history.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await QueryHistory.findByIdAndDelete(historyId);

    res.status(200).json({
      message: 'History entry deleted successfully',
    });
  } catch (error) {
    console.error('Delete history error:', error);
    res.status(500).json({ message: 'Error deleting history', error: error.message });
  }
};

module.exports = {
  askQuestion,
  getChatHistory,
  deleteChatEntry,
};
