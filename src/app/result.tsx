import { View, Text, Pressable, Image, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Home, Share2, Camera, Download, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react-native';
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
    <View className="flex-1 bg-[#0f1419]">
      {/* Header */}
      <LinearGradient
        colors={['#10b981', '#059669']}
        style={{ paddingTop: insets.top }}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Animated.View
          entering={FadeInDown.duration(400)}
          className="flex-row items-center justify-between px-5 py-4"
        >
          <Pressable
            onPress={handleGoHome}
            className="w-11 h-11 bg-white/20 rounded-xl items-center justify-center active:bg-white/30"
          >
            <Home size={20} color="#ffffff" strokeWidth={2} />
          </Pressable>
          <View className="flex-row items-center">
            <CheckCircle2 size={20} color="#ffffff" strokeWidth={2} />
            <Text className="text-white text-lg font-semibold ml-2">Solution Ready</Text>
          </View>
          <Pressable
            onPress={handleShare}
            className="w-11 h-11 bg-white/20 rounded-xl items-center justify-center active:bg-white/30"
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
          <View className="bg-[#1a2634] rounded-3xl overflow-hidden border border-slate-700/30">
            <View className="p-4 border-b border-slate-700/30">
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className="text-lg font-semibold text-white">Completed Homework</Text>
                  <Text className="text-sm text-slate-400">With handwritten solution</Text>
                </View>
                <View className="bg-emerald-500/20 px-3 py-1.5 rounded-full border border-emerald-500/30">
                  <Text className="text-emerald-400 text-xs font-medium">Solved</Text>
                </View>
              </View>
            </View>

            {imageUri && (
              <View className="aspect-[3/4] bg-slate-900/50">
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
                className="flex-1 bg-slate-700/60 py-3.5 rounded-xl flex-row items-center justify-center active:bg-slate-600"
              >
                <Download size={18} color="#94a3b8" strokeWidth={2} />
                <Text className="text-slate-300 font-medium ml-2">Save</Text>
              </Pressable>
              <Pressable
                onPress={handleShare}
                className="flex-1 bg-slate-700/60 py-3.5 rounded-xl flex-row items-center justify-center active:bg-slate-600"
              >
                <Share2 size={18} color="#94a3b8" strokeWidth={2} />
                <Text className="text-slate-300 font-medium ml-2">Share</Text>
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
            className="bg-[#1a2634] rounded-2xl p-4 flex-row items-center justify-between active:bg-[#243447] border border-slate-700/30"
          >
            <Text className="text-slate-300 font-medium">View Original Photo</Text>
            {showOriginal ? (
              <ChevronUp size={20} color="#64748b" strokeWidth={2} />
            ) : (
              <ChevronDown size={20} color="#64748b" strokeWidth={2} />
            )}
          </Pressable>

          {showOriginal && imageUri && (
            <View className="mt-2 bg-[#1a2634] rounded-2xl overflow-hidden border border-slate-700/30">
              <View className="aspect-[3/4] bg-slate-900/50">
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
            className="rounded-2xl overflow-hidden active:opacity-90"
          >
            <LinearGradient
              colors={['#10b981', '#059669']}
              style={{
                paddingVertical: 18,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Camera size={22} color="#ffffff" strokeWidth={2} />
              <Text className="text-white text-lg font-semibold ml-3">Scan Another Problem</Text>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      </ScrollView>

      {/* Bottom safe area */}
      <View style={{ height: insets.bottom }} />
    </View>
  );
}
