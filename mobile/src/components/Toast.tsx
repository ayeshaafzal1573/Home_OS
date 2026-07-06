import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { View, Text, Animated } from 'react-native';
import { useThemeStore } from '../store';
import { colors, borderRadius, typography, spacing } from '../theme';

interface ToastConfig {
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

interface ToastContextType {
  show: (config: ToastConfig) => void;
}

const ToastContext = createContext<ToastContextType>({ show: () => {} });

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastConfig | null>(null);
  const opacity = useState(new Animated.Value(0))[0];

  const show = useCallback((config: ToastConfig) => {
    setToast(config);
    Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(config.duration ?? 2500),
      Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => setToast(null));
  }, [opacity]);

  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];

  const typeColors: Record<string, string> = {
    success: theme.success,
    error: theme.error,
    warning: theme.warning,
    info: theme.primary,
  };

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      {toast && (
        <Animated.View style={{
          position: 'absolute',
          bottom: 100,
          left: spacing.xl,
          right: spacing.xl,
          backgroundColor: theme.card,
          borderRadius: borderRadius.md,
          padding: spacing.lg,
          opacity,
          zIndex: 9999,
          borderWidth: 1,
          borderColor: typeColors[toast.type ?? 'info'],
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.1,
          shadowRadius: 12,
          elevation: 8,
        }}>
          <Text style={[typography.bodyBold, { color: typeColors[toast.type ?? 'info'] }]}>{toast.message}</Text>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
}
