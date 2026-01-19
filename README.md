# Homework Helper

An AI-powered app that helps parents assist their children with homework. Take a photo of any school problem and get step-by-step solutions with handwritten explanations.

## Features

- **Camera Capture**: Take photos of homework problems or select from photo library
- **AI Processing**: Powered by Nano Banana Pro (Gemini 3 Pro Image Preview) for intelligent image editing
- **Handwritten Solutions**: AI generates solutions that look naturally handwritten on the original paper
- **Save & Share**: Save completed homework to photo library or share with others
- **Clean UI**: Minimal, friendly design that parents love using
- **Freemium Model**: First 5 uses are free, then subscription required

## Subscription Plans

- Monthly: $4.99/month
- Annual: $29.99/year (best value)

## Tech Stack

- Expo SDK 53 with React Native 0.76.7
- NativeWind (TailwindCSS) for styling
- React Native Reanimated for animations
- Expo Camera & Image Picker for photo capture
- RevenueCat for in-app purchases

## App Flow

1. **Home Screen** (`/`) - Welcome screen with scan button and remaining free uses
2. **Camera Screen** (`/camera`) - Capture or select homework photo
3. **Processing Screen** (`/processing`) - AI analyzes and solves homework (~30 seconds)
4. **Result Screen** (`/result`) - View completed homework with solution, save or share
5. **Paywall Screen** (`/paywall`) - Subscription options when free uses are exhausted

## Environment Variables

```
EXPO_PUBLIC_VIBECODE_GOOGLE_API_KEY - API key for Nano Banana Pro
EXPO_PUBLIC_VIBECODE_REVENUECAT_TEST_KEY - RevenueCat test API key
EXPO_PUBLIC_VIBECODE_REVENUECAT_APPLE_KEY - RevenueCat Apple production key
EXPO_PUBLIC_VIBECODE_REVENUECAT_GOOGLE_KEY - RevenueCat Google production key
```

## Backend (Optional)

The `server/` folder contains a backend API for user authentication and homework history storage. This is not required for the core functionality but can be enabled for multi-device sync.
