import { View, Text, Pressable, Image, FlatList, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Clock, CheckCircle2, XCircle, Loader2, Trash2 } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, HomeworkSolution } from '@/lib/api';

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: history, isLoading, error } = useQuery({
    queryKey: ['homework-history'],
    queryFn: () => api.getHomeworkHistory(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteHomework(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework-history'] });
    },
  });

  const handleBack = () => {
    router.back();
  };

  const handleViewHomework = (item: HomeworkSolution) => {
    if (item.status === 'completed' && item.solvedImageUrl) {
      router.push({
        pathname: '/result',
        params: {
          imageUri: item.originalImageUrl,
          solvedImageUri: item.solvedImageUrl,
          homeworkId: item.id,
          fromHistory: 'true',
        },
      });
    }
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getStatusIcon = (status: HomeworkSolution['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 size={16} color="#10b981" strokeWidth={2} />;
      case 'failed':
        return <XCircle size={16} color="#ef4444" strokeWidth={2} />;
      case 'processing':
        return <Loader2 size={16} color="#f59e0b" strokeWidth={2} />;
      default:
        return <Clock size={16} color="#64748b" strokeWidth={2} />;
    }
  };

  const getStatusText = (status: HomeworkSolution['status']) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'failed':
        return 'Failed';
      case 'processing':
        return 'Processing';
      default:
        return 'Pending';
    }
  };

  const renderItem = ({ item, index }: { item: HomeworkSolution; index: number }) => (
    <Animated.View entering={FadeInUp.delay(index * 50).duration(400)}>
      <Pressable
        onPress={() => handleViewHomework(item)}
        disabled={item.status !== 'completed'}
        className="bg-[#1a2634] rounded-2xl mb-3 border border-slate-700/30 overflow-hidden active:bg-[#243447]"
      >
        <View className="flex-row p-4">
          {/* Thumbnail */}
          <View className="w-16 h-20 rounded-xl overflow-hidden bg-slate-800 mr-4">
            {item.solvedImageUrl ? (
              <Image
                source={{ uri: item.solvedImageUrl }}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
              />
            ) : item.originalImageUrl ? (
              <Image
                source={{ uri: item.originalImageUrl }}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
              />
            ) : (
              <View className="flex-1 items-center justify-center">
                <Clock size={24} color="#64748b" strokeWidth={1.5} />
              </View>
            )}
          </View>

          {/* Info */}
          <View className="flex-1 justify-center">
            <View className="flex-row items-center mb-1">
              {getStatusIcon(item.status)}
              <Text className="text-sm text-slate-400 ml-1.5">{getStatusText(item.status)}</Text>
            </View>
            <Text className="text-white font-medium mb-1">Homework Solution</Text>
            <Text className="text-xs text-slate-500">{formatDate(item.createdAt)}</Text>
          </View>

          {/* Delete button */}
          <Pressable
            onPress={() => handleDelete(item.id)}
            disabled={deleteMutation.isPending}
            className="w-10 h-10 items-center justify-center rounded-xl bg-slate-700/50 active:bg-red-500/20"
          >
            <Trash2 size={18} color="#94a3b8" strokeWidth={2} />
          </Pressable>
        </View>
      </Pressable>
    </Animated.View>
  );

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
          className="flex-row items-center px-5 py-4"
        >
          <Pressable
            onPress={handleBack}
            className="w-11 h-11 bg-white/20 rounded-xl items-center justify-center active:bg-white/30 mr-4"
          >
            <ArrowLeft size={20} color="#ffffff" strokeWidth={2} />
          </Pressable>
          <View>
            <Text className="text-white text-xl font-semibold">History</Text>
            <Text className="text-white/70 text-sm">
              {history?.length ?? 0} solved homework{history?.length !== 1 ? 's' : ''}
            </Text>
          </View>
        </Animated.View>
      </LinearGradient>

      {/* Content */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#10b981" />
          <Text className="text-slate-400 mt-4">Loading history...</Text>
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center px-8">
          <XCircle size={48} color="#ef4444" strokeWidth={1.5} />
          <Text className="text-white text-lg font-semibold mt-4 mb-2">Failed to load</Text>
          <Text className="text-slate-400 text-center">
            {error instanceof Error ? error.message : 'Something went wrong'}
          </Text>
        </View>
      ) : history?.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <View className="w-24 h-24 bg-slate-800/80 rounded-full items-center justify-center mb-6">
            <Clock size={48} color="#64748b" strokeWidth={1.5} />
          </View>
          <Text className="text-white text-xl font-semibold mb-2">No history yet</Text>
          <Text className="text-slate-400 text-center">
            Your solved homework will appear here
          </Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{
            padding: 20,
            paddingBottom: insets.bottom + 20,
          }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}
