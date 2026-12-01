import React from 'react';

const DocumentList = ({ documents, onDelete, onRefresh }) => {
  if (documents.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center', color: '#666' }}>
        <p>No documents uploaded yet. Upload your first document above!</p>
      </div>
    );
  }

  // Get status color and icon
  const getStatusStyle = (status) => {
    const styles = {
      uploaded: { color: '#0066cc', icon: '📤' },
      processing: { color: '#ff9800', icon: '⏳' },
      ready: { color: '#28a745', icon: '✓' },
      failed: { color: '#dc3545', icon: '✗' },
    };
    return styles[status] || styles.uploaded;
  };

  return (
    <div>
      {documents.map((doc) => {
        const statusStyle = getStatusStyle(doc.status);
        return (
          <div key={doc._id} className="card" style={{ marginBottom: '15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '20px', marginRight: '10px' }}>
                    {doc.fileType === 'pdf' ? '📄' : '📝'}
                  </span>
                  <h3 style={{ margin: 0 }}>{doc.fileName}</h3>
                </div>

                <div style={{ color: '#666', fontSize: '12px', marginBottom: '10px' }}>
                  <p style={{ margin: '0 0 3px 0' }}>
                    Size: {(doc.fileSize / 1024).toFixed(2)} KB
                  </p>
                  <p style={{ margin: '0 0 3px 0' }}>
                    Uploaded: {new Date(doc.createdAt).toLocaleDateString()}
                  </p>
                  <p style={{ margin: 0 }}>
                    Status: <span style={{ color: statusStyle.color, fontWeight: 'bold' }}>
                      {statusStyle.icon} {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                    </span>
                  </p>
                </div>

                {doc.errorMessage && (
                  <div style={{ color: '#dc3545', fontSize: '12px', marginTop: '5px' }}>
                    Error: {doc.errorMessage}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px', marginLeft: '20px' }}>
                <button
                  onClick={() => onDelete(doc._id)}
                  className="btn-danger"
                  style={{ padding: '8px 12px', fontSize: '12px' }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default DocumentList;
