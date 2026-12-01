# Document Intelligence and Knowledge Search Hub

A complete MERN stack application for uploading documents and using AI to answer questions about them. Built with React, Node.js, Express, MongoDB, and OpenAI/Gemini APIs.

## 🌟 Features

- **User Authentication**: Secure signup/login with JWT tokens and bcrypt password hashing
- **Document Upload**: Support for PDF and TXT files
- **Text Extraction**: Automatic extraction of text from uploaded documents
- **AI-Powered Q&A**: Ask questions about your documents using OpenAI or Gemini API
- **RAG (Retrieval Augmented Generation)**: Intelligent retrieval of relevant document chunks
- **Chat History**: Save and view previous questions and answers
- **References**: AI responses include source documents and relevant excerpts
- **User Dashboard**: Manage your uploaded documents
- **Responsive Design**: Clean, beginner-friendly UI

---

## 📋 Prerequisites

Before you start, ensure you have:
- **Node.js** (v14 or higher) installed
- **MongoDB** (local or Atlas) running
- **npm** or **yarn** package manager
- OpenAI API key OR Google Gemini API key

---

## 🚀 Installation

### 1. Clone or extract the project

```bash
cd d:\CODING\webdev\RAG
```

### 2. Backend Setup

Navigate to the backend folder:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file by copying the example:

```bash
copy .env.example .env
```

Edit the `.env` file with your configuration:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/rag_db

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# AI Provider (choose one: openai or gemini)
AI_PROVIDER=openai
OPENAI_API_KEY=your_openai_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here

# Server
PORT=5000
NODE_ENV=development

# File Upload
MAX_FILE_SIZE=10485760
```

### 3. Frontend Setup

Navigate to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

---

## 🎯 Running the Application

### Start MongoDB

Make sure MongoDB is running:

```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas (update MONGODB_URI in .env)
```

### Start Backend Server

In the `backend` folder, run:

```bash
npm start
```

For development with auto-reload:

```bash
npm run dev
```

Backend will run on: `http://localhost:5000`

### Start Frontend Server

In a new terminal, navigate to the `frontend` folder:

```bash
npm start
```

Frontend will open in your browser at: `http://localhost:3000`

---

## 📁 Project Structure

```
RAG/
├── backend/
│   ├── config/           # Database configuration
│   ├── controllers/      # Business logic
│   ├── middleware/       # Auth, file upload middleware
│   ├── models/           # MongoDB schemas (User, Document, QueryHistory)
│   ├── routes/           # API routes (auth, documents, chat)
│   ├── uploads/          # Uploaded files storage
│   ├── utils/            # Helper functions (text extraction, RAG, AI)
│   ├── .env.example      # Environment variables example
│   ├── package.json
│   └── server.js         # Express app entry point
│
└── frontend/
    ├── public/           # Static files
    ├── src/
    │   ├── components/   # React components
    │   ├── context/      # React Context (Auth)
    │   ├── pages/        # Page components
    │   ├── services/     # API service
    │   ├── styles/       # Global styles
    │   ├── App.js        # Main app component
    │   └── index.js      # React entry point
    └── package.json
```

---

## 🔐 API Endpoints

### Authentication

- `POST /api/auth/signup` - Create new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Documents

- `POST /api/documents/upload` - Upload document (protected)
- `GET /api/documents` - Get user documents (protected)
- `GET /api/documents/:documentId` - Get document details (protected)
- `DELETE /api/documents/:documentId` - Delete document (protected)

### Chat

- `POST /api/chat/ask` - Ask question about documents (protected)
- `GET /api/chat/history` - Get chat history (protected)
- `DELETE /api/chat/history/:historyId` - Delete history entry (protected)

---

## 💡 How It Works

### 1. Document Upload Flow

1. User uploads PDF/TXT file
2. File is saved to `backend/uploads/`
3. Text is extracted from the file
4. Text is split into chunks (1000 chars with 200 char overlap)
5. Chunks are stored in MongoDB with the document
6. Document status changes: `uploaded` → `processing` → `ready`

### 2. Question Answering Flow

1. User asks a question in the chat
2. Backend retrieves relevant chunks from user's documents
3. Chunks are formatted with the question and sent to AI
4. AI generates answer based only on document content
5. References (source document + excerpt) are included
6. Q&A is saved to chat history

### 3. Retrieval Strategy (RAG)

The backend uses **keyword-based retrieval** (no vector embeddings needed):
- Extracts keywords from the question
- Searches document chunks for keyword matches
- Scores chunks by match frequency
- Returns top 3-5 most relevant chunks

To upgrade to vector embeddings in the future, replace `ragRetrieval.js` with vector similarity search.

---

## 🛠️ Configuration

### Environment Variables

Create `.env` in the backend folder:

```env
MONGODB_URI=mongodb://localhost:27017/rag_db
JWT_SECRET=your_secret_key
AI_PROVIDER=openai          # or 'gemini'
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=AIza...
PORT=5000
MAX_FILE_SIZE=10485760
```

### Changing AI Provider

In `backend/utils/aiIntegration.js`, set which AI provider to use:

```javascript
const provider = process.env.AI_PROVIDER || 'openai'; // Change to 'gemini'
```

