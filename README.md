# VoyageVault

A full-stack travel experience sharing application that enables users to discover, share, and discuss travel experiences at nearby locations.

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Installation](#installation)
- [Configuration](#configuration)
- [Development](#development)
- [Features](#features)
- [API Documentation](#api-documentation)

## Project Overview

VoyageVault is a location-based social platform where travelers can:
- Create and share posts about travel experiences
- Discover nearby posts and attractions
- Connect with other travelers in real-time chat
- Find information about nearby places using location services

## Tech Stack

### Frontend
- **Framework**: React 19 with Vite
- **Styling**: Tailwind CSS
- **Maps**: Leaflet & React Leaflet
- **Real-time Communication**: Socket.io Client
- **HTTP Client**: Axios
- **Routing**: React Router v7
- **Build Tool**: Vite

### Backend
- **Runtime**: Node.js
- **Server**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt
- **File Storage**: Cloudinary
- **Real-time**: Socket.io
- **CORS**: Enabled for cross-origin requests
- **File Upload**: Multer

## Project Structure

```
VoyageVault/
├── Frontend/                    # React frontend application
│   ├── src/
│   │   ├── components/         # Reusable React components
│   │   ├── pages/              # Page components (Chats, Home, CreatePost, etc.)
│   │   ├── context/            # React Context (Auth, Socket)
│   │   ├── hooks/              # Custom React hooks
│   │   ├── api/                # API configuration (Axios instance)
│   │   ├── ui-components/      # Shared UI components (Button, Card, InputField)
│   │   └── utils/              # Utility functions
│   ├── package.json
│   ├── vite.config.js
│   └── README.md
│
└── Backend/                     # Node.js backend application
    ├── src/
    │   ├── config/             # Configuration files (MongoDB, Cloudinary)
    │   ├── controllers/        # Route controllers (Auth, Post, Conversation)
    │   ├── models/             # Mongoose schemas (User, Post, Message, Conversation)
    │   ├── routes/             # API routes
    │   └── middlewares/        # Custom middlewares (Auth)
    ├── server.js               # Express server entry point
    ├── socket.js               # Socket.io configuration
    ├── index.js                # Application entry point
    ├── package.json
    └── .env.example            # Environment variables template
```

## Getting Started

### Prerequisites

- Node.js v16 or higher
- npm or yarn package manager
- MongoDB instance (local or cloud)
- Cloudinary account (for image uploads)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd VoyageVault
   ```

2. **Install Frontend Dependencies**
   ```bash
   cd Frontend
   npm install
   cd ..
   ```

3. **Install Backend Dependencies**
   ```bash
   cd Backend
   npm install
   cd ..
   ```

## Configuration

### Backend Environment Setup

Create a `.env` file in the `Backend` directory:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/voyagevault

# JWT
JWT_SECRET=your_jwt_secret_key

# Cloudinary
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

### Frontend Environment Setup

Create a `.env` file in the `Frontend` directory:

```env
VITE_API_BASE_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

## Development

### Running the Backend

```bash
cd Backend
npm run dev
```

The backend will start on `http://localhost:5000` with hot-reload enabled via Nodemon.

### Running the Frontend

In a new terminal:

```bash
cd Frontend
npm run dev
```

The frontend will be available at `http://localhost:5173` with HMR (Hot Module Replacement) enabled.

### Building for Production

**Frontend:**
```bash
cd Frontend
npm run build
```

**Backend:**
```bash
cd Backend
npm start
```

## Features

### User Management
- User registration and authentication
- JWT-based session management
- Secure password hashing with bcrypt

### Posts
- Create travel experience posts
- Upload images via Cloudinary
- View post details
- Edit and delete posts
- Filter posts by location and categories

### Location Services
- Real-time location picker
- Nearby place discovery using Overpass API
- Location-based post filtering
- Interactive map visualization

### Real-time Chat
- Direct messaging between users
- Real-time notifications using Socket.io
- Conversation history
- User presence status

### User Interface
- Responsive design with Tailwind CSS
- Interactive maps with Leaflet
- Modal overlays for location selection
- Search and filter functionality

## API Documentation

The API follows RESTful principles with the following main endpoints:

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Posts
- `GET /api/posts` - Get all posts
- `GET /api/posts/:id` - Get post details
- `POST /api/posts` - Create new post
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post

### Conversations
- `GET /api/conversations` - Get user conversations
- `POST /api/conversations` - Start new conversation
- `GET /api/conversations/:id/messages` - Get messages

For detailed API documentation, see individual route files in `Backend/src/routes/`.

## Contributing

1. Create a feature branch (`git checkout -b feature/amazing-feature`)
2. Commit your changes (`git commit -m 'Add amazing feature'`)
3. Push to the branch (`git push origin feature/amazing-feature`)
4. Open a Pull Request

## License

This project is licensed under the ISC License - see the LICENSE file for details.

---

**Happy travels with VoyageVault!** 🌍✈️
