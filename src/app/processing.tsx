import { View, Text, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useState, useRef } from 'react';
import { PenTool, Sparkles, Check, AlertCircle, RotateCcw } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
  FadeIn,
  interpolate,
} from 'react-native-reanimated';
import * as FileSystem from 'expo-file-system';
import { api } from '@/lib/api';

const LOADING_STEPS = [
  { label: 'Uploading image...', icon: 'upload' },
  { label: 'Analyzing problem...', icon: 'analyze' },
  { label: 'Generating solution...', icon: 'generate' },
  { label: 'Writing answer...', icon: 'write' },
];

export default function ProcessingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { imageUri } = useLocalSearchParams<{ imageUri: string }>();
  const [currentStep, setCurrentStep] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasStartedRef = useRef(false);

  // Animation values
  const pencilRotation = useSharedValue(0);
  const pencilY = useSharedValue(0);
  const progressWidth = useSharedValue(0);
  const pulseScale = useSharedValue(1);
  const checkScale = useSharedValue(0);
  const ringRotation = useSharedValue(0);

  const startProcessing = async () => {
    if (!imageUri || hasStartedRef.current) return;
    hasStartedRef.current = true;

    try {
      console.log('Starting homework solving...', imageUri);

      // Read the image as base64
      const imageBase64 = await FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Determine mime type from URI
      const extension = imageUri.split('.').pop()?.toLowerCase();
      let mimeType = 'image/jpeg';
      if (extension === 'png') {
        mimeType = 'image/png';
      } else if (extension === 'webp') {
        mimeType = 'image/webp';
      }

      // Call the backend API
      const result = await api.solveHomework(imageBase64, mimeType);

      if (result.status === 'completed' && result.solvedImageUrl) {
        // Save the base64 image to a local file for display
        const timestamp = Date.now();
        const solvedImageUri = `${FileSystem.documentDirectory}solved_homework_${timestamp}.png`;

        // Extract base64 data from data URL
        const base64Data = result.solvedImageUrl.replace(/^data:image\/\w+;base64,/, '');
        await FileSystem.writeAsStringAsync(solvedImageUri, base64Data, {
          encoding: FileSystem.EncodingType.Base64,
        });

        // Success - show completion and navigate
        setIsComplete(true);
        progressWidth.value = withTiming(100, { duration: 500 });
        setCurrentStep(LOADING_STEPS.length - 1);

        checkScale.value = withSequence(
          withTiming(1.2, { duration: 200, easing: Easing.out(Easing.ease) }),
          withTiming(1, { duration: 150 })
        );

        // Navigate to result after showing completion
        setTimeout(() => {
          router.replace({
            pathname: '/result',
            params: {
              imageUri: imageUri,
              solvedImageUri: solvedImageUri,
              homeworkId: result.id,
            },
          });
        }, 1200);
      } else {
        // Error occurred
        console.error('Homework solving failed:', result.errorMessage);
        setError(result.errorMessage ?? 'Failed to solve homework');
      }
    } catch (err) {
      console.error('Processing error:', err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    }
  };

  useEffect(() => {
    // Pencil writing animation
    pencilRotation.value = withRepeat(
      withSequence(
        withTiming(-12, { duration: 350, easing: Easing.inOut(Easing.ease) }),
        withTiming(12, { duration: 350, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    pencilY.value = withRepeat(
      withSequence(
        withTiming(-6, { duration: 450, easing: Easing.inOut(Easing.ease) }),
        withTiming(6, { duration: 450, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    // Pulse animation for the background circle
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.15, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    // Ring rotation
    ringRotation.value = withRepeat(
      withTiming(360, { duration: 8000, easing: Easing.linear }),
      -1,
      false
    );

    // Animate progress bar slowly while processing
    progressWidth.value = withTiming(80, {
      duration: 30000,
      easing: Easing.out(Easing.ease),
    });

    // Step progression
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < LOADING_STEPS.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 7500);

    // Start AI processing
    startProcessing();

    return () => {
      clearInterval(stepInterval);
    };
  }, []);

  const handleRetry = () => {
    setError(null);
    hasStartedRef.current = false;
    setCurrentStep(0);
    progressWidth.value = 0;
    progressWidth.value = withTiming(80, {
      duration: 30000,
      easing: Easing.out(Easing.ease),
    });
    startProcessing();
  };

  const handleGoBack = () => {
    router.back();
  };

  const pencilAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${pencilRotation.value}deg` },
      { translateY: pencilY.value },
    ],
  }));

  const progressAnimatedStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }));

  const pulseAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: interpolate(pulseScale.value, [1, 1.15], [0.4, 0.1]),
  }));

  const ringAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${ringRotation.value}deg` }],
  }));

  const checkAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  // Error state
  if (error) {
    return (
      <View className="flex-1 bg-[#0f1419]">
        <LinearGradient
          colors={['#0f1419', '#1a2634', '#0f1419']}
          style={{ flex: 1 }}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={{ paddingTop: insets.top, flex: 1 }} className="items-center justify-center px-8">
            <View className="w-24 h-24 bg-red-500/20 rounded-full items-center justify-center mb-6">
              <AlertCircle size={48} color="#ef4444" strokeWidth={1.5} />
            </View>

            <Text className="text-2xl font-bold text-white text-center mb-3">
              Something Went Wrong
            </Text>
            <Text className="text-base text-slate-400 text-center mb-8 leading-6">
              {error}
            </Text>

            <View className="w-full gap-3">
              <Pressable
                onPress={handleRetry}
                className="rounded-2xl overflow-hidden active:opacity-90"
              >
                <LinearGradient
                  colors={['#10b981', '#059669']}
                  style={{
                    paddingVertical: 16,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <RotateCcw size={20} color="#ffffff" strokeWidth={2} />
                  <Text className="text-white font-semibold ml-2">Try Again</Text>
                </LinearGradient>
              </Pressable>

              <Pressable
                onPress={handleGoBack}
                className="bg-slate-700/60 py-4 rounded-2xl items-center active:bg-slate-600"
              >
                <Text className="text-slate-300 font-semibold">Take New Photo</Text>
              </Pressable>
            </View>
          </View>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#0f1419]">
      <LinearGradient
        colors={['#0f1419', '#1a2634', '#0f1419']}
        style={{ flex: 1 }}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Accent glow */}
        <View
          className="absolute top-1/3 left-1/2 w-80 h-80 rounded-full"
          style={{
            backgroundColor: '#10b981',
            opacity: 0.08,
            transform: [{ translateX: -160 }, { translateY: -160 }],
          }}
        />

        <View style={{ paddingTop: insets.top, flex: 1 }} className="items-center justify-center px-8">
          {/* Animated Icon Container */}
          <View className="items-center mb-14">
            {/* Outer rotating ring */}
            <Animated.View
              style={[
                ringAnimatedStyle,
                {
                  position: 'absolute',
                  width: 200,
                  height: 200,
                  borderRadius: 100,
                  borderWidth: 2,
                  borderColor: 'transparent',
                  borderTopColor: '#10b981',
                  borderRightColor: '#10b981',
                },
              ]}
            />

            {/* Pulsing background */}
            <Animated.View
              style={[
                pulseAnimatedStyle,
                {
                  position: 'absolute',
                  width: 180,
                  height: 180,
                  borderRadius: 90,
                  backgroundColor: '#10b981',
                },
              ]}
            />

            {/* Middle ring */}
            <View
              className="absolute w-44 h-44 rounded-full border border-emerald-500/20"
            />

            {/* Main circle */}
            <View className="w-40 h-40 rounded-full items-center justify-center bg-[#1a2634] border border-slate-700/50">
              {isComplete ? (
                <Animated.View style={checkAnimatedStyle}>
                  <LinearGradient
                    colors={['#10b981', '#059669']}
                    style={{
                      width: 96,
                      height: 96,
                      borderRadius: 48,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Check size={48} color="#ffffff" strokeWidth={3} />
                  </LinearGradient>
                </Animated.View>
              ) : (
                <Animated.View style={pencilAnimatedStyle}>
                  <PenTool size={56} color="#10b981" strokeWidth={1.5} />
                </Animated.View>
              )}
            </View>
          </View>

          {/* Status Text */}
          <Animated.View
            entering={FadeIn.duration(400)}
            className="items-center mb-10"
          >
            <Text className="text-2xl font-bold text-white text-center mb-2">
              {isComplete ? 'Solution Ready!' : 'Working on it...'}
            </Text>
            <Text className="text-base text-slate-400 text-center">
              {isComplete
                ? 'Your homework has been solved'
                : LOADING_STEPS[currentStep]?.label ?? 'Processing...'}
            </Text>
          </Animated.View>

          {/* Progress Bar */}
          <View className="w-full max-w-xs mb-8">
            <View className="h-1.5 bg-slate-700/50 rounded-full overflow-hidden">
              <Animated.View
                style={[
                  progressAnimatedStyle,
                  {
                    height: '100%',
                    borderRadius: 9999,
                  },
                ]}
              >
                <LinearGradient
                  colors={isComplete ? ['#10b981', '#059669'] : ['#10b981', '#059669']}
                  style={{ flex: 1, borderRadius: 9999 }}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />
              </Animated.View>
            </View>
          </View>

          {/* Step Indicators */}
          <View className="flex-row items-center gap-3">
            {LOADING_STEPS.map((step, index) => (
              <View
                key={index}
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: index <= currentStep
                    ? '#10b981'
                    : '#334155',
                }}
              />
            ))}
          </View>

          {/* Tip */}
          {!isComplete && (
            <View className="absolute bottom-0 left-0 right-0" style={{ paddingBottom: insets.bottom + 40 }}>
              <View className="mx-6 bg-[#1a2634]/90 rounded-2xl p-4 flex-row items-center border border-slate-700/30">
                <View className="w-11 h-11 bg-emerald-500/20 rounded-xl items-center justify-center mr-4">
                  <Sparkles size={22} color="#10b981" strokeWidth={2} />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-medium text-white">Please wait</Text>
                  <Text className="text-xs text-slate-400 mt-0.5">
                    AI is solving your homework (~30 seconds)
                  </Text>
                </View>
              </View>
            </View>
          )}
        </View>
      </LinearGradient>
    </View>
  );
}
