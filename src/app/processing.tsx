import { View, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pencil, BookOpen, Check } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  withDelay,
  Easing,
  FadeIn,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';

const LOADING_STEPS = [
  { label: 'Analyzing problem...', icon: 'analyze' },
  { label: 'Understanding context...', icon: 'understand' },
  { label: 'Generating solution...', icon: 'generate' },
  { label: 'Writing answer...', icon: 'write' },
];

export default function ProcessingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { imageUri } = useLocalSearchParams<{ imageUri: string }>();
  const [currentStep, setCurrentStep] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  // Animation values
  const pencilRotation = useSharedValue(0);
  const pencilY = useSharedValue(0);
  const progressWidth = useSharedValue(0);
  const pulseScale = useSharedValue(1);
  const checkScale = useSharedValue(0);

  useEffect(() => {
    // Pencil writing animation
    pencilRotation.value = withRepeat(
      withSequence(
        withTiming(-15, { duration: 300, easing: Easing.inOut(Easing.ease) }),
        withTiming(15, { duration: 300, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    pencilY.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 400, easing: Easing.inOut(Easing.ease) }),
        withTiming(8, { duration: 400, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    // Pulse animation for the background circle
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.1, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    // Progress bar animation (10 seconds total)
    progressWidth.value = withTiming(100, {
      duration: 10000,
      easing: Easing.linear,
    });

    // Step progression
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < LOADING_STEPS.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 2500);

    // Complete after 10 seconds
    const completeTimeout = setTimeout(() => {
      setIsComplete(true);
      checkScale.value = withSequence(
        withTiming(1.2, { duration: 200, easing: Easing.out(Easing.ease) }),
        withTiming(1, { duration: 150 })
      );

      // Navigate to result after showing completion
      setTimeout(() => {
        router.replace({
          pathname: '/result',
          params: { imageUri: imageUri || '' },
        });
      }, 1200);
    }, 10000);

    return () => {
      clearInterval(stepInterval);
      clearTimeout(completeTimeout);
    };
  }, []);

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
    opacity: interpolate(pulseScale.value, [1, 1.1], [0.3, 0.15]),
  }));

  const checkAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  return (
    <View className="flex-1 bg-slate-50">
      <LinearGradient
        colors={['#eef2ff', '#e0e7ff', '#eef2ff']}
        style={{ flex: 1 }}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={{ paddingTop: insets.top, flex: 1 }} className="items-center justify-center px-8">
          {/* Animated Icon Container */}
          <View className="items-center mb-12">
            {/* Pulsing background */}
            <Animated.View
              style={[
                pulseAnimatedStyle,
                {
                  position: 'absolute',
                  width: 180,
                  height: 180,
                  borderRadius: 90,
                  backgroundColor: '#4f46e5',
                },
              ]}
            />

            {/* Main circle */}
            <View className="w-40 h-40 bg-white rounded-full items-center justify-center shadow-xl">
              {isComplete ? (
                <Animated.View style={checkAnimatedStyle}>
                  <View className="w-24 h-24 bg-emerald-500 rounded-full items-center justify-center">
                    <Check size={48} color="#ffffff" strokeWidth={3} />
                  </View>
                </Animated.View>
              ) : (
                <Animated.View style={pencilAnimatedStyle}>
                  <Pencil size={64} color="#4f46e5" strokeWidth={1.5} />
                </Animated.View>
              )}
            </View>
          </View>

          {/* Status Text */}
          <Animated.View
            entering={FadeIn.duration(400)}
            className="items-center mb-8"
          >
            <Text className="text-2xl font-bold text-slate-800 text-center mb-2">
              {isComplete ? 'Solution Ready!' : 'Working on it...'}
            </Text>
            <Text className="text-base text-slate-500 text-center">
              {isComplete
                ? 'Your homework has been solved'
                : LOADING_STEPS[currentStep]?.label ?? 'Processing...'}
            </Text>
          </Animated.View>

          {/* Progress Bar */}
          <View className="w-full max-w-xs mb-8">
            <View className="h-2 bg-slate-200 rounded-full overflow-hidden">
              <Animated.View
                style={[
                  progressAnimatedStyle,
                  {
                    height: '100%',
                    backgroundColor: isComplete ? '#10b981' : '#4f46e5',
                    borderRadius: 9999,
                  },
                ]}
              />
            </View>
          </View>

          {/* Step Indicators */}
          <View className="flex-row items-center gap-3">
            {LOADING_STEPS.map((step, index) => (
              <View
                key={index}
                className={`w-3 h-3 rounded-full ${
                  index <= currentStep
                    ? isComplete
                      ? 'bg-emerald-500'
                      : 'bg-indigo-600'
                    : 'bg-slate-300'
                }`}
              />
            ))}
          </View>

          {/* Tip */}
          {!isComplete && (
            <View className="absolute bottom-0 left-0 right-0" style={{ paddingBottom: insets.bottom + 40 }}>
              <View className="mx-8 bg-white/80 rounded-2xl p-4 flex-row items-center">
                <View className="w-10 h-10 bg-indigo-100 rounded-xl items-center justify-center mr-3">
                  <BookOpen size={20} color="#4f46e5" strokeWidth={2} />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-medium text-slate-700">Did you know?</Text>
                  <Text className="text-xs text-slate-500">
                    Our AI writes solutions in natural handwriting style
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
