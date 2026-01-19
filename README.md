# Homework Helper

An AI-powered app that helps parents assist their children with homework. Take a photo of any school problem and get step-by-step solutions with handwritten explanations.

## Features

- **Camera Capture**: Take photos of homework problems or select from photo library
- **AI Processing**: Powered by Nano Banana Pro for intelligent image editing
- **Handwritten Solutions**: AI generates solutions that look naturally handwritten on the original paper
- **Clean UI**: Minimal, friendly design that parents love using

## App Flow

1. **Home Screen** (`/`) - Welcome screen with scan button
2. **Camera Screen** (`/camera`) - Capture or select homework photo
3. **Processing Screen** (`/processing`) - Animated loading while AI generates solution (10 seconds)
4. **Result Screen** (`/result`) - View completed homework with solution

## Tech Stack

- Expo SDK 53
- React Native 0.76.7
- NativeWind (TailwindCSS)
- React Native Reanimated for animations
- Expo Camera for photo capture
- Expo Image Picker for gallery selection

## Status

UI shell is complete. AI integration with Nano Banana Pro to be added in the next iteration.
