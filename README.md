# Homework Helper

An AI-powered app that helps parents assist their children with homework. Take a photo of any school problem and get step-by-step solutions with handwritten explanations.

## Features

- **Camera Capture**: Take photos of homework problems or select from photo library
- **AI Processing**: Powered by Nano Banana Pro (Gemini 3 Pro Image Preview) for intelligent image editing
- **Handwritten Solutions**: AI generates solutions that look naturally handwritten on the original paper
- **Save & Share**: Save completed homework to photo library or share with others
- **Clean UI**: Minimal, friendly design that parents love using

## App Flow

1. **Home Screen** (`/`) - Welcome screen with scan button
2. **Camera Screen** (`/camera`) - Capture or select homework photo
3. **Processing Screen** (`/processing`) - AI analyzes and solves homework (~30 seconds)
4. **Result Screen** (`/result`) - View completed homework with solution, save or share

## Tech Stack

- Expo SDK 53
- React Native 0.76.7
- NativeWind (TailwindCSS)
- React Native Reanimated for animations
- Expo Camera for photo capture
- Expo Image Picker for gallery selection
- Expo FileSystem for image processing
- Expo MediaLibrary for saving images
- Expo Sharing for sharing

## AI Integration

The app uses Nano Banana Pro (Gemini 3 Pro Image Preview) API to:
1. Analyze the homework image
2. Complete the assignment by writing correct answers in pen
3. Show all work for all problems
4. Return the solved homework as an image

API endpoint: `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent`

## Environment Variables

- `EXPO_PUBLIC_VIBECODE_GOOGLE_API_KEY` - API key for Nano Banana Pro
