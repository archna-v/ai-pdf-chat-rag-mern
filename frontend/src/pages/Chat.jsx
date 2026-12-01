
import React, { useContext, useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { chatAPI } from '../services/api';
import ChatWindow from '../components/ChatWindow';
import HistoryPanel from '../components/HistoryPanel';

const Chat = () => {
  const navigate = useNavigate();
  const { token, logout } = useContext(AuthContext);

  const [messages, setMessages] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const chatEndRef = useRef(null);

  // Load chat history on mount
  useEffect(() => {
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Scroll to bottom when messages change
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load chat history from API
  const loadHistory = async () => {
    try {
      const response = await chatAPI.getHistory(token);

      if (response.history) {
        setHistory(response.history);
      }
    } catch (err) {
      console.error('Failed to load history:', err);
    }
  };

  // Handle asking a question
  const handleAskQuestion = async (question) => {
    if (!question.trim()) return;

    setError('');

    // Add user message to chat
    const userMessage = {
      type: 'user',
      text: question,
      timestamp: new Date(),
    };

    setMessages((prev) => {
      // Remove any previous error messages
      const filtered = prev.filter((msg) => msg.type !== 'error');

      return [...filtered, userMessage];
    });

    setLoading(true);

    try {
      const response = await chatAPI.askQuestion(question, token);

      if (!response.answer) {
        throw new Error(
          response.message || 'Failed to get answer'
        );
      }

      // Add AI response to chat
      const aiMessage = {
        type: 'ai',
        text: response.answer,
        references: response.references || [],
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMessage]);

      // Add question and answer to history
      setHistory((prev) => [
        {
          _id: Date.now().toString(),
          question: question,
          answer: response.answer,
          references: response.references || [],
          createdAt: new Date(),
        },
        ...prev,
      ]);
    } catch (err) {
      const errorText =
        err.message ||
        'An error occurred while processing your question. Please try again.';

      setError(errorText);

      // Add error message only if it is not already present
      setMessages((prev) => {
        const lastMessage = prev[prev.length - 1];

        if (
          lastMessage &&
          lastMessage.type === 'error' &&
          lastMessage.text === errorText
        ) {
          return prev;
        }

        return [
          ...prev,
          {
            type: 'error',
            text: errorText,
            timestamp: new Date(),
          },
        ];
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle logout
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        backgroundColor: '#f5f5f5',
      }}
    >
      {/* History Panel */}
      <HistoryPanel
        history={history}
        onSelectHistory={(entry) => {
          setMessages([
            {
              type: 'user',
              text: entry.question,
              timestamp: entry.createdAt,
            },
            {
              type: 'ai',
              text: entry.answer,
              references: entry.references || [],
              timestamp: entry.createdAt,
            },
          ]);
        }}
        onLogout={handleLogout}
      />

      {/* Chat Area */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px',
            backgroundColor: 'white',
            borderBottom: '1px solid #ddd',
          }}
        >
          <h1>Knowledge Search Chat</h1>

          <p
            style={{
              color: '#666',
              marginTop: '5px',
              fontSize: '14px',
            }}
          >
            Ask questions about your documents
          </p>
        </div>

        {/* Messages Area */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px',
            backgroundColor: '#fafafa',
          }}
        >
          {messages.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                color: '#999',
                marginTop: '50px',
              }}
            >
              <p>
                No messages yet. Start by asking a question about your
                documents!
              </p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div
                key={idx}
                style={{
                  marginBottom: '15px',
                  display: 'flex',
                  justifyContent:
                    msg.type === 'user'
                      ? 'flex-end'
                      : 'flex-start',
                }}
              >
                <div
                  style={{
                    maxWidth: '70%',
                    padding: '12px 15px',
                    borderRadius: '8px',
                    backgroundColor:
                      msg.type === 'user'
                        ? '#0066cc'
                        : msg.type === 'error'
                        ? '#f8d7da'
                        : '#e9ecef',
                    color:
                      msg.type === 'user'
                        ? 'white'
                        : msg.type === 'error'
                        ? '#721c24'
                        : '#333',
                    wordBreak: 'break-word',
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {msg.text}
                  </p>

                  {/* References */}
                  {msg.references &&
                    msg.references.length > 0 && (
                      <div
                        style={{
                          marginTop: '10px',
                          borderTop:
                            '1px solid rgba(0,0,0,0.1)',
                          paddingTop: '10px',
                        }}
                      >
                        <p
                          style={{
                            fontSize: '12px',
                            fontWeight: 'bold',
                            margin: '0 0 5px 0',
                          }}
                        >
                          References:
                        </p>

                        {msg.references.map((ref, refIdx) => (
                          <div
                            key={refIdx}
                            style={{
                              fontSize: '12px',
                              backgroundColor:
                                'rgba(255,255,255,0.2)',
                              padding: '5px',
                              borderRadius: '3px',
                              marginBottom: '3px',
                            }}
                          >
                            <strong>
                              {ref.documentName}
                            </strong>

                            <p
                              style={{
                                margin: '3px 0 0 0',
                                opacity: 0.8,
                              }}
                            >
                              {ref.excerpt}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                </div>
              </div>
            ))
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Error Message */}
        {error &&
          !messages.some(
            (msg) =>
              msg.type === 'error' &&
              msg.text === error
          ) && (
            <div style={{ padding: '10px 20px' }}>
              <div
                className="alert alert-error"
                style={{
                  backgroundColor: '#f8d7da',
                  color: '#721c24',
                  padding: '10px',
                  borderRadius: '4px',
                  border: '1px solid #f5c6cb',
                }}
              >
                {error}
              </div>
            </div>
          )}

        {/* Input Area */}
        <ChatWindow
          onAskQuestion={handleAskQuestion}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default Chat;