---

## ⚙️ Troubleshooting

### MongoDB Connection Error

**Issue**: `MongooseError: Cannot connect to MongoDB`

**Solution**:
- Ensure MongoDB is running locally or update `MONGODB_URI` in `.env` with your Atlas connection string
- Test connection: `mongosh` (if using local MongoDB)

### CORS Error

**Issue**: Frontend cannot connect to backend

**Solution**:
- Ensure backend is running on `http://localhost:5000`
- Check `proxy` in `frontend/package.json` is set to `"http://localhost:5000"`

### File Upload Error

**Issue**: Files not uploading

**Solution**:
- Ensure `backend/uploads/` folder exists and is writable
- Check file size is under 10MB
- Only PDF and TXT files are supported

### AI API Error

**Issue**: `401 Unauthorized` from OpenAI/Gemini

**Solution**:
- Verify API key is correct in `.env`
- Check API key has sufficient credits/quota
- Ensure API key environment variable names match: `OPENAI_API_KEY` or `GEMINI_API_KEY`

### Token Expired

**Issue**: `401 Invalid or expired token`

**Solution**:
- JWT tokens expire after 7 days
- User needs to login again
- Tokens are automatically refreshed on app reload if still valid

---

## 🎓 Learning & Customization

### To Add Vector Embeddings

1. Install `@xenova/transformers` or `sentence-transformers` package
2. Replace keyword matching in `backend/utils/ragRetrieval.js`
3. Store embeddings alongside text chunks in MongoDB

### To Add More File Types

1. Update `fileFilter` in `backend/middleware/multer.js`
2. Add extraction logic in `backend/utils/textExtractor.js`
3. Test with new file types

### To Add User Profiles

1. Add fields to User schema in `backend/models/User.js`
2. Create profile edit page in frontend
3. Add profile API endpoint

### To Improve UI

The frontend uses inline styles for simplicity. To use CSS modules or Tailwind:

1. Install Tailwind: `npm install -D tailwindcss`
2. Create CSS files in `frontend/src/styles/`
3. Import and use classes in components

---

## 🔒 Security Considerations

- ✅ Passwords are hashed with bcrypt (10 salt rounds)
- ✅ JWT tokens are signed with secret key
- ✅ All protected routes check authentication middleware
- ✅ File uploads are validated (type and size)
- ✅ User documents are filtered by userId
- ⚠️ In production: Use HTTPS, enable CORS properly, store secrets in secure vault

---

## 📊 Database Schema

### User Collection

```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  createdAt: Date,
  updatedAt: Date
}
```

### Document Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  fileName: String,
  fileType: String (pdf/txt),
  filePath: String,
  extractedText: String,
  status: String (uploaded/processing/ready/failed),
  errorMessage: String,
  textChunks: [{
    index: Number,
    text: String
  }],
  fileSize: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### QueryHistory Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  question: String,
  answer: String,
  references: [{
    documentId: ObjectId,
    documentName: String,
    excerpt: String,
    chunkIndex: Number
  }],
  model: String (openai/gemini),
  tokensUsed: Number,
  createdAt: Date
}
```

---

## 🌐 Deployment

### Deploy Backend (Node.js)

**Using Render.com:**
1. Push code to GitHub
2. Connect GitHub repo to Render
3. Set environment variables in Render dashboard
4. Deploy

**Using Heroku:**
```bash
heroku create rag-backend
heroku config:set MONGODB_URI=...
git push heroku main
```

### Deploy Frontend (React)

**Using Vercel:**
```bash
npm install -g vercel
vercel
```

**Using GitHub Pages:**
```bash
npm run build
# Deploy build/ folder to GitHub Pages
```

---

## 📝 Known Limitations

1. **No Vector Embeddings**: Uses simple keyword matching instead of semantic search
2. **File Size Limit**: Max 10MB per file (can be increased in `.env`)
3. **No Caching**: Each question searches all documents (slow with many docs)
4. **Single AI Model**: Choose OpenAI or Gemini, not both
5. **No Image/Scanned PDF Support**: Only text-based PDFs
6. **No Collaborative Features**: Each user has separate documents
7. **No Rate Limiting**: No API rate limits implemented
8. **Synchronous Text Extraction**: File extraction is async but chat waits for upload completion

---

## 🚀 Future Enhancements

- [ ] Vector embeddings with semantic search
- [ ] Support for multiple AI providers simultaneously
- [ ] Document sharing between users
- [ ] Advanced search filters
- [ ] Document summarization
- [ ] Real-time collaboration
- [ ] Mobile app version
- [ ] API rate limiting
- [ ] Usage analytics dashboard
- [ ] Support for images in documents

---

## 📞 Support

For issues or questions:
1. Check the Troubleshooting section
2. Review backend logs in terminal
3. Check browser console for frontend errors
4. Verify environment variables are set correctly

---

## 📄 License

This project is open source and available under the MIT License.

---

## 👨‍💻 Built With

- **React 18** - Frontend UI
- **Express.js** - Backend API
- **MongoDB** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File uploads
- **pdf-parse** - PDF text extraction
- **OpenAI/Gemini** - AI responses

Enjoy building! 🎉
