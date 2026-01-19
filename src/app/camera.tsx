import { View, Text, Pressable, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useState, useRef } from 'react';
import { X, Zap, RotateCcw, Check, ImageIcon } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeIn, FadeOut, SlideInUp } from 'react-native-reanimated';

export default function CameraScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [flash, setFlash] = useState<boolean>(false);
  const cameraRef = useRef<CameraView>(null);

  const handleClose = () => {
    router.back();
  };

  const handleCapture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
      });
      if (photo?.uri) {
        setCapturedImage(photo.uri);
      }
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
  };

  const handleConfirm = () => {
    if (capturedImage) {
      router.push({
        pathname: '/processing',
        params: { imageUri: capturedImage },
      });
    }
  };

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setCapturedImage(result.assets[0].uri);
    }
  };

  const toggleFlash = () => {
    setFlash(!flash);
  };

  if (!permission) {
    return (
      <View className="flex-1 bg-black items-center justify-center">
        <Text className="text-white">Loading camera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 bg-slate-900 items-center justify-center px-8">
        <View className="bg-slate-800 rounded-3xl p-8 items-center">
          <View className="w-20 h-20 bg-indigo-600/20 rounded-full items-center justify-center mb-6">
            <ImageIcon size={40} color="#818cf8" strokeWidth={1.5} />
          </View>
          <Text className="text-white text-xl font-semibold text-center mb-3">
            Camera Access Needed
          </Text>
          <Text className="text-slate-400 text-center mb-6 leading-6">
            To scan homework problems, we need permission to use your camera
          </Text>
          <Pressable
            onPress={requestPermission}
            className="bg-indigo-600 px-8 py-4 rounded-2xl active:bg-indigo-700"
          >
            <Text className="text-white font-semibold text-base">Allow Camera</Text>
          </Pressable>
          <Pressable
            onPress={handlePickImage}
            className="mt-4 px-8 py-4 active:opacity-70"
          >
            <Text className="text-indigo-400 font-medium text-base">Choose from Library</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (capturedImage) {
    return (
      <View className="flex-1 bg-black">
        <Animated.View
          entering={FadeIn.duration(300)}
          style={{ flex: 1 }}
        >
          <Image
            source={{ uri: capturedImage }}
            style={{ flex: 1 }}
            resizeMode="contain"
          />
        </Animated.View>

        {/* Preview Header */}
        <View
          style={{ paddingTop: insets.top + 12, position: 'absolute', top: 0, left: 0, right: 0 }}
          className="px-4"
        >
          <Pressable
            onPress={handleClose}
            className="w-10 h-10 bg-black/50 rounded-full items-center justify-center"
          >
            <X size={22} color="#ffffff" strokeWidth={2} />
          </Pressable>
        </View>

        {/* Preview Controls */}
        <Animated.View
          entering={SlideInUp.delay(200).duration(400)}
          style={{ paddingBottom: insets.bottom + 20, position: 'absolute', bottom: 0, left: 0, right: 0 }}
          className="px-6"
        >
          <View className="bg-slate-900/90 rounded-3xl p-5 backdrop-blur-lg">
            <Text className="text-white text-center text-base mb-4 font-medium">
              Is the homework visible and clear?
            </Text>
            <View className="flex-row gap-4">
              <Pressable
                onPress={handleRetake}
                className="flex-1 bg-slate-700 py-4 rounded-2xl flex-row items-center justify-center active:bg-slate-600"
              >
                <RotateCcw size={20} color="#ffffff" strokeWidth={2} />
                <Text className="text-white font-semibold ml-2">Retake</Text>
              </Pressable>
              <Pressable
                onPress={handleConfirm}
                className="flex-1 bg-indigo-600 py-4 rounded-2xl flex-row items-center justify-center active:bg-indigo-700"
              >
                <Check size={20} color="#ffffff" strokeWidth={2} />
                <Text className="text-white font-semibold ml-2">Solve It</Text>
              </Pressable>
            </View>
          </View>
        </Animated.View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <CameraView
        ref={cameraRef}
        style={{ flex: 1 }}
        facing="back"
        flash={flash ? 'on' : 'off'}
      >
        {/* Camera Overlay */}
        <View style={{ flex: 1 }}>
          {/* Header */}
          <View
            style={{ paddingTop: insets.top + 12 }}
            className="flex-row items-center justify-between px-4"
          >
            <Pressable
              onPress={handleClose}
              className="w-10 h-10 bg-black/40 rounded-full items-center justify-center"
            >
              <X size={22} color="#ffffff" strokeWidth={2} />
            </Pressable>
            <View className="bg-black/40 px-4 py-2 rounded-full">
              <Text className="text-white text-sm font-medium">Point at homework</Text>
            </View>
            <Pressable
              onPress={toggleFlash}
              className="w-10 h-10 bg-black/40 rounded-full items-center justify-center"
            >
              <Zap
                size={20}
                color={flash ? '#fbbf24' : '#ffffff'}
                strokeWidth={2}
                fill={flash ? '#fbbf24' : 'transparent'}
              />
            </Pressable>
          </View>

          {/* Viewfinder Frame */}
          <View className="flex-1 items-center justify-center px-8">
            <View className="w-full aspect-[3/4] rounded-3xl border-2 border-white/40 overflow-hidden">
              {/* Corner accents */}
              <View className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-white rounded-tl-3xl" />
              <View className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-white rounded-tr-3xl" />
              <View className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-white rounded-bl-3xl" />
              <View className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-white rounded-br-3xl" />
            </View>
          </View>

          {/* Capture Controls */}
          <View
            style={{ paddingBottom: insets.bottom + 24 }}
            className="flex-row items-center justify-center gap-12"
          >
            <Pressable
              onPress={handlePickImage}
              className="w-14 h-14 bg-white/20 rounded-2xl items-center justify-center active:bg-white/30"
            >
              <ImageIcon size={26} color="#ffffff" strokeWidth={1.5} />
            </Pressable>

            <Pressable
              onPress={handleCapture}
              className="w-20 h-20 rounded-full border-4 border-white items-center justify-center active:scale-95"
            >
              <View className="w-16 h-16 bg-white rounded-full" />
            </Pressable>

            <View className="w-14 h-14" />
          </View>
        </View>
      </CameraView>
    </View>
  );
}
