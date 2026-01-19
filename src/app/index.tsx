import { View, Text, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Camera, BookOpen, Sparkles } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const handleScanHomework = () => {
    router.push('/camera');
  };

  return (
    <View className="flex-1 bg-slate-50">
      <LinearGradient
        colors={['#f8fafc', '#e2e8f0', '#f8fafc']}
        style={{ flex: 1 }}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={{ paddingTop: insets.top + 20, flex: 1 }} className="px-6">
          {/* Header */}
          <Animated.View
            entering={FadeInDown.delay(100).duration(600)}
            className="flex-row items-center gap-3 mb-8"
          >
            <View className="w-12 h-12 bg-indigo-600 rounded-2xl items-center justify-center">
              <BookOpen size={24} color="#ffffff" strokeWidth={2} />
            </View>
            <View>
              <Text className="text-2xl font-bold text-slate-900">Homework Helper</Text>
              <Text className="text-sm text-slate-500">Powered by AI</Text>
            </View>
          </Animated.View>

          {/* Main Content */}
          <View className="flex-1 justify-center items-center">
            <Animated.View
              entering={FadeInUp.delay(200).duration(700)}
              className="items-center mb-12"
            >
              <View className="w-32 h-32 bg-white rounded-full items-center justify-center mb-6 shadow-lg">
                <View className="w-24 h-24 bg-indigo-50 rounded-full items-center justify-center">
                  <Sparkles size={48} color="#4f46e5" strokeWidth={1.5} />
                </View>
              </View>
              <Text className="text-xl font-semibold text-slate-800 text-center mb-2">
                Solve Any Problem
              </Text>
              <Text className="text-base text-slate-500 text-center px-8 leading-6">
                Take a photo of your child's homework and get step-by-step solutions with handwritten explanations
              </Text>
            </Animated.View>

            {/* Features */}
            <Animated.View
              entering={FadeInUp.delay(400).duration(600)}
              className="w-full px-4 mb-8"
            >
              <View className="flex-row justify-between">
                <FeatureItem icon="Math" label="Math Problems" />
                <FeatureItem icon="Science" label="Science" />
                <FeatureItem icon="Writing" label="Writing" />
              </View>
            </Animated.View>
          </View>

          {/* Scan Button */}
          <Animated.View
            entering={FadeInUp.delay(500).duration(600)}
            style={{ paddingBottom: insets.bottom + 20 }}
          >
            <Pressable
              onPress={handleScanHomework}
              className="bg-indigo-600 rounded-2xl py-5 flex-row items-center justify-center active:bg-indigo-700 active:scale-[0.98]"
              style={{ shadowColor: '#4f46e5', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 8 }}
            >
              <Camera size={24} color="#ffffff" strokeWidth={2} />
              <Text className="text-white text-lg font-semibold ml-3">Scan Homework</Text>
            </Pressable>
          </Animated.View>
        </View>
      </LinearGradient>
    </View>
  );
}

function FeatureItem({ icon, label }: { icon: string; label: string }) {
  const getIcon = () => {
    switch (icon) {
      case 'Math':
        return <Text className="text-2xl">+</Text>;
      case 'Science':
        return <Text className="text-2xl">~</Text>;
      case 'Writing':
        return <Text className="text-2xl">A</Text>;
      default:
        return null;
    }
  };

  return (
    <View className="items-center">
      <View className="w-16 h-16 bg-white rounded-2xl items-center justify-center mb-2 shadow-sm">
        <Text className="text-indigo-600 text-2xl font-medium">{getIcon()}</Text>
      </View>
      <Text className="text-xs text-slate-600 font-medium">{label}</Text>
    </View>
  );
}
