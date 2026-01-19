import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { hasEntitlement } from './revenuecatClient';

const USAGE_KEY = 'homework_usage_count';
const FREE_USES = 5;

interface UsageState {
  usageCount: number;
  isLoading: boolean;
  isPremium: boolean;
  canUseApp: boolean;
  remainingFreeUses: number;
}

export function useUsage() {
  const [state, setState] = useState<UsageState>({
    usageCount: 0,
    isLoading: true,
    isPremium: false,
    canUseApp: true,
    remainingFreeUses: FREE_USES,
  });

  const checkUsage = useCallback(async () => {
    try {
      // Check if user has premium entitlement
      const premiumResult = await hasEntitlement('premium');
      const isPremium = premiumResult.ok && premiumResult.data;

      // Get current usage count
      const storedCount = await AsyncStorage.getItem(USAGE_KEY);
      const usageCount = storedCount ? parseInt(storedCount, 10) : 0;

      const remainingFreeUses = Math.max(0, FREE_USES - usageCount);
      const canUseApp = isPremium || usageCount < FREE_USES;

      setState({
        usageCount,
        isLoading: false,
        isPremium,
        canUseApp,
        remainingFreeUses,
      });
    } catch (error) {
      console.error('Error checking usage:', error);
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, []);

  const incrementUsage = useCallback(async () => {
    try {
      const storedCount = await AsyncStorage.getItem(USAGE_KEY);
      const currentCount = storedCount ? parseInt(storedCount, 10) : 0;
      const newCount = currentCount + 1;

      await AsyncStorage.setItem(USAGE_KEY, newCount.toString());

      setState((prev) => ({
        ...prev,
        usageCount: newCount,
        remainingFreeUses: Math.max(0, FREE_USES - newCount),
        canUseApp: prev.isPremium || newCount < FREE_USES,
      }));

      return newCount;
    } catch (error) {
      console.error('Error incrementing usage:', error);
      return state.usageCount;
    }
  }, [state.usageCount]);

  const refreshPremiumStatus = useCallback(async () => {
    try {
      const premiumResult = await hasEntitlement('premium');
      const isPremium = premiumResult.ok && premiumResult.data;

      setState((prev) => ({
        ...prev,
        isPremium,
        canUseApp: isPremium || prev.usageCount < FREE_USES,
      }));
    } catch (error) {
      console.error('Error refreshing premium status:', error);
    }
  }, []);

  useEffect(() => {
    checkUsage();
  }, [checkUsage]);

  return {
    ...state,
    incrementUsage,
    refreshPremiumStatus,
    FREE_USES,
  };
}
