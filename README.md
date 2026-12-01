# AI PDF Chat & Knowledge Search

## About the Project

I built this project as an AI-powered document chat application using the **MERN stack and Google Gemini AI**.

The main idea of the project is to allow users to upload PDF or TXT documents and ask questions based on their document content. Instead of manually going through a large document, users can simply ask a question and get an AI-generated answer using the relevant information from their uploaded documents.

I implemented user authentication, document upload and processing, text extraction, document chunking, RAG-based retrieval, AI question answering, and chat history.

---

## Features

- User signup and login
- JWT-based authentication
- Password hashing using bcryptjs
- Upload PDF and TXT documents
- Extract text from uploaded documents
- Split documents into smaller text chunks
- Store documents and chunks in MongoDB
- Ask questions about uploaded documents
- Generate answers using Google Gemini AI
- Retrieve relevant document content before generating an answer
- Show document references and relevant excerpts
- Save previous questions and answers
- User dashboard for managing documents
- File size and file type validation
- Responsive and beginner-friendly interface

---

## Tech Stack

### Frontend
- React.js
- React Router
- Axios
- JavaScript
- HTML/CSS

### Backend
- Node.js
- Express.js
- REST APIs
- Multer for file uploads

### Database
- MongoDB
- Mongoose

### Authentication
- JWT
- bcryptjs

### AI
- Google Gemini API

### Document Processing
- pdf-parse
- Text extraction
- Text chunking

### RAG
- Retrieval-Augmented Generation
- Keyword-based document retrieval

---

## How the Application Works

The application mainly works in two parts: **document processing** and **question answering**.

### 1. User Authentication

First, the user creates an account or logs in.

When a user registers, the password is hashed using bcryptjs before being stored in MongoDB.

After login, the backend generates a JWT token. I use this token to protect routes and make sure users can only access their own documents and chat history.

---

### 2. Uploading a Document

After logging in, the user can upload a PDF or TXT file.

The upload process works like this:

```text
User uploads document
        ↓
Backend receives the file
        ↓
File stored in backend/uploads
        ↓
Text extracted from the document
        ↓
Text divided into smaller chunks
        ↓
Chunks stored in MongoDB
        ↓
Document status becomes "ready"
```

I used **Multer** to handle file uploads and **pdf-parse** to extract text from PDF files.

The project currently supports files up to **10 MB**.

---

## 3. Document Chunking

After extracting the text, I divide the document into smaller chunks.

I used:

- Chunk size: **1000 characters**
- Overlap: **200 characters**

The overlap helps preserve some context between consecutive chunks.

For example:

```text
Chunk 1 → characters 1 - 1000
Chunk 2 → characters 801 - 1800
Chunk 3 → characters 1601 - 2600
```

This makes it easier to retrieve smaller and more relevant portions of a document instead of processing the entire document for every question.

---

## 4. RAG-Based Question Answering

The main AI functionality of my project is based on **Retrieval-Augmented Generation (RAG)**.

When the user asks a question, the backend first searches the user's document chunks for relevant information.

The process is:

```text
User asks a question
        ↓
Backend receives the question
        ↓
Relevant document chunks are retrieved
        ↓
Question + retrieved context are sent to Gemini
        ↓
Gemini generates the answer
        ↓
Answer + document references are returned
        ↓
Question and answer are saved in history
```

In my current implementation, I use **keyword-based retrieval** instead of vector embeddings.

The system extracts keywords from the question, checks the document chunks for matching keywords, scores the matches, and selects the most relevant chunks.

---

## 5. Google Gemini Integration

I integrated **Google Gemini API** to generate answers from the retrieved document content.

I keep the Gemini API key inside the backend `.env` file instead of exposing it in the React frontend.

The backend prepares a prompt containing:

- User's question
- Relevant document content
- Instructions to answer using the provided context

Gemini then generates the final response.

---

## 6. Chat History

I also implemented chat history so that users can view their previous questions and answers.

Each history record contains information such as:

- User ID
- Question
- Answer
- Referenced document
- Relevant excerpt
- AI model
- Creation date

This allows users to go back and review their previous document-related questions.

---

# Project Structure

```text
RAG/
│
├── backend/
│   ├── config/
│   │   └── Database configuration
│   │
│   ├── controllers/
│   │   └── Application business logic
│   │
│   ├── middleware/
│   │   └── Authentication and file upload middleware
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Document.js
│   │   └── QueryHistory.js
│   │
│   ├── routes/
│   │   ├── auth routes
│   │   ├── document routes
│   │   └── chat routes
│   │
│   ├── uploads/
│   │   └── Uploaded documents
│   │
│   ├── utils/
│   │   ├── textExtractor.js
│   │   ├── ragRetrieval.js
│   │   └── aiIntegration.js
│   │
│   ├── .env
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   ├── context/
    │   ├── pages/
    │   ├── services/
    │   ├── styles/
    │   ├── App.js
    │   └── index.js
    │
    └── package.json
```

