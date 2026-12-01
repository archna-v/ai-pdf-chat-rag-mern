import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';

const ChatWindow = ({ onAskQuestion, loading }) => {
  useContext(AuthContext);
  const [question, setQuestion] = useState('');
  const [error, setError] = useState('');

  // Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!question.trim()) {
      setError('Please enter a question');
      return;
    }

    if (question.length > 1000) {
      setError('Question is too long (max 1000 characters)');
      return;
    }

    try {
      // Clear input immediately for better UX
      const questionToSend = question.trim();
      setQuestion('');
      // Call the async function but don't await - parent handles loading/errors
      onAskQuestion(questionToSend);
    } catch (err) {
      setError(err.message || 'Failed to send question');
      // Don't clear question if there's a local error
      // (though this shouldn't happen since onAskQuestion is async)
    }
  };

  return (
    <div style={{ padding: '20px', backgroundColor: 'white', borderTop: '1px solid #ddd' }}>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', gap: '10px' }}>
          <div style={{ flex: 1 }}>
            <textarea
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                setError('');
              }}
              placeholder="Ask a question about your documents..."
              disabled={loading}
              rows="3"
              style={{
                width: '100%',
                resize: 'none',
                opacity: loading ? 0.6 : 1,
              }}
            />
          </div>
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="btn-primary"
            style={{ alignSelf: 'flex-end', height: 'auto', whiteSpace: 'nowrap' }}
          >
            {loading ? 'Thinking...' : 'Send'}
          </button>
        </div>

        {error && (
          <p style={{ color: '#dc3545', fontSize: '12px', marginTop: '5px' }}>
            {error}
          </p>
        )}
      </form>
    </div>
  );
};

export default ChatWindow;
