import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { documentAPI } from '../services/api';

const DocumentUpload = ({ onUploadSuccess, onError }) => {
  const { token } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  // Handle file selection
  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const ext = selectedFile.name.split('.').pop().toLowerCase();
      if (['pdf', 'txt'].includes(ext)) {
        setFile(selectedFile);
        onError('');
      } else {
        onError('Only PDF and TXT files are allowed');
        setFile(null);
      }
    }
  };

  // Handle drag and drop
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange({ target: { files: e.dataTransfer.files } });
    }
  };

  // Handle upload
  const handleUpload = async () => {
    if (!file) {
      onError('Please select a file');
      return;
    }

    setLoading(true);
    try {
      const response = await documentAPI.upload(file, token);

      if (!response.document) {
        throw new Error(response.message || 'Upload failed');
      }

      onUploadSuccess(response.document);
      setFile(null);

      // Reset file input
      const fileInput = document.getElementById('file-input');
      if (fileInput) fileInput.value = '';
    } catch (err) {
      onError(err.message || 'An error occurred during upload');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        style={{
          border: '2px dashed #0066cc',
          borderRadius: '8px',
          padding: '30px',
          textAlign: 'center',
          backgroundColor: dragActive ? '#e3f2fd' : '#f9f9f9',
          cursor: 'pointer',
          transition: 'all 0.3s',
        }}
      >
        <p style={{ fontSize: '16px', marginBottom: '10px' }}>Drag and drop your file here</p>
        <p style={{ color: '#666', fontSize: '14px', marginBottom: '20px' }}>or</p>

        <input
          id="file-input"
          type="file"
          accept=".pdf,.txt"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />

        <label htmlFor="file-input">
          <button type="button" className="btn-primary" onClick={() => document.getElementById('file-input').click()}>
            Choose File
          </button>
        </label>

        {file && (
          <p style={{ marginTop: '15px', color: '#0066cc', fontSize: '14px' }}>
            Selected: {file.name}
          </p>
        )}
      </div>

      <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="btn-primary"
          style={{ flex: 1 }}
        >
          {loading ? 'Uploading...' : 'Upload Document'}
        </button>
        {file && (
          <button
            onClick={() => {
              setFile(null);
              const fileInput = document.getElementById('file-input');
              if (fileInput) fileInput.value = '';
            }}
            className="btn-secondary"
          >
            Clear
          </button>
        )}
      </div>

      <p style={{ marginTop: '15px', fontSize: '12px', color: '#666' }}>
        Supported formats: PDF, TXT (Max 10MB)
      </p>
    </div>
  );
};

export default DocumentUpload;
