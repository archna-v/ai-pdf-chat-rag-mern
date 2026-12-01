import React, { useContext, useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { documentAPI } from '../services/api';
import DocumentUpload from '../components/DocumentUpload';
import DocumentList from '../components/DocumentList';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, token, logout } = useContext(AuthContext);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const pollingIntervalRef = useRef(null);

  // Load documents on component mount
  useEffect(() => {
    loadDocuments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Poll for any documents that are still processing
  useEffect(() => {
    const processingDocs = documents.filter(doc => doc.status === 'processing');
    
    // Clear existing polling if any
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    
    if (processingDocs.length > 0) {
      pollingIntervalRef.current = setInterval(async () => {
        try {
          const response = await documentAPI.getAll(token);
          if (response.documents) {
            setDocuments(response.documents);
            
            // Check if any documents are still processing
            const stillProcessing = response.documents.filter(doc => doc.status === 'processing');
            if (stillProcessing.length === 0) {
              if (pollingIntervalRef.current) {
                clearInterval(pollingIntervalRef.current);
                pollingIntervalRef.current = null;
              }
            }
          }
        } catch (err) {
          console.error('Error polling document status:', err);
          if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current);
            pollingIntervalRef.current = null;
          }
        }
      }, 2000); // Poll every 2 seconds
    }

    // Cleanup on unmount
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    };
  }, [documents, token]);

  // Fetch documents from API
  const loadDocuments = async () => {
    try {
      setLoading(true);
      const response = await documentAPI.getAll(token);

      if (response.documents) {
        setDocuments(response.documents);
      } else {
        throw new Error(response.message || 'Failed to load documents');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle successful upload
  const handleUploadSuccess = (newDocument) => {
    setSuccessMessage('Document uploaded successfully!');
    setDocuments([newDocument, ...documents]);

    // Clear message after 3 seconds
    setTimeout(() => setSuccessMessage(''), 3000);
    
    // Note: Polling is automatically handled by useEffect when documents with 'processing' status are detected
  };

  // Handle document deletion
  const handleDeleteDocument = async (documentId) => {
    if (window.confirm('Are you sure you want to delete this document?')) {
      try {
        await documentAPI.delete(documentId, token);
        setDocuments(documents.filter((doc) => doc._id !== documentId));
        setSuccessMessage('Document deleted successfully!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch (err) {
        setError(err.message || 'Failed to delete document');
      }
    }
  };

  // Handle logout
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1>Dashboard</h1>
          <p style={{ color: '#666', marginTop: '5px' }}>Welcome, {user?.name}!</p>
        </div>
        <button onClick={handleLogout} className="btn-secondary">
          Logout
        </button>
      </div>

      {/* Messages */}
      {error && <div className="alert alert-error">{error}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}

      {/* Upload Section */}
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ marginBottom: '20px' }}>Upload Document</h2>
        <DocumentUpload onUploadSuccess={handleUploadSuccess} onError={setError} />
      </div>

      {/* Documents List */}
      <div>
        <h2 style={{ marginBottom: '20px' }}>Your Documents</h2>
        <DocumentList 
          documents={documents} 
          onDelete={handleDeleteDocument}
          onRefresh={loadDocuments}
        />
      </div>

      {/* Next Steps */}
      <div style={{ marginTop: '30px', textAlign: 'center' }}>
        <p style={{ color: '#666' }}>
          Uploaded documents? <a href="/chat" style={{ color: '#0066cc', textDecoration: 'none' }}>Go to Chat</a>
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
