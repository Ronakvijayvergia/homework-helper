import { View, Text, Pressable, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { X, Crown, Check, Sparkles, Zap } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { useState, useEffect } from 'react';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { getOfferings, purchasePackage } from '@/lib/revenuecatClient';
import type { PurchasesPackage } from 'react-native-purchases';

export default function PaywallScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<PurchasesPackage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPurchasing, setIsPurchasing] = useState(false);

  // Animated glow effect
  const glowOpacity = useSharedValue(0.3);

  useEffect(() => {
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.6, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.3, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, [glowOpacity]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  useEffect(() => {
    loadOfferings();
  }, []);

  const loadOfferings = async () => {
    try {
      const result = await getOfferings();
      if (result.ok && result.data?.current?.availablePackages) {
        const availablePackages = result.data.current.availablePackages;
        setPackages(availablePackages);
        // Select annual by default if available
        const annual = availablePackages.find(
          (p: PurchasesPackage) => p.identifier === '$rc_annual'
        );
        setSelectedPackage(annual ?? availablePackages[0] ?? null);
      }
    } catch (error) {
      console.error('Error loading offerings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!selectedPackage || isPurchasing) return;

    try {
      setIsPurchasing(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      const result = await purchasePackage(selectedPackage);
      if (result.ok) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.back();
      } else {
        console.error('Purchase failed:', result.error);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } catch (error) {
      console.error('Purchase error:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsPurchasing(false);
    }
  };

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const formatPrice = (pkg: PurchasesPackage) => {
    return pkg.product?.priceString ?? '';
  };

  const isAnnual = (pkg: PurchasesPackage) => pkg.identifier === '$rc_annual';
  const isMonthly = (pkg: PurchasesPackage) => pkg.identifier === '$rc_monthly';

  const getMonthlyEquivalent = (pkg: PurchasesPackage) => {
    if (isAnnual(pkg) && pkg.product?.price) {
      const monthly = pkg.product.price / 12;
      return `$${monthly.toFixed(2)}/mo`;
    }
    return null;
  };

  const features = [
    'Unlimited homework solutions',
    'Step-by-step explanations',
    'Natural handwritten answers',
    'Save & share solutions',
  ];

  return (
    <View className="flex-1 bg-[#0a0f14]">
      {/* Animated background glow */}
      <Animated.View
        style={[
          {
            position: 'absolute',
            top: -100,
            left: '50%',
            marginLeft: -200,
            width: 400,
            height: 400,
            borderRadius: 200,
            backgroundColor: '#10b981',
          },
          glowStyle,
        ]}
      />

      {/* Close button */}
      <Animated.View
        entering={FadeIn.delay(100).duration(400)}
        style={{ paddingTop: insets.top + 8 }}
        className="absolute top-0 right-0 z-10 px-4"
      >
        <Pressable
          onPress={handleClose}
          className="w-10 h-10 bg-white/10 rounded-full items-center justify-center"
        >
          <X size={20} color="#94a3b8" strokeWidth={2} />
        </Pressable>
      </Animated.View>

      <View style={{ paddingTop: insets.top + 60 }} className="flex-1 px-6">
        {/* Header */}
        <Animated.View
          entering={FadeInDown.delay(200).duration(600)}
          className="items-center mb-8"
        >
          <View className="w-20 h-20 mb-5">
            <LinearGradient
              colors={['#fbbf24', '#f59e0b', '#d97706']}
              style={{
                width: 80,
                height: 80,
                borderRadius: 24,
                alignItems: 'center',
                justifyContent: 'center',
              }}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Crown size={40} color="#ffffff" strokeWidth={1.5} />
            </LinearGradient>
          </View>

          <Text className="text-3xl font-bold text-white text-center mb-2">
            Unlock Unlimited
          </Text>
          <Text className="text-base text-slate-400 text-center">
            You've used all 5 free solves. Upgrade to continue helping your
            child succeed.
          </Text>
        </Animated.View>

        {/* Features */}
        <Animated.View
          entering={FadeInUp.delay(300).duration(500)}
          className="mb-8"
        >
          <BlurView
            intensity={20}
            tint="dark"
            style={{
              borderRadius: 20,
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.1)',
            }}
          >
            <View className="p-5">
              {features.map((feature, index) => (
                <View
                  key={feature}
                  className={`flex-row items-center ${index < features.length - 1 ? 'mb-4' : ''}`}
                >
                  <View className="w-6 h-6 bg-emerald-500/20 rounded-full items-center justify-center mr-3">
                    <Check size={14} color="#10b981" strokeWidth={3} />
                  </View>
                  <Text className="text-white text-base">{feature}</Text>
                </View>
              ))}
            </View>
          </BlurView>
        </Animated.View>

        {/* Package selection */}
        {isLoading ? (
          <View className="items-center py-10">
            <ActivityIndicator color="#10b981" size="large" />
          </View>
        ) : (
          <Animated.View
            entering={FadeInUp.delay(400).duration(500)}
            className="gap-3"
          >
            {packages.map((pkg) => {
              const selected = selectedPackage?.identifier === pkg.identifier;
              const annual = isAnnual(pkg);

              return (
                <Pressable
                  key={pkg.identifier}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedPackage(pkg);
                  }}
                  className={`rounded-2xl overflow-hidden ${
                    selected
                      ? 'border-2 border-emerald-500'
                      : 'border border-slate-700/50'
                  }`}
                >
                  <BlurView
                    intensity={15}
                    tint="dark"
                    style={{ overflow: 'hidden' }}
                  >
                    <View className="p-4 flex-row items-center">
                      {/* Selection indicator */}
                      <View
                        className={`w-6 h-6 rounded-full border-2 mr-4 items-center justify-center ${
                          selected
                            ? 'border-emerald-500 bg-emerald-500'
                            : 'border-slate-600'
                        }`}
                      >
                        {selected && (
                          <Check size={14} color="#ffffff" strokeWidth={3} />
                        )}
                      </View>

                      {/* Package info */}
                      <View className="flex-1">
                        <View className="flex-row items-center">
                          <Text className="text-white font-semibold text-lg">
                            {annual ? 'Annual' : 'Monthly'}
                          </Text>
                          {annual && (
                            <View className="ml-2 bg-amber-500/20 px-2 py-0.5 rounded-full flex-row items-center">
                              <Sparkles
                                size={10}
                                color="#fbbf24"
                                strokeWidth={2}
                              />
                              <Text className="text-amber-400 text-xs font-medium ml-1">
                                Best Value
                              </Text>
                            </View>
                          )}
                        </View>
                        {annual && (
                          <Text className="text-slate-400 text-sm">
                            {getMonthlyEquivalent(pkg)} billed annually
                          </Text>
                        )}
                        {isMonthly(pkg) && (
                          <Text className="text-slate-400 text-sm">
                            Billed monthly
                          </Text>
                        )}
                      </View>

                      {/* Price */}
                      <View className="items-end">
                        <Text className="text-white font-bold text-lg">
                          {formatPrice(pkg)}
                        </Text>
                        <Text className="text-slate-500 text-xs">
                          {annual ? '/year' : '/month'}
                        </Text>
                      </View>
                    </View>
                  </BlurView>
                </Pressable>
              );
            })}
          </Animated.View>
        )}

        {/* Spacer */}
        <View className="flex-1" />

        {/* Purchase button */}
        <Animated.View
          entering={FadeInUp.delay(500).duration(500)}
          style={{ paddingBottom: insets.bottom + 16 }}
        >
          <Pressable
            onPress={handlePurchase}
            disabled={isPurchasing || !selectedPackage}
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
              {isPurchasing ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <>
                  <Zap size={20} color="#ffffff" strokeWidth={2} />
                  <Text className="text-white text-lg font-semibold ml-2">
                    Continue with{' '}
                    {selectedPackage
                      ? isAnnual(selectedPackage)
                        ? 'Annual'
                        : 'Monthly'
                      : ''}
                  </Text>
                </>
              )}
            </LinearGradient>
          </Pressable>

          <Text className="text-slate-500 text-xs text-center mt-4">
            Cancel anytime. Subscriptions auto-renew until canceled.
          </Text>
        </Animated.View>
      </View>
    </View>
  );
}
