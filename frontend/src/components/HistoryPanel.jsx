import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const HistoryPanel = ({ history, onSelectHistory, onLogout }) => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div
      style={{
        width: isOpen ? '300px' : '0',
        backgroundColor: 'white',
        borderRight: '1px solid #ddd',
        overflowY: 'auto',
        transition: 'width 0.3s',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {isOpen && (
        <>
          {/* Header */}
          <div style={{ padding: '20px', borderBottom: '1px solid #ddd' }}>
            <h3 style={{ marginBottom: '10px' }}>Chat History</h3>
            <button
              onClick={() => navigate('/dashboard')}
              className="btn-secondary"
              style={{ width: '100%', marginBottom: '10px', fontSize: '12px', padding: '8px' }}
            >
              📁 Manage Documents
            </button>
          </div>

          {/* History List */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
            {history.length === 0 ? (
              <p style={{ color: '#999', fontSize: '12px', padding: '10px' }}>
                No chat history yet
              </p>
            ) : (
              history.map((entry) => (
                <div
                  key={entry._id}
                  onClick={() => onSelectHistory(entry)}
                  style={{
                    padding: '10px',
                    marginBottom: '8px',
                    backgroundColor: '#f9f9f9',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    border: '1px solid #e0e0e0',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#f0f0f0';
                    e.target.style.borderColor = '#0066cc';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = '#f9f9f9';
                    e.target.style.borderColor = '#e0e0e0';
                  }}
                >
                  <p style={{ margin: '0 0 5px 0', fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {entry.question.substring(0, 25)}...
                  </p>
                  <p style={{ margin: 0, color: '#666', fontSize: '11px' }}>
                    {new Date(entry.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div style={{ padding: '20px', borderTop: '1px solid #ddd' }}>
            <button
              onClick={onLogout}
              className="btn-secondary"
              style={{ width: '100%', padding: '8px', fontSize: '12px' }}
            >
              Logout
            </button>
          </div>
        </>
      )}

      {/* Collapse Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'absolute',
          right: isOpen ? '0' : '-10px',
          top: '20px',
          backgroundColor: '#0066cc',
          color: 'white',
          border: 'none',
          borderRadius: '0 4px 4px 0',
          padding: '5px 8px',
          cursor: 'pointer',
          fontSize: '12px',
        }}
      >
        {isOpen ? '◀' : '▶'}
      </button>
    </div>
  );
};

export default HistoryPanel;
