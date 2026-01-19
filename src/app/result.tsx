import { View, Text, Pressable, Image, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Home, Share2, Camera, Download, ChevronDown, ChevronUp, CheckCircle2, ArrowLeft } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp, SlideInRight } from 'react-native-reanimated';
import { useState } from 'react';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';

export default function ResultScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { imageUri, solvedImageUri, fromHistory } = useLocalSearchParams<{
    imageUri: string;
    solvedImageUri: string;
    fromHistory?: string;
  }>();
  const [showOriginal, setShowOriginal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const isFromHistory = fromHistory === 'true';

  // Use the solved image if available, otherwise fall back to original
  const displayImageUri = solvedImageUri ?? imageUri;

  // Check if the image is a data URL (from history) or a file URI
  const isDataUrl = displayImageUri?.startsWith('data:');

  const handleGoHome = () => {
    router.replace('/');
  };

  const handleGoBack = () => {
    router.back();
  };

  const handleScanAnother = () => {
    router.replace('/camera');
  };

  const handleShare = async () => {
    if (!displayImageUri) return;

    try {
      let uriToShare = displayImageUri;

      // If it's a data URL, save it to a temp file first
      if (isDataUrl) {
        const base64Data = displayImageUri.replace(/^data:image\/\w+;base64,/, '');
        const tempUri = `${FileSystem.cacheDirectory}share_temp_${Date.now()}.png`;
        await FileSystem.writeAsStringAsync(tempUri, base64Data, {
          encoding: FileSystem.EncodingType.Base64,
        });
        uriToShare = tempUri;
      }

      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(uriToShare);
      }
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  const handleSave = async () => {
    if (!displayImageUri || isSaving) return;

    try {
      setIsSaving(true);

      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        console.error('Media library permission not granted');
        setIsSaving(false);
        return;
      }

      let uriToSave = displayImageUri;

      // If it's a data URL, save it to a temp file first
      if (isDataUrl) {
        const base64Data = displayImageUri.replace(/^data:image\/\w+;base64,/, '');
        const tempUri = `${FileSystem.cacheDirectory}save_temp_${Date.now()}.png`;
        await FileSystem.writeAsStringAsync(tempUri, base64Data, {
          encoding: FileSystem.EncodingType.Base64,
        });
        uriToSave = tempUri;
      }

      await MediaLibrary.saveToLibraryAsync(uriToSave);
      setSaveSuccess(true);

      // Reset success state after 2 seconds
      setTimeout(() => {
        setSaveSuccess(false);
      }, 2000);
    } catch (error) {
      console.error('Save error:', error);
    } finally {
      setIsSaving(false);
    }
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
            onPress={isFromHistory ? handleGoBack : handleGoHome}
            className="w-11 h-11 bg-white/20 rounded-xl items-center justify-center active:bg-white/30"
          >
            {isFromHistory ? (
              <ArrowLeft size={20} color="#ffffff" strokeWidth={2} />
            ) : (
              <Home size={20} color="#ffffff" strokeWidth={2} />
            )}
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

            {displayImageUri && (
              <View className="aspect-[3/4] bg-slate-900/50">
                <Image
                  source={{ uri: displayImageUri }}
                  style={{ flex: 1 }}
                  resizeMode="contain"
                />
              </View>
            )}

            {/* Action buttons on image */}
            <View className="p-4 flex-row gap-3">
              <Pressable
                onPress={handleSave}
                disabled={isSaving}
                className="flex-1 bg-slate-700/60 py-3.5 rounded-xl flex-row items-center justify-center active:bg-slate-600"
              >
                {saveSuccess ? (
                  <>
                    <CheckCircle2 size={18} color="#10b981" strokeWidth={2} />
                    <Text className="text-emerald-400 font-medium ml-2">Saved!</Text>
                  </>
                ) : (
                  <>
                    <Download size={18} color="#94a3b8" strokeWidth={2} />
                    <Text className="text-slate-300 font-medium ml-2">
                      {isSaving ? 'Saving...' : 'Save'}
                    </Text>
                  </>
                )}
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
        {imageUri && solvedImageUri && (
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

            {showOriginal && (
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
        )}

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
