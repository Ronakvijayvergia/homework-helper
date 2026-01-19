import { View, Text, Pressable, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useState, useRef } from 'react';
import { X, Zap, RotateCcw, Check, ImageIcon, Camera } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeIn, SlideInUp } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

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
      <View className="flex-1 bg-[#0f1419] items-center justify-center">
        <Text className="text-slate-400">Loading camera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 bg-[#0f1419] items-center justify-center px-8">
        <View className="bg-[#1a2634] rounded-3xl p-8 items-center border border-slate-700/50">
          <View className="w-20 h-20 bg-emerald-500/20 rounded-full items-center justify-center mb-6">
            <Camera size={40} color="#10b981" strokeWidth={1.5} />
          </View>
          <Text className="text-white text-xl font-semibold text-center mb-3">
            Camera Access Needed
          </Text>
          <Text className="text-slate-400 text-center mb-6 leading-6">
            To scan homework problems, we need permission to use your camera
          </Text>
          <Pressable
            onPress={requestPermission}
            className="w-full rounded-2xl overflow-hidden active:opacity-90"
          >
            <LinearGradient
              colors={['#10b981', '#059669']}
              style={{ paddingVertical: 16, paddingHorizontal: 32, alignItems: 'center' }}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text className="text-white font-semibold text-base">Allow Camera</Text>
            </LinearGradient>
          </Pressable>
          <Pressable
            onPress={handlePickImage}
            className="mt-4 px-8 py-4 active:opacity-70"
          >
            <Text className="text-emerald-400 font-medium text-base">Choose from Library</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (capturedImage) {
    return (
      <View className="flex-1 bg-[#0f1419]">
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
            className="w-11 h-11 bg-black/60 rounded-full items-center justify-center active:bg-black/80"
          >
            <X size={22} color="#ffffff" strokeWidth={2} />
          </Pressable>
        </View>

        {/* Preview Controls */}
        <Animated.View
          entering={SlideInUp.delay(200).duration(400)}
          style={{ paddingBottom: insets.bottom + 20, position: 'absolute', bottom: 0, left: 0, right: 0 }}
          className="px-5"
        >
          <View className="bg-[#1a2634]/95 rounded-3xl p-5 border border-slate-700/30">
            <Text className="text-white text-center text-base mb-4 font-medium">
              Is the homework visible and clear?
            </Text>
            <View className="flex-row gap-3">
              <Pressable
                onPress={handleRetake}
                className="flex-1 bg-slate-700/80 py-4 rounded-2xl flex-row items-center justify-center active:bg-slate-600"
              >
                <RotateCcw size={20} color="#ffffff" strokeWidth={2} />
                <Text className="text-white font-semibold ml-2">Retake</Text>
              </Pressable>
              <Pressable
                onPress={handleConfirm}
                className="flex-1 rounded-2xl overflow-hidden active:opacity-90"
              >
                <LinearGradient
                  colors={['#10b981', '#059669']}
                  style={{ paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Check size={20} color="#ffffff" strokeWidth={2} />
                  <Text className="text-white font-semibold ml-2">Solve It</Text>
                </LinearGradient>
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
              className="w-11 h-11 bg-black/50 rounded-full items-center justify-center active:bg-black/70"
            >
              <X size={22} color="#ffffff" strokeWidth={2} />
            </Pressable>
            <View className="bg-[#0f1419]/80 px-5 py-2.5 rounded-full border border-emerald-500/30">
              <Text className="text-white text-sm font-medium">Point at homework</Text>
            </View>
            <Pressable
              onPress={toggleFlash}
              className="w-11 h-11 bg-black/50 rounded-full items-center justify-center active:bg-black/70"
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
          <View className="flex-1 items-center justify-center px-6">
            <View className="w-full aspect-[3/4] rounded-3xl overflow-hidden">
              {/* Subtle border */}
              <View className="absolute inset-0 rounded-3xl border-2 border-white/30" />

              {/* Corner accents with emerald */}
              <View className="absolute top-0 left-0 w-16 h-16 border-t-4 border-l-4 border-emerald-400 rounded-tl-3xl" />
              <View className="absolute top-0 right-0 w-16 h-16 border-t-4 border-r-4 border-emerald-400 rounded-tr-3xl" />
              <View className="absolute bottom-0 left-0 w-16 h-16 border-b-4 border-l-4 border-emerald-400 rounded-bl-3xl" />
              <View className="absolute bottom-0 right-0 w-16 h-16 border-b-4 border-r-4 border-emerald-400 rounded-br-3xl" />
            </View>
          </View>

          {/* Capture Controls */}
          <View
            style={{ paddingBottom: insets.bottom + 28 }}
            className="flex-row items-center justify-center"
          >
            <Pressable
              onPress={handlePickImage}
              className="w-14 h-14 bg-white/15 rounded-2xl items-center justify-center active:bg-white/25 mr-10"
            >
              <ImageIcon size={26} color="#ffffff" strokeWidth={1.5} />
            </Pressable>

            <Pressable
              onPress={handleCapture}
              className="w-20 h-20 rounded-full items-center justify-center active:scale-95"
              style={{
                borderWidth: 4,
                borderColor: '#10b981',
              }}
            >
              <View className="w-16 h-16 bg-white rounded-full" />
            </Pressable>

            <View className="w-14 h-14 ml-10" />
          </View>
        </View>
      </CameraView>
    </View>
  );
}
