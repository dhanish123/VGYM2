import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Icon } from './Icon';

type ToastType = 'success' | 'error' | 'info';

interface ToastState {
  id: number;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toast, setToast] = useState<ToastState | null>(null);
  const progressAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hide = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    Animated.timing(opacityAnim, {
      toValue: 0,
      duration: 180,
      useNativeDriver: true,
    }).start(() => setToast(null));
  }, [opacityAnim]);

  const show = useCallback(
    (type: ToastType, message: string) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      const id = Date.now();
      setToast({ id, type, message });

      opacityAnim.setValue(0);
      progressAnim.setValue(1);

      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(progressAnim, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: false,
        }),
      ]).start();

      timerRef.current = setTimeout(() => {
        hide();
      }, 3000);
    },
    [hide, opacityAnim, progressAnim]
  );

  const value: ToastContextValue = {
    success: (msg) => show('success', msg),
    error: (msg) => show('error', msg),
    info: (msg) => show('info', msg),
  };

  const accentColor =
    toast?.type === 'success'
      ? '#10b981'
      : toast?.type === 'error'
      ? '#e63946'
      : '#3b82f6';

  const iconName =
    toast?.type === 'success'
      ? 'checkmark-circle-outline'
      : toast?.type === 'error'
      ? 'close-circle-outline'
      : 'information-circle-outline';

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast && (
        <Animated.View
          pointerEvents="box-none"
          style={[styles.wrapper, { opacity: opacityAnim }]}
        >
          <View style={styles.card}>
            {/* Top-right corner accent */}
            <View style={styles.cornerAccent} />

            <View style={styles.row}>
              <View style={[styles.iconOuter, { backgroundColor: `${accentColor}15` }]}>
                <View style={[styles.iconInner, { backgroundColor: `${accentColor}24` }]}>
                  <Icon name={iconName} size={20} color={accentColor} />
                </View>
              </View>

              <Text style={styles.message} numberOfLines={3}>
                {toast.message}
              </Text>

              <Pressable onPress={hide} style={styles.closeBtn} hitSlop={8}>
                <Icon name="close" size={16} color="#64748b" />
              </Pressable>
            </View>

            <View style={styles.progressTrack}>
              <Animated.View
                style={[
                  styles.progressBar,
                  { backgroundColor: accentColor, width: progressWidth },
                ]}
              />
            </View>
          </View>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

const TOP_OFFSET = Platform.OS === 'android' ? (StatusBar.currentHeight || 28) + 14 : 54;

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: TOP_OFFSET,
    left: 16,
    right: 16,
    zIndex: 99999,
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 16,
    elevation: 12,
  },
  cornerAccent: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 0,
    height: 0,
    borderStyle: 'solid',
    borderTopWidth: 20,
    borderLeftWidth: 20,
    borderTopColor: '#e63946',
    borderLeftColor: 'transparent',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
  },
  iconOuter: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconInner: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    flex: 1,
    color: '#1e293b',
    fontSize: 14,
    fontWeight: '600',
  },
  closeBtn: {
    padding: 4,
    marginRight: 4,
  },
  progressTrack: {
    height: 3,
    backgroundColor: 'rgba(15, 23, 42, 0.06)',
    width: '100%',
  },
  progressBar: {
    height: '100%',
  },
});