The project separates the frontend, backend, controllers, routes, models, middleware, and utility functions so that each part has a clear responsibility.

---

# API Endpoints

## Authentication

```text
POST /api/auth/signup
POST /api/auth/login
GET  /api/auth/me
```

## Documents

```text
POST   /api/documents/upload
GET    /api/documents
GET    /api/documents/:documentId
DELETE /api/documents/:documentId
```

## Chat

```text
POST   /api/chat/ask
GET    /api/chat/history
DELETE /api/chat/history/:historyId
```

These routes are protected where required using authentication middleware.

---

# Database Design

I used MongoDB to store user information, uploaded document information, extracted text, chunks, and chat history.

### User

```javascript
{
  name: String,
  email: String,
  password: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Document

```javascript
{
  userId: ObjectId,
  fileName: String,
  fileType: String,
  filePath: String,
  extractedText: String,
  status: String,
  textChunks: [
    {
      index: Number,
      text: String
    }
  ],
  fileSize: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### Query History

```javascript
{
  userId: ObjectId,
  question: String,
  answer: String,
  references: [
    {
      documentId: ObjectId,
      documentName: String,
      excerpt: String,
      chunkIndex: Number
    }
  ],
  model: String,
  tokensUsed: Number,
  createdAt: Date
}
```

---

# Security

I implemented some basic security measures in the application:

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Protected APIs require authentication.
- User documents are filtered using the user's ID.
- Uploaded files are validated by type and size.
- API keys are stored in environment variables instead of frontend code.

The project documentation also identifies HTTPS, proper CORS configuration, and secure secret storage as production-level improvements.

---

# Environment Variables

For local development, I configured the backend using environment variables.

```env
MONGODB_URI=mongodb://localhost:27017/rag_db

JWT_SECRET=your_secret_key

AI_PROVIDER=gemini

GEMINI_API_KEY=your_gemini_api_key

PORT=5000

NODE_ENV=development

MAX_FILE_SIZE=10485760
```

I kept the actual `.env` file out of GitHub so that sensitive API keys and database credentials are not exposed.

---

# Running the Project Locally

### Backend

```bash
cd backend
npm install
npm start
```

The backend runs on:

```text
http://localhost:5000
```

### Frontend

Open another terminal:

```bash
cd frontend
npm install
npm start
```

The frontend runs on:

```text
http://localhost:3000
```

MongoDB also needs to be running locally or the application can be configured to use MongoDB Atlas.

---

# What I Learned From This Project

While building this project, I got practical experience with:

- Building a full-stack MERN application
- Creating REST APIs using Express.js
- Connecting Node.js with MongoDB
- User authentication using JWT
- Password hashing using bcryptjs
- Handling PDF uploads
- Extracting text from documents
- Splitting documents into chunks
- Implementing a basic RAG pipeline
- Integrating Google Gemini API
- Managing frontend and backend communication using Axios
- Working with environment variables
- Debugging backend and frontend issues
- Structuring a real-world full-stack project

---

# Challenges I Faced

One of the main challenges was connecting all the different parts of the application together.

I had to handle:

1. User authentication
2. File uploads
3. PDF text extraction
4. Document processing
5. MongoDB storage
6. RAG-based retrieval
7. Gemini API integration
8. Frontend-backend communication

I also had to debug issues related to MongoDB connections, file upload paths, environment variables, and AI model/API configuration.

---

# Current Limitations

The current version has some limitations:

- RAG uses keyword matching instead of vector embeddings.
- Maximum file size is 10 MB.
- Scanned/image-based PDFs are not supported.
- There is no document collaboration feature.
- There is no API rate limiting.
- The current retrieval approach may become slower with a large number of documents.

These are areas I would improve in a future version.

---

# Future Improvements

If I continue improving this project, I would like to add:

- Vector embeddings for semantic search
- MongoDB Vector Search or another vector database
- Better document retrieval
- OCR support for scanned PDFs
- Document summarization
- Multiple AI model support
- Document sharing
- Advanced search filters
- API rate limiting
- Usage analytics
- Image support inside documents

---

# My Project Summary

This project helped me understand how a modern AI-powered full-stack application works.

The complete flow is:

```text
React Frontend
      ↓
Express / Node.js Backend
      ↓
User Authentication
      ↓
Document Upload
      ↓
PDF Text Extraction
      ↓
Text Chunking
      ↓
MongoDB
      ↓
Keyword-based Retrieval
      ↓
Google Gemini
      ↓
AI Answer + References
      ↓
React Frontend
```

Overall, I built this project to combine **MERN development with AI and RAG concepts** and to create a practical application where users can interact with their own documents using natural-language questions.
