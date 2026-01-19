# Homework Helper

An AI-powered app that helps parents assist their children with homework. Take a photo of any school problem and get step-by-step solutions with handwritten explanations.

## Features

- **User Authentication**: Sign up and login with email/password
- **Camera Capture**: Take photos of homework problems or select from photo library
- **AI Processing**: Powered by Nano Banana Pro (Gemini 3 Pro Image Preview) for intelligent image editing
- **Handwritten Solutions**: AI generates solutions that look naturally handwritten on the original paper
- **History**: View all previously solved homework with timestamps
- **Save & Share**: Save completed homework to photo library or share with others
- **Clean UI**: Minimal, friendly design that parents love using

## Architecture

### Frontend (Expo React Native)
- Expo SDK 53 with React Native 0.76.7
- NativeWind (TailwindCSS) for styling
- React Native Reanimated for animations
- React Query for server state management
- Expo Camera & Image Picker for photo capture

### Backend (Hono + SQLite)
- Hono web framework running on Bun
- SQLite database with Drizzle ORM
- JWT-based authentication
- Stores user accounts and homework solutions

## App Flow

1. **Auth Screen** (`/auth`) - Login or sign up
2. **Home Screen** (`/`) - Welcome screen with scan button & history access
3. **Camera Screen** (`/camera`) - Capture or select homework photo
4. **Processing Screen** (`/processing`) - AI analyzes and solves homework (~30 seconds)
5. **Result Screen** (`/result`) - View completed homework with solution, save or share
6. **History Screen** (`/history`) - View all previously solved homework

## Setup

### Environment Variables

Frontend (add to Vibecode ENV tab):
```
EXPO_PUBLIC_API_URL=http://localhost:3000
```

Backend uses:
```
EXPO_PUBLIC_VIBECODE_GOOGLE_API_KEY - API key for Nano Banana Pro (already set)
JWT_SECRET - Secret for JWT tokens (has default)
PORT - Server port (default: 3000)
```

## API Endpoints

### Auth
- `POST /auth/signup` - Create new account
- `POST /auth/login` - Login to existing account

### Protected (requires JWT)
- `GET /api/me` - Get current user
- `GET /api/homework` - Get homework history
- `GET /api/homework/:id` - Get specific homework
- `POST /api/homework/solve` - Solve homework (accepts base64 image)
- `DELETE /api/homework/:id` - Delete homework

## Database Schema

### Users
- `id` - UUID primary key
- `email` - Unique email address
- `passwordHash` - Bcrypt hashed password
- `name` - Optional display name
- `createdAt` - Timestamp

### Homework Solutions
- `id` - UUID primary key
- `userId` - Foreign key to users
- `originalImageUrl` - Base64 data URL of original image
- `solvedImageUrl` - Base64 data URL of solved image
- `status` - pending | processing | completed | failed
- `errorMessage` - Error message if failed
- `createdAt` - Timestamp
- `completedAt` - Timestamp when completed
