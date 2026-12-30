import React, { useCallback, useEffect, useState } from 'react';
import {
  BackHandler,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { GymServiceDTO, UserDTO } from '@vgym/shared';
import { CartProvider, useCart } from './src/store/CartContext';
import { ToastProvider, useToast } from './src/components/ToastProvider';
import { LoginScreen } from './src/screens/LoginScreen';
import { HomeScreen, HomeSection } from './src/screens/HomeScreen';
import { ServicesScreen } from './src/screens/ServicesScreen';
import { ServiceDetailScreen } from './src/screens/ServiceDetailScreen';
import { CoachesScreen } from './src/screens/CoachesScreen';
import { BookingsScreen } from './src/screens/BookingsScreen';
import { CartCheckoutScreen } from './src/screens/CartCheckoutScreen';
import { QuizScreen } from './src/screens/QuizScreen';
import { FileUploadScreen } from './src/screens/FileUploadScreen';
import { AccountScreen } from './src/screens/AccountScreen';
import { AiChatModal } from './src/components/AiChatModal';
import { Icon, IconName } from './src/components/Icon';
import { mobileApi } from './src/api/client';
import { COLORS } from './src/theme';

type TabKey = 'home' | 'services' | 'bookings' | 'cart' | 'account' | 'admin';
type ActiveView = TabKey | 'coaches' | 'quiz' | 'file-upload';

const MainShell: React.FC<{
  user: UserDTO;
  onUserUpdated: (user: UserDTO) => void;
  onLogout: () => void;
}> = ({ user, onUserUpdated, onLogout }) => {
  const { totalCount } = useCart();
  const toast = useToast();
  
  // Auto-navigate to admin dashboard for admin users
  const [view, setView] = useState<ActiveView>(user.role === 'ADMIN' ? 'admin' : 'home');
  const [history, setHistory] = useState<ActiveView[]>([]);
  const [selectedService, setSelectedService] = useState<GymServiceDTO | null>(null);
  const [showAi, setShowAi] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollToSection, setScrollToSection] = useState<HomeSection | null>(null);

  const navigateTo = useCallback(
    (nextView: ActiveView) => {
      setMenuOpen(false);
      setSelectedService(null);
      setHistory((prev) => (view !== nextView ? [...prev, view] : prev));
      setView(nextView);
    },
    [view]
  );

  const goBack = useCallback((): boolean => {
    if (menuOpen) {
      setMenuOpen(false);
      return true;
    }
    if (showAi) {
      setShowAi(false);
      return true;
    }
    if (selectedService) {
      setSelectedService(null);
      return true;
    }
    if (history.length > 0) {
      const prevView = history[history.length - 1];
      setHistory((h) => h.slice(0, -1));
      setView(prevView);
      return true;
    }
    if (view !== 'home') {
      setView('home');
      return true;
    }
    return false;
  }, [menuOpen, showAi, selectedService, history, view]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', goBack);
    return () => sub.remove();
  }, [goBack]);

  const goHomeSection = (section: HomeSection) => {
    setMenuOpen(false);
    setSelectedService(null);
    if (view !== 'home') {
      setHistory((prev) => [...prev, view]);
      setView('home');
    }
    setScrollToSection(section);
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    await mobileApi.logout();
    toast.success('Logged out successfully!');
    onLogout();
  };

  const renderScreen = () => {
    if (selectedService) {
      return (
        <ServiceDetailScreen
          service={selectedService}
          onBack={() => setSelectedService(null)}
          onBookNow={() => navigateTo('bookings')}
        />
      );
    }

    switch (view) {
      case 'admin':
        return (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 }}>
            <Icon name="shield" size={48} color={COLORS.accent} />
            <Text style={{ color: COLORS.white, fontSize: 20, fontWeight: '700', marginTop: 16 }}>
              Admin Dashboard
            </Text>
            <Text style={{ color: COLORS.muted, fontSize: 14, marginTop: 8, textAlign: 'center' }}>
              Admin management features coming soon
            </Text>
          </View>
        );
      case 'home':
        return (
          <HomeScreen
            user={user}
            scrollToSection={scrollToSection}
            onScrolled={() => setScrollToSection(null)}
            onNavigateTab={navigateTo}
            onOpenQuiz={() => navigateTo('quiz')}
            onOpenAi={() => {
              setMenuOpen(false);
              setShowAi(true);
            }}
            onOpenFileUpload={() => navigateTo('file-upload')}
          />
        );
      case 'services':
        return (
          <ServicesScreen
            onSelectService={setSelectedService}
            onBack={() => goBack()}
          />
        );
      case 'coaches':
        return (
          <CoachesScreen
            onBack={() => goBack()}
            onBookTrainer={() => navigateTo('bookings')}
          />
        );
      case 'bookings':
        return <BookingsScreen onBack={() => goBack()} />;
      case 'cart':
        return <CartCheckoutScreen user={user} onBack={() => goBack()} />;
      case 'quiz':
        return (
          <QuizScreen
            onBack={() => goBack()}
            onSelectService={(svc) => setSelectedService(svc)}
          />
        );
      case 'file-upload':
        return <FileUploadScreen onBack={() => goBack()} />;
      case 'account':
        return (
          <AccountScreen
            user={user}
            onUserUpdated={onUserUpdated}
            onLogout={onLogout}
            onBack={() => goBack()}
          />
        );
    }
  };

  const drawerItems: Array<{ label: string; icon: IconName; action: () => void }> = user.role === 'ADMIN'
    ? [
        { label: 'ADMIN', icon: 'shield', action: () => navigateTo('admin') },
        { label: 'ACCOUNT', icon: 'person', action: () => navigateTo('account') },
      ]
    : [
        { label: 'HOME', icon: 'home', action: () => goHomeSection('home') },
        { label: 'ABOUT', icon: 'information-circle', action: () => goHomeSection('about') },
        { label: 'FEATURES', icon: 'barbell', action: () => goHomeSection('features') },
        { label: 'OFFER', icon: 'pricetag', action: () => goHomeSection('offer') },
        { label: 'SERVICES', icon: 'fitness', action: () => navigateTo('services') },
        { label: 'COACHES', icon: 'people', action: () => navigateTo('coaches') },
        { label: 'BOOKING', icon: 'calendar', action: () => navigateTo('bookings') },
        { label: 'FILE UPLOAD', icon: 'cloud-upload', action: () => navigateTo('file-upload') },
        { label: 'FITNESS QUIZ', icon: 'trophy', action: () => navigateTo('quiz') },
        { label: 'CONTACT', icon: 'mail', action: () => goHomeSection('contact') },
        { label: `CART (${totalCount})`, icon: 'cart', action: () => navigateTo('cart') },
        { label: 'ACCOUNT', icon: 'person', action: () => navigateTo('account') },
      ];

  return (
    <View style={styles.shell}>
      <View style={styles.topBar}>
        <Pressable onPress={() => goHomeSection('home')} style={styles.brandRow}>
          <Text style={styles.brandText}>Gym</Text>
          <Text style={styles.brandDot}>.</Text>
        </Pressable>

        <View style={styles.topActions}>
          <Pressable onPress={() => navigateTo('cart')} style={styles.iconBtn}>
            <View style={styles.cartWrapper}>
              <Icon name="cart" size={20} color={COLORS.white} />
              <Text style={styles.cartText}>CART</Text>
            </View>
            {totalCount > 0 && (
              <View style={styles.topBadge}>
                <Text style={styles.badgeText}>{totalCount}</Text>
              </View>
            )}
          </Pressable>

          <Pressable onPress={() => setShowAi(true)} style={styles.aiPill}>
            <Icon name="chatbubbles" size={14} color={COLORS.white} />
            <Text style={styles.aiPillText}>AI</Text>
          </Pressable>

          <Pressable onPress={() => setMenuOpen(true)} style={styles.menuBtn}>
            <Icon name="menu" size={24} color={COLORS.white} />
          </Pressable>
        </View>
      </View>

      <View style={styles.body}>{renderScreen()}</View>

      <Modal
        visible={menuOpen}
        animationType="fade"
        transparent
        onRequestClose={() => setMenuOpen(false)}
      >
        <View style={styles.drawerOverlay}>
          <Pressable style={styles.drawerBackdrop} onPress={() => setMenuOpen(false)} />
          <View style={styles.drawerPanel}>
            <View style={styles.drawerHeader}>
              <View style={styles.brandRow}>
                <Text style={styles.brandText}>Gym</Text>
                <Text style={styles.brandDot}>.</Text>
              </View>
              <Pressable onPress={() => setMenuOpen(false)}>
                <Icon name="close" size={24} color={COLORS.white} />
              </Pressable>
            </View>

            <Text style={styles.drawerUser}>
              {user.firstName} {user.lastName}
              <Text style={styles.drawerRole}> ({user.role})</Text>
            </Text>

            <ScrollView style={{ flex: 1 }}>
              {drawerItems.map((item) => (
                <Pressable key={item.label} style={styles.drawerItem} onPress={item.action}>
                  <Icon name={item.icon} size={18} color={COLORS.accent} />
                  <Text style={styles.drawerLabel}>{item.label}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <Pressable style={styles.drawerLogout} onPress={handleLogout}>
              <Icon name="log-out" size={18} color={COLORS.white} />
              <Text style={styles.drawerLogoutText}>LOGOUT</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <AiChatModal visible={showAi} onClose={() => setShowAi(false)} />
    </View>
  );
};

export default function App() {
  const [user, setUser] = useState<UserDTO | null>(null);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <ToastProvider>
        <CartProvider>
          {!user ? (
            <LoginScreen onLoginSuccess={setUser} />
          ) : (
            <MainShell
              user={user}
              onUserUpdated={setUser}
              onLogout={() => setUser(null)}
            />
          )}
        </CartProvider>
      </ToastProvider>
    </SafeAreaView>
  );
}

const ANDROID_TOP = Platform.OS === 'android' ? (StatusBar.currentHeight || 28) + 6 : 8;

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#000' },
  shell: { flex: 1, backgroundColor: COLORS.bg },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: ANDROID_TOP,
    paddingBottom: 12,
    backgroundColor: '#000',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  brandRow: { flexDirection: 'row', alignItems: 'baseline' },
  brandText: { color: COLORS.white, fontSize: 22, fontWeight: '800' },
  brandDot: { color: COLORS.accent, fontSize: 24, fontWeight: '800' },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBtn: { padding: 4, position: 'relative' },
  cartWrapper: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cartText: { color: COLORS.white, fontSize: 12, fontWeight: '700' },
  topBadge: {
    position: 'absolute',
    top: -4,
    right: -6,
    backgroundColor: COLORS.accent,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  aiPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  aiPillText: { color: COLORS.white, fontWeight: '700', fontSize: 12 },
  menuBtn: { padding: 4 },
  body: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#000',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'android' ? 16 : 10,
  },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  tabLabel: { color: COLORS.muted, fontSize: 11, fontWeight: '600' },
  tabLabelActive: { color: COLORS.accent },
  badge: {
    position: 'absolute',
    top: -4,
    right: -10,
    backgroundColor: COLORS.accent,
    borderRadius: 9,
    minWidth: 17,
    height: 17,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: { color: COLORS.white, fontSize: 10, fontWeight: '800' },
  drawerOverlay: { flex: 1, flexDirection: 'row', justifyContent: 'flex-end' },
  drawerBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)' },
  drawerPanel: {
    width: '78%',
    maxWidth: 320,
    backgroundColor: '#0d0f14',
    paddingTop: ANDROID_TOP,
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderLeftWidth: 1,
    borderLeftColor: COLORS.border,
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  drawerUser: { color: COLORS.muted, fontSize: 12, marginBottom: 18 },
  drawerRole: { color: COLORS.accent, fontWeight: '700' },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  drawerLabel: { color: COLORS.white, fontSize: 14, fontWeight: '700', letterSpacing: 0.6 },
  drawerLogout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.accent,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 14,
  },
  drawerLogoutText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
});
