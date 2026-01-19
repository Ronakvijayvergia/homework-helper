import { View, Text, TextInput, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { BookOpen, Mail, Lock, User, Eye, EyeOff } from 'lucide-react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useAuth } from '@/lib/auth-context';

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { login, signup } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await signup(email, password, name || undefined);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError(null);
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
          <View style={{ paddingTop: insets.top + 40, flex: 1 }} className="px-6">
            {/* Header */}
            <Animated.View
              entering={FadeInDown.delay(100).duration(600)}
              className="items-center mb-10"
            >
              <View className="w-20 h-20 bg-emerald-500 rounded-3xl items-center justify-center mb-4">
                <BookOpen size={40} color="#ffffff" strokeWidth={1.5} />
              </View>
              <Text className="text-3xl font-bold text-white">Homework Helper</Text>
              <Text className="text-base text-slate-400 mt-2">
                {isLogin ? 'Welcome back!' : 'Create your account'}
              </Text>
            </Animated.View>

            {/* Form */}
            <Animated.View
              entering={FadeInUp.delay(200).duration(600)}
              className="gap-4"
            >
              {!isLogin && (
                <View className="bg-[#1a2634] rounded-2xl border border-slate-700/50 flex-row items-center px-4">
                  <User size={20} color="#64748b" strokeWidth={2} />
                  <TextInput
                    className="flex-1 py-4 px-3 text-white text-base"
                    placeholder="Name (optional)"
                    placeholderTextColor="#64748b"
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                  />
                </View>
              )}

              <View className="bg-[#1a2634] rounded-2xl border border-slate-700/50 flex-row items-center px-4">
                <Mail size={20} color="#64748b" strokeWidth={2} />
                <TextInput
                  className="flex-1 py-4 px-3 text-white text-base"
                  placeholder="Email"
                  placeholderTextColor="#64748b"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <View className="bg-[#1a2634] rounded-2xl border border-slate-700/50 flex-row items-center px-4">
                <Lock size={20} color="#64748b" strokeWidth={2} />
                <TextInput
                  className="flex-1 py-4 px-3 text-white text-base"
                  placeholder="Password"
                  placeholderTextColor="#64748b"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <Pressable onPress={() => setShowPassword(!showPassword)} className="p-2">
                  {showPassword ? (
                    <EyeOff size={20} color="#64748b" strokeWidth={2} />
                  ) : (
                    <Eye size={20} color="#64748b" strokeWidth={2} />
                  )}
                </Pressable>
              </View>

              {error && (
                <Animated.View entering={FadeInDown.duration(300)}>
                  <Text className="text-red-400 text-sm text-center">{error}</Text>
                </Animated.View>
              )}

              <Pressable
                onPress={handleSubmit}
                disabled={isLoading}
                className="rounded-2xl overflow-hidden active:opacity-90 mt-2"
              >
                <LinearGradient
                  colors={isLoading ? ['#374151', '#374151'] : ['#10b981', '#059669']}
                  style={{ paddingVertical: 18, alignItems: 'center' }}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text className="text-white text-lg font-semibold">
                    {isLoading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
                  </Text>
                </LinearGradient>
              </Pressable>
            </Animated.View>

            {/* Toggle */}
            <Animated.View
              entering={FadeInUp.delay(400).duration(600)}
              className="flex-row justify-center mt-6"
            >
              <Text className="text-slate-400">
                {isLogin ? "Don't have an account? " : 'Already have an account? '}
              </Text>
              <Pressable onPress={toggleMode}>
                <Text className="text-emerald-400 font-semibold">
                  {isLogin ? 'Sign Up' : 'Sign In'}
                </Text>
              </Pressable>
            </Animated.View>
          </View>
        </KeyboardAvoidingView>

        <View style={{ height: insets.bottom + 20 }} />
      </LinearGradient>
    </View>
  );
}
