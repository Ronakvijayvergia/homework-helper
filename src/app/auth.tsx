import { View, Text, TextInput, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { BookOpen, User, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useAuth } from '@/lib/use-auth';

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signUp, signIn } = useAuth();

  const [isSignUp, setIsSignUp] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    setError(null);

    if (!username.trim()) {
      setError('Please enter a username');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    if (username.trim().length < 3) {
      setError('Username must be at least 3 characters');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    if (!password) {
      setError('Please enter a password');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    if (password.length < 4) {
      setError('Password must be at least 4 characters');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    if (isSignUp && password !== confirmPassword) {
      setError('Passwords do not match');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      let result;
      if (isSignUp) {
        result = await signUp(username.trim(), password);
      } else {
        result = await signIn(username.trim(), password);
      }

      if (result.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.replace('/');
      } else {
        setError(result.error ?? 'Something went wrong');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } catch {
      setError('Something went wrong. Please try again.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    setError(null);
    setConfirmPassword('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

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
          className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-20"
          style={{
            backgroundColor: '#10b981',
            transform: [{ translateX: 80 }, { translateY: -80 }],
          }}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <View
            style={{ paddingTop: insets.top + 40, paddingBottom: insets.bottom + 20 }}
            className="flex-1 px-6"
          >
            {/* Header */}
            <Animated.View
              entering={FadeInDown.delay(100).duration(600)}
              className="items-center mb-10"
            >
              <View className="w-20 h-20 bg-emerald-500 rounded-3xl items-center justify-center mb-5">
                <BookOpen size={40} color="#ffffff" strokeWidth={1.5} />
              </View>
              <Text className="text-3xl font-bold text-white text-center mb-2">
                Homework Helper
              </Text>
              <Text className="text-base text-slate-400 text-center">
                {isSignUp ? 'Create an account to get started' : 'Welcome back!'}
              </Text>
            </Animated.View>

            {/* Form */}
            <Animated.View
              entering={FadeInUp.delay(200).duration(600)}
              className="flex-1"
            >
              {/* Username input */}
              <View className="mb-4">
                <View className="flex-row items-center bg-slate-800/60 rounded-2xl px-4 border border-slate-700/50">
                  <User size={20} color="#64748b" strokeWidth={2} />
                  <TextInput
                    value={username}
                    onChangeText={setUsername}
                    placeholder="Username"
                    placeholderTextColor="#64748b"
                    autoCapitalize="none"
                    autoCorrect={false}
                    className="flex-1 py-4 px-3 text-white text-base"
                  />
                </View>
              </View>

              {/* Password input */}
              <View className="mb-4">
                <View className="flex-row items-center bg-slate-800/60 rounded-2xl px-4 border border-slate-700/50">
                  <Lock size={20} color="#64748b" strokeWidth={2} />
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Password"
                    placeholderTextColor="#64748b"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    className="flex-1 py-4 px-3 text-white text-base"
                  />
                  <Pressable onPress={() => setShowPassword(!showPassword)}>
                    {showPassword ? (
                      <EyeOff size={20} color="#64748b" strokeWidth={2} />
                    ) : (
                      <Eye size={20} color="#64748b" strokeWidth={2} />
                    )}
                  </Pressable>
                </View>
              </View>

              {/* Confirm password (sign up only) */}
              {isSignUp && (
                <Animated.View
                  entering={FadeInUp.duration(300)}
                  className="mb-4"
                >
                  <View className="flex-row items-center bg-slate-800/60 rounded-2xl px-4 border border-slate-700/50">
                    <Lock size={20} color="#64748b" strokeWidth={2} />
                    <TextInput
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      placeholder="Confirm Password"
                      placeholderTextColor="#64748b"
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      className="flex-1 py-4 px-3 text-white text-base"
                    />
                  </View>
                </Animated.View>
              )}

              {/* Error message */}
              {error && (
                <Animated.View
                  entering={FadeInUp.duration(200)}
                  className="mb-4"
                >
                  <Text className="text-red-400 text-sm text-center">{error}</Text>
                </Animated.View>
              )}

              {/* Free trial badge */}
              {isSignUp && (
                <View className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 mb-6">
                  <Text className="text-emerald-400 text-center font-medium">
                    Get 1 free homework solve when you sign up!
                  </Text>
                </View>
              )}

              {/* Spacer */}
              <View className="flex-1" />

              {/* Submit button */}
              <Pressable
                onPress={handleSubmit}
                disabled={isLoading}
                className="rounded-2xl overflow-hidden active:opacity-90 mb-4"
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
                  <Text className="text-white text-lg font-semibold mr-2">
                    {isLoading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
                  </Text>
                  {!isLoading && <ArrowRight size={20} color="#ffffff" strokeWidth={2} />}
                </LinearGradient>
              </Pressable>

              {/* Toggle sign up / sign in */}
              <Pressable onPress={toggleMode} className="py-3">
                <Text className="text-slate-400 text-center">
                  {isSignUp ? (
                    <>
                      Already have an account?{' '}
                      <Text className="text-emerald-400 font-medium">Sign In</Text>
                    </>
                  ) : (
                    <>
                      Don't have an account?{' '}
                      <Text className="text-emerald-400 font-medium">Sign Up</Text>
                    </>
                  )}
                </Text>
              </Pressable>
            </Animated.View>
          </View>
        </KeyboardAvoidingView>
      </LinearGradient>
    </View>
  );
}
