import { View, Text, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Camera, BookOpen, Calculator, FlaskConical, PenTool, Crown } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp, FadeIn } from 'react-native-reanimated';
import { useUsage } from '@/lib/use-usage';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isPremium, remainingFreeUses, isLoading } = useUsage();

  const handleScanHomework = () => {
    router.push('/camera');
  };

  const handleUpgrade = () => {
    router.push('/paywall');
  };

  return (
    <View className="flex-1 bg-[#0f1419]">
      <LinearGradient
        colors={['#0f1419', '#1a2634', '#0f1419']}
        style={{ flex: 1 }}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Subtle accent glow */}
        <View
          className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-20"
          style={{
            backgroundColor: '#10b981',
            transform: [{ translateX: 80 }, { translateY: -80 }],
            shadowColor: '#10b981',
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.5,
            shadowRadius: 100,
          }}
        />

        <View style={{ paddingTop: insets.top + 24, flex: 1 }} className="px-6">
          {/* Header */}
          <Animated.View
            entering={FadeInDown.delay(100).duration(600)}
            className="flex-row items-center justify-between mb-10"
          >
            <View className="flex-row items-center gap-4">
              <View className="w-14 h-14 bg-emerald-500 rounded-2xl items-center justify-center">
                <BookOpen size={26} color="#ffffff" strokeWidth={2} />
              </View>
              <View>
                <Text className="text-2xl font-bold text-white">Homework Helper</Text>
                <Text className="text-sm text-slate-400">AI-powered learning assistant</Text>
              </View>
            </View>

            {/* Premium badge or upgrade button */}
            {!isLoading && (
              isPremium ? (
                <View className="bg-amber-500/20 px-3 py-2 rounded-xl flex-row items-center border border-amber-500/30">
                  <Crown size={14} color="#fbbf24" strokeWidth={2} />
                  <Text className="text-amber-400 text-xs font-medium ml-1.5">Pro</Text>
                </View>
              ) : (
                <Pressable
                  onPress={handleUpgrade}
                  className="bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700/50 active:bg-slate-700"
                >
                  <Text className="text-slate-300 text-xs font-medium">{remainingFreeUses === 1 ? '1 free try' : `${remainingFreeUses} free left`}</Text>
                </Pressable>
              )
            )}
          </Animated.View>

          {/* Main Content */}
          <View className="flex-1 justify-center items-center">
            <Animated.View
              entering={FadeInUp.delay(200).duration(700)}
              className="items-center mb-14"
            >
              {/* Animated circles background */}
              <View className="relative w-44 h-44 items-center justify-center mb-8">
                <Animated.View
                  entering={FadeIn.delay(400).duration(1000)}
                  className="absolute w-44 h-44 rounded-full border border-emerald-500/20"
                />
                <Animated.View
                  entering={FadeIn.delay(500).duration(1000)}
                  className="absolute w-36 h-36 rounded-full border border-emerald-500/30"
                />
                <View className="w-28 h-28 bg-gradient-to-br rounded-full items-center justify-center">
                  <LinearGradient
                    colors={['#10b981', '#059669']}
                    style={{
                      width: 112,
                      height: 112,
                      borderRadius: 56,
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <PenTool size={44} color="#ffffff" strokeWidth={1.5} />
                  </LinearGradient>
                </View>
              </View>

              <Text className="text-2xl font-bold text-white text-center mb-3">
                Solve Any Problem
              </Text>
              <Text className="text-base text-slate-400 text-center px-4 leading-6">
                Snap a photo of homework and watch AI solve it with natural handwriting
              </Text>
            </Animated.View>

            {/* Features */}
            <Animated.View
              entering={FadeInUp.delay(400).duration(600)}
              className="w-full mb-8"
            >
              <View className="flex-row justify-between px-2">
                <FeatureItem
                  icon={<Calculator size={24} color="#10b981" strokeWidth={1.5} />}
                  label="Math"
                />
                <FeatureItem
                  icon={<FlaskConical size={24} color="#10b981" strokeWidth={1.5} />}
                  label="Science"
                />
                <FeatureItem
                  icon={<PenTool size={24} color="#10b981" strokeWidth={1.5} />}
                  label="Writing"
                />
              </View>
            </Animated.View>
          </View>

          {/* Scan Button */}
          <Animated.View
            entering={FadeInUp.delay(500).duration(600)}
            style={{ paddingBottom: insets.bottom + 24 }}
          >
            <Pressable
              onPress={handleScanHomework}
              className="rounded-2xl py-5 flex-row items-center justify-center active:scale-[0.98]"
              style={{
                overflow: 'hidden',
              }}
            >
              <LinearGradient
                colors={['#10b981', '#059669']}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  borderRadius: 16,
                }}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              />
              <Camera size={24} color="#ffffff" strokeWidth={2} />
              <Text className="text-white text-lg font-semibold ml-3">Scan Homework</Text>
            </Pressable>

            {/* Subtle hint */}
            <Text className="text-slate-500 text-xs text-center mt-4">
              Point your camera at any school worksheet
            </Text>
          </Animated.View>
        </View>
      </LinearGradient>
    </View>
  );
}

function FeatureItem({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <View className="items-center flex-1">
      <View className="w-16 h-16 bg-slate-800/80 rounded-2xl items-center justify-center mb-2 border border-slate-700/50">
        {icon}
      </View>
      <Text className="text-xs text-slate-400 font-medium">{label}</Text>
    </View>
  );
}
