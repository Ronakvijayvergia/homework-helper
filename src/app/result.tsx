import { View, Text, Pressable, Image, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Home, Share2, Camera, Download, ChevronDown, ChevronUp } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp, SlideInRight } from 'react-native-reanimated';
import { useState } from 'react';

export default function ResultScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { imageUri } = useLocalSearchParams<{ imageUri: string }>();
  const [showOriginal, setShowOriginal] = useState(false);

  const handleGoHome = () => {
    router.replace('/');
  };

  const handleScanAnother = () => {
    router.replace('/camera');
  };

  const handleShare = () => {
    // Share functionality will be added later
  };

  const handleSave = () => {
    // Save to gallery functionality will be added later
  };

  return (
    <View className="flex-1 bg-slate-50">
      {/* Header */}
      <LinearGradient
        colors={['#4f46e5', '#6366f1']}
        style={{ paddingTop: insets.top }}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Animated.View
          entering={FadeInDown.duration(400)}
          className="flex-row items-center justify-between px-5 py-4"
        >
          <Pressable
            onPress={handleGoHome}
            className="w-10 h-10 bg-white/20 rounded-xl items-center justify-center active:bg-white/30"
          >
            <Home size={20} color="#ffffff" strokeWidth={2} />
          </Pressable>
          <Text className="text-white text-lg font-semibold">Solution Ready</Text>
          <Pressable
            onPress={handleShare}
            className="w-10 h-10 bg-white/20 rounded-xl items-center justify-center active:bg-white/30"
          >
            <Share2 size={20} color="#ffffff" strokeWidth={2} />
          </Pressable>
        </Animated.View>
      </LinearGradient>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Result Image */}
        <Animated.View
          entering={SlideInRight.delay(200).duration(500)}
          className="mx-5 mt-5"
        >
          <View className="bg-white rounded-3xl overflow-hidden shadow-lg">
            <View className="p-4 border-b border-slate-100">
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className="text-lg font-semibold text-slate-800">Completed Homework</Text>
                  <Text className="text-sm text-slate-500">With handwritten solution</Text>
                </View>
                <View className="bg-emerald-100 px-3 py-1.5 rounded-full">
                  <Text className="text-emerald-700 text-xs font-medium">Solved</Text>
                </View>
              </View>
            </View>

            {imageUri && (
              <View className="aspect-[3/4]">
                <Image
                  source={{ uri: imageUri }}
                  style={{ flex: 1 }}
                  resizeMode="contain"
                />
              </View>
            )}

            {/* Action buttons on image */}
            <View className="p-4 flex-row gap-3">
              <Pressable
                onPress={handleSave}
                className="flex-1 bg-slate-100 py-3.5 rounded-xl flex-row items-center justify-center active:bg-slate-200"
              >
                <Download size={18} color="#475569" strokeWidth={2} />
                <Text className="text-slate-700 font-medium ml-2">Save</Text>
              </Pressable>
              <Pressable
                onPress={handleShare}
                className="flex-1 bg-slate-100 py-3.5 rounded-xl flex-row items-center justify-center active:bg-slate-200"
              >
                <Share2 size={18} color="#475569" strokeWidth={2} />
                <Text className="text-slate-700 font-medium ml-2">Share</Text>
              </Pressable>
            </View>
          </View>
        </Animated.View>

        {/* Original Image Toggle */}
        <Animated.View
          entering={FadeInUp.delay(400).duration(400)}
          className="mx-5 mt-4"
        >
          <Pressable
            onPress={() => setShowOriginal(!showOriginal)}
            className="bg-white rounded-2xl p-4 flex-row items-center justify-between active:bg-slate-50"
          >
            <Text className="text-slate-700 font-medium">View Original Photo</Text>
            {showOriginal ? (
              <ChevronUp size={20} color="#64748b" strokeWidth={2} />
            ) : (
              <ChevronDown size={20} color="#64748b" strokeWidth={2} />
            )}
          </Pressable>

          {showOriginal && imageUri && (
            <View className="mt-2 bg-white rounded-2xl overflow-hidden">
              <View className="aspect-[3/4]">
                <Image
                  source={{ uri: imageUri }}
                  style={{ flex: 1 }}
                  resizeMode="contain"
                />
              </View>
            </View>
          )}
        </Animated.View>

        {/* Scan Another Button */}
        <Animated.View
          entering={FadeInUp.delay(500).duration(400)}
          className="mx-5 mt-6 mb-8"
        >
          <Pressable
            onPress={handleScanAnother}
            className="bg-indigo-600 py-5 rounded-2xl flex-row items-center justify-center active:bg-indigo-700"
            style={{ shadowColor: '#4f46e5', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 16, elevation: 8 }}
          >
            <Camera size={22} color="#ffffff" strokeWidth={2} />
            <Text className="text-white text-lg font-semibold ml-3">Scan Another Problem</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>

      {/* Bottom safe area */}
      <View style={{ height: insets.bottom }} />
    </View>
  );
}
