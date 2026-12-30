import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  ImageBackground,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { UserDTO } from '@vgym/shared';
import { Icon, IconName } from '../components/Icon';
import { useToast } from '../components/ToastProvider';
import { COLORS } from '../theme';

const bgHero = require('../../assets/bg2.jpg');
const imgAbout = require('../../assets/gabout2.jpg');
const bgEquipments = require('../../assets/bg_equipments.jpg');
const bgBooking = require('../../assets/bg_advanced_booking.jpg');
const bgContact = require('../../assets/bg_contact.jpg');

export type HomeSection = 'home' | 'about' | 'features' | 'offer' | 'booking' | 'contact';

interface Props {
  user: UserDTO;
  scrollToSection?: HomeSection | null;
  onScrolled?: () => void;
  onNavigateTab: (tab: 'home' | 'services' | 'bookings' | 'cart' | 'account') => void;
  onOpenQuiz: () => void;
  onOpenAi: () => void;
  onOpenFileUpload: () => void;
}

export const HomeScreen: React.FC<Props> = ({
  user,
  scrollToSection,
  onScrolled,
  onNavigateTab,
  onOpenQuiz,
  onOpenAi,
  onOpenFileUpload,
}) => {
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const sectionY = useRef<Record<string, number>>({});
  const toast = useToast();

  const [contactName, setContactName] = useState(`${user.firstName} ${user.lastName}`.trim());
  const [contactPhone, setContactPhone] = useState(user.phone || '');
  const [contactEmail, setContactEmail] = useState(user.email);
  const [contactMsg, setContactMsg] = useState('');
  const [subEmail, setSubEmail] = useState('');
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showBookingInfoModal, setShowBookingInfoModal] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(14 * 86400 + 23 * 3600 + 59 * 60);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const days = Math.floor(secondsLeft / 86400);
  const hours = Math.floor((secondsLeft % 86400) / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;
  const pad = (n: number) => String(n).padStart(2, '0');

  useEffect(() => {
    if (!scrollToSection) return;
    if (scrollToSection === 'home') {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      onScrolled?.();
      return;
    }
    const y = sectionY.current[scrollToSection];
    if (typeof y === 'number') {
      scrollRef.current?.scrollTo({ y, animated: true });
      onScrolled?.();
    }
  }, [scrollToSection, onScrolled]);

  const recordSection = (key: HomeSection) => (e: { nativeEvent: { layout: { y: number } } }) => {
    sectionY.current[key] = e.nativeEvent.layout.y;
  };

  const equipments: Array<{ title: string; desc: string; icon: IconName }> = [
    { title: 'Weight Lifting', desc: 'Build strength and power with expert guided lifting techniques.', icon: 'barbell' },
    { title: 'Cycling', desc: 'Boost endurance with high energy indoor and outdoor cycling.', icon: 'bicycle' },
    { title: 'Muscles', desc: 'Targeted workouts designed to shape and tone major muscle groups.', icon: 'body' },
    { title: 'Cardio', desc: 'Increase stamina and burn calories with dynamic cardio sessions.', icon: 'heart' },
    { title: 'Functional Training', desc: 'Improve daily movement and mobility with functional routines.', icon: 'fitness' },
    { title: 'HIIT', desc: 'Short, intense bursts for maximum results in minimal time.', icon: 'flame' },
  ];

  const packages = [
    {
      badge: 'MOST POPULAR',
      name: 'Premium Membership',
      oldPrice: '$99',
      price: '$69',
      accent: COLORS.accent,
      features: ['Unlimited Access 24/7', 'All group classes included', 'Personal Training Sessions', 'Nutrition Consultation', 'Locker & Towel Service'],
    },
    {
      badge: 'STARTER',
      name: 'Starter Package',
      oldPrice: '$79',
      price: '$49',
      accent: COLORS.accent,
      features: ['Gym Access (6 AM - 10 PM)', 'Basic group classes', 'Fitness Assessment', 'Equipment Orientation', 'Mobile App Access'],
    },
    {
      badge: 'BEST VALUE',
      name: 'Family Package',
      oldPrice: '$199',
      price: '$129',
      accent: COLORS.success,
      features: ['Up to 4 Family Members', 'All Premium features', 'Kids Fitness Classes', 'Family Training Sessions', 'Childcare Services'],
    },
  ];

  return (
    <ScrollView ref={scrollRef} style={styles.container} contentContainerStyle={styles.content}>
      {/* 1. HERO BANNER */}
      <ImageBackground source={bgHero} style={styles.heroBg} resizeMode="cover">
        <View style={styles.darkOverlay} />
        <View style={styles.heroInner}>
          <Text style={styles.heroTag}>STEP UP YOUR</Text>
          <Text style={styles.heroTitle}>
            <Text style={styles.heroAccent}>FITNESS </Text>WITH US
          </Text>
          <Text style={styles.heroSub}>
            Welcome back, {user.firstName}. Build your body and fitness with professional touch.
          </Text>
          <Pressable
            style={styles.discoverBtn}
            onPress={() => scrollRef.current?.scrollTo({ y: sectionY.current.about || 0, animated: true })}
          >
            <Text style={styles.discoverText}>Discover More</Text>
            <Icon name="arrow-down" size={14} color={COLORS.white} />
          </Pressable>
        </View>
      </ImageBackground>

      {/* 2. ABOUT OUR GYM */}
      <View onLayout={recordSection('about')} style={styles.section}>
        <Text style={styles.sectionHeading}>
          <Text style={styles.headingAccent}>ABOUT </Text>OUR GYM
        </Text>
        <Text style={styles.sectionSub}>Your Ultimate Destination for Fitness Excellence</Text>

        <View style={styles.aboutImgWrap}>
          <ImageBackground source={imgAbout} style={styles.aboutImg} imageStyle={{ borderRadius: 14 }} resizeMode="cover">
            <View style={styles.aboutBadgeCol}>
              <View style={styles.aboutRedPill}>
                <Icon name="barbell" size={12} color="#ffc107" />
                <Text style={styles.aboutRedPillText}>5+ Years</Text>
              </View>
              <View style={styles.aboutRedPill}>
                <Icon name="walk" size={12} color="#17a2b8" />
                <Text style={styles.aboutRedPillText}>2K+ Members</Text>
              </View>
            </View>
            <View style={styles.aboutBottomBar}>
              <View style={styles.aboutBottomItem}>
                <Icon name="barbell" size={14} color="#dc3545" />
                <Text style={styles.aboutBottomText}>5+ Years Experience</Text>
              </View>
              <View style={styles.aboutBottomItem}>
                <Icon name="walk" size={14} color="#17a2b8" />
                <Text style={styles.aboutBottomText}>2K+ Members</Text>
              </View>
              <View style={styles.aboutBottomItem}>
                <Icon name="trophy" size={14} color="#f0ad4e" />
                <Text style={styles.aboutBottomText}>50+ Classes Weekly</Text>
              </View>
            </View>
          </ImageBackground>
        </View>

        <Text style={styles.aboutParagraph}>
          Our gym is a premier fitness facility dedicated to helping you achieve your health and fitness goals. We offer state-of-the-art equipment, expert trainers, and a supportive community environment.
        </Text>
        <Text style={styles.aboutParagraph}>
          With over 5+ years of experience in the fitness industry, we have helped thousands of members transform their lives. Our facility spans across multiple locations, providing convenient access to world-class fitness equipment and training programs.
        </Text>
        <Text style={styles.aboutParagraph}>
          We are committed to innovation in fitness, sustainable health practices, and excellence in training, making us your trusted partner for all fitness needs - from strength training to cardio, yoga, and personal training.
        </Text>

        {[
          { icon: 'barbell' as IconName, title: 'Expert Training', desc: 'Certified personal trainers with years of experience in fitness and nutrition.' },
          { icon: 'flash' as IconName, title: 'Modern Equipment', desc: 'Latest fitness equipment and technology for effective workouts.' },
          { icon: 'shield-checkmark' as IconName, title: 'Safe Environment', desc: 'Clean, sanitized facilities with safety protocols and 24/7 security.' },
        ].map((item) => (
          <View key={item.title} style={styles.aboutCard}>
            <Icon name={item.icon} size={20} color={COLORS.accent} />
            <View style={{ flex: 1 }}>
              <Text style={styles.aboutTitle}>{item.title}</Text>
              <Text style={styles.aboutDesc}>{item.desc}</Text>
            </View>
          </View>
        ))}

        <Pressable style={styles.outlineBtn} onPress={() => setShowAboutModal(true)}>
          <Text style={styles.outlineBtnText}>LEARN MORE</Text>
        </Pressable>
      </View>

      {/* 3. GYM EQUIPMENTS */}
      <ImageBackground
        source={bgEquipments}
        style={styles.sectionBg}
        resizeMode="cover"
        onLayout={recordSection('features')}
      >
        <View style={styles.darkOverlayStrong} />
        <View style={styles.sectionInner}>
          <Text style={styles.sectionHeading}>
            GYM <Text style={styles.headingAccent}>EQUIPMENTS</Text>
          </Text>
          <View style={styles.grid}>
            {equipments.map((eq) => (
              <Pressable
                key={eq.title}
                style={styles.equipCard}
                onPress={() => onNavigateTab('services')}
              >
                <Icon name={eq.icon} size={28} color={COLORS.accent} />
                <Text style={styles.equipTitle}>{eq.title}</Text>
                <Text style={styles.equipDesc} numberOfLines={3}>{eq.desc}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ImageBackground>

      {/* 4. SUMMER SPECIAL & LIMITED TIME OFFER */}
      <View onLayout={recordSection('offer')} style={styles.section}>
        <Text style={styles.sectionHeading}>
          SUMMER <Text style={styles.headingAccent}>SPECIAL</Text>
        </Text>
        <Text style={styles.sectionSub}>Transform your fitness journey with our exclusive summer offers</Text>

        {packages.map((pkg) => (
          <View key={pkg.name} style={[styles.pkgCard, { borderColor: pkg.accent }]}>
            <View style={[styles.pkgBadge, { backgroundColor: pkg.accent }]}>
              <Text style={styles.pkgBadgeText}>{pkg.badge}</Text>
            </View>
            <Text style={styles.pkgName}>{pkg.name}</Text>
            <View style={styles.priceRow}>
              <Text style={styles.oldPrice}>{pkg.oldPrice}</Text>
              <Text style={styles.newPrice}>{pkg.price}</Text>
              <View style={styles.offPill}>
                <Text style={styles.offPillText}>30% OFF</Text>
              </View>
            </View>
            <View style={styles.featList}>
              {pkg.features.map((f) => (
                <View key={f} style={styles.featRow}>
                  <Icon name="checkmark-circle" size={15} color={COLORS.success} />
                  <Text style={styles.featText}>{f}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}

        <Text style={styles.perksTitle}>Additional Summer Perks</Text>
        <View style={styles.perksGrid}>
          {[
            { label: 'Pool Access', icon: 'water' as IconName, color: '#3b82f6' },
            { label: 'Yoga Classes', icon: 'body' as IconName, color: '#10b981' },
            { label: 'Free Protein Shakes', icon: 'nutrition' as IconName, color: '#f59e0b' },
            { label: 'Fitness App Premium', icon: 'phone-portrait' as IconName, color: '#60a5fa' },
          ].map((perk) => (
            <View key={perk.label} style={styles.perkCard}>
              <Icon name={perk.icon} size={22} color={perk.color} />
              <Text style={styles.perkLabel}>{perk.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.limitedBanner}>
          <Text style={styles.limitedTitle}>Limited Time Offer!</Text>
          <Text style={styles.limitedSub}>Join now and save up to 30% on your fitness journey</Text>
          <Pressable style={styles.quizBannerBtn} onPress={onOpenQuiz}>
            <Text style={styles.quizBannerBtnText}>TAKE QUIZ & GET DISCOUNTS</Text>
          </Pressable>
          <Text style={styles.offerEndsLabel}>Offer ends in:</Text>
          <View style={styles.timerRow}>
            {[
              { val: pad(days), lbl: 'DAYS' },
              { val: pad(hours), lbl: 'HOURS' },
              { val: pad(minutes), lbl: 'MINUTES' },
              { val: pad(seconds), lbl: 'SECONDS' },
            ].map((t) => (
              <View key={t.lbl} style={styles.timerBox}>
                <Text style={styles.timerVal}>{t.val}</Text>
                <Text style={styles.timerLbl}>{t.lbl}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* 5. ADVANCED BOOKING */}
      <ImageBackground
        source={bgBooking}
        style={styles.sectionBg}
        resizeMode="cover"
        onLayout={recordSection('booking')}
      >
        <View style={styles.darkOverlayStrong} />
        <View style={styles.sectionInner}>
          <Text style={styles.sectionHeading}>
            ADVANCED <Text style={styles.headingAccent}>BOOKING</Text>
          </Text>
          <Text style={styles.sectionSub}>Discover our powerful tools designed to enhance your gym experience</Text>

          <View style={styles.toolCard}>
            <Icon name="calendar" size={28} color="#3b82f6" />
            <Text style={styles.toolTitle}>Personal Training Booking</Text>
            <Text style={styles.toolDesc}>
              Book personal training sessions with our certified coaches. View available slots and manage your appointments.
            </Text>
            <Pressable style={styles.tryBtn} onPress={() => onNavigateTab('bookings')}>
              <Text style={styles.tryBtnText}>Try Now →</Text>
            </Pressable>
          </View>

          <View style={styles.toolCard}>
            <Icon name="cloud-upload" size={28} color="#f59e0b" />
            <Text style={styles.toolTitle}>File Upload System</Text>
            <Text style={styles.toolDesc}>
              Upload profile pictures, documents, and other files. Tap to browse with progress tracking.
            </Text>
            <Pressable style={styles.tryBtn} onPress={onOpenFileUpload}>
              <Text style={styles.tryBtnText}>Try Now →</Text>
            </Pressable>
          </View>

          <Pressable style={styles.outlineBtn} onPress={() => setShowBookingInfoModal(true)}>
            <Text style={styles.outlineBtnText}>LEARN MORE</Text>
          </Pressable>
        </View>
      </ImageBackground>

      {/* 6. GET IN TOUCH */}
      <ImageBackground
        source={bgContact}
        style={styles.sectionBg}
        resizeMode="cover"
        onLayout={recordSection('contact')}
      >
        <View style={styles.darkOverlayStrong} />
        <View style={styles.sectionInner}>
          <Text style={styles.sectionHeading}>
            GET IN <Text style={styles.headingAccent}>TOUCH</Text>
          </Text>
          <Text style={styles.sectionSub}>Ready to start your fitness journey? Contact us today.</Text>

          <View style={styles.contactCard}>
            <TextInput
              style={styles.input}
              placeholder="Enter your full name"
              placeholderTextColor={COLORS.muted}
              value={contactName}
              onChangeText={setContactName}
            />
            <TextInput
              style={styles.input}
              placeholder="Enter your Phone#"
              placeholderTextColor={COLORS.muted}
              value={contactPhone}
              onChangeText={setContactPhone}
            />
            <TextInput
              style={styles.input}
              placeholder="Enter your email address"
              placeholderTextColor={COLORS.muted}
              value={contactEmail}
              onChangeText={setContactEmail}
            />
            <TextInput
              style={[styles.input, { minHeight: 80 }]}
              placeholder="Tell us about your goals..."
              placeholderTextColor={COLORS.muted}
              multiline
              value={contactMsg}
              onChangeText={setContactMsg}
            />
            <Pressable
              style={styles.sendMsgBtn}
              onPress={() => {
                if (!contactMsg.trim()) {
                  toast.error('Please tell us about your goals.');
                  return;
                }
                toast.success('Message sent! Our VGym team will contact you shortly.');
                setContactMsg('');
              }}
            >
              <Text style={styles.sendMsgText}>SEND MESSAGE</Text>
            </Pressable>
          </View>

          <View style={styles.contactInfoCard}>
            <Text style={styles.contactInfoTitle}>Contact Information</Text>
            <View style={styles.contactInfoList}>
              <View style={styles.infoRow}>
                <View style={styles.infoIconBadge}>
                  <Icon name="location" size={16} color={COLORS.accent} />
                </View>
                <View>
                  <Text style={styles.infoLabel}>Address</Text>
                  <Text style={styles.infoText}>VGym, Kerala, India</Text>
                </View>
              </View>
              <View style={styles.infoRow}>
                <View style={styles.infoIconBadge}>
                  <Icon name="call" size={16} color={COLORS.accent} />
                </View>
                <View>
                  <Text style={styles.infoLabel}>Phone</Text>
                  <Text style={styles.infoText}>+91 9495661814</Text>
                </View>
              </View>
              <View style={styles.infoRow}>
                <View style={styles.infoIconBadge}>
                  <Icon name="mail" size={16} color={COLORS.accent} />
                </View>
                <View>
                  <Text style={styles.infoLabel}>Email</Text>
                  <Text style={styles.infoText}>info@vgym.com</Text>
                </View>
              </View>
              <View style={styles.infoRow}>
                <View style={styles.infoIconBadge}>
                  <Icon name="time" size={16} color={COLORS.accent} />
                </View>
                <View>
                  <Text style={styles.infoLabel}>Working Hours</Text>
                  <Text style={styles.infoText}>Tue - Thu: 4:00 AM - 12:00 PM</Text>
                  <Text style={styles.infoText}>Fri - Sun: 6:00 PM - 12:00 AM</Text>
                  <Text style={styles.infoText}>Mon: Closed</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ImageBackground>

      {/* 7. FOOTER */}
      <View style={styles.footer}>
        <Text style={styles.footerBrand}>
          Gym<Text style={{ color: COLORS.accent }}>.</Text>
        </Text>
        <Text style={styles.footerDesc}>
          Your trusted partner in fitness excellence. Delivering reliable, efficient, and cost-effective solutions for your healthy lifestyle.
        </Text>

        <View style={styles.socialRow}>
          {(['logo-linkedin', 'logo-twitter', 'logo-facebook', 'logo-instagram', 'logo-tiktok'] as IconName[]).map((ic) => (
            <View key={ic} style={styles.socialBox}>
              <Icon name={ic} size={16} color={COLORS.white} />
            </View>
          ))}
        </View>

        <View style={styles.footerCols}>
          <View style={{ flex: 1 }}>
            <Text style={styles.footerColTitle}>Quick Links</Text>
            {[
              { label: 'Home', fn: () => scrollRef.current?.scrollTo({ y: 0, animated: true }) },
              { label: 'Who We Are', fn: () => scrollRef.current?.scrollTo({ y: sectionY.current.about || 0, animated: true }) },
              { label: 'What We Do', fn: () => scrollRef.current?.scrollTo({ y: sectionY.current.features || 0, animated: true }) },
              { label: 'Services', fn: () => onNavigateTab('services') },
              { label: 'Contact Us', fn: () => scrollRef.current?.scrollTo({ y: sectionY.current.contact || 0, animated: true }) },
            ].map((lnk) => (
              <Pressable key={lnk.label} onPress={lnk.fn} style={{ paddingVertical: 3 }}>
                <Text style={styles.footerLink}>{lnk.label}</Text>
              </Pressable>
            ))}
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.footerColTitle}>Contact Info</Text>
            <Text style={styles.footerLink}>Kerala, India</Text>
            <Text style={styles.footerLink}>+91 9495661814</Text>
            <Text style={styles.footerLink}>info@vgym.com</Text>
          </View>
        </View>

        <Text style={styles.footerColTitle}>Subscribe</Text>
        <View style={styles.subRow}>
          <TextInput
            style={styles.subInput}
            placeholder="Email address"
            placeholderTextColor={COLORS.muted}
            value={subEmail}
            onChangeText={setSubEmail}
          />
          <Pressable
            style={styles.subBtn}
            onPress={() => {
              if (!subEmail.trim()) {
                toast.error('Please enter your email');
                return;
              }
              toast.success('Subscribed to VGym updates!');
              setSubEmail('');
            }}
          >
            <Text style={styles.subBtnText}>Subscribe</Text>
          </Pressable>
        </View>

        <View style={styles.footerBottom}>
          <Text style={styles.copyright}>© {new Date().getFullYear()} VGym. All rights reserved.</Text>
          <Text style={styles.copyright}>Privacy Policy  •  Terms of Service</Text>
        </View>
      </View>

      {/* DISCOVER OUR PREMIUM FITNESS PROGRAMS MODAL (ABOUT LEARN MORE) */}
      <Modal
        visible={showAboutModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAboutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { maxHeight: '88%' }]}>
            <View style={styles.modalTopRow}>
              <Text style={styles.modalTitle}>
                DISCOVER OUR <Text style={{ color: COLORS.accent }}>PREMIUM FITNESS</Text> PROGRAMS
              </Text>
              <Pressable onPress={() => setShowAboutModal(false)} style={styles.modalCloseX}>
                <Icon name="close" size={18} color={COLORS.white} />
              </Pressable>
            </View>
            <Text style={styles.modalSub}>
              Transform your life with our comprehensive fitness solutions designed for every level
            </Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.progSection}>
                <Text style={styles.progTitle}>About Our Facility</Text>
                <Text style={styles.progBody}>
                  Our state-of-the-art fitness facility spans over 15,000 square feet, featuring dedicated zones for strength training, cardio, functional fitness, and group classes.
                </Text>
              </View>

              <View style={styles.progSection}>
                <Text style={styles.progTitle}>Personal Training Programs</Text>
                {[
                  { name: 'Beginner Program', desc: 'Guided workouts and nutrition basics', dur: '8-12 weeks' },
                  { name: 'Advanced Program', desc: 'Intensive training with advanced techniques', dur: '12-16 weeks' },
                  { name: 'Weight Loss Program', desc: 'Cardio, strength, and nutrition guidance', dur: '16-20 weeks' },
                ].map((p) => (
                  <View key={p.name} style={styles.whiteMiniCard}>
                    <Text style={styles.whiteMiniTitle}>{p.name}</Text>
                    <Text style={styles.whiteMiniDesc}>{p.desc}</Text>
                    <View style={styles.durPill}>
                      <Text style={styles.durPillText}>{p.dur}</Text>
                    </View>
                  </View>
                ))}
              </View>

              <View style={styles.progSection}>
                <Text style={styles.progTitle}>Group Fitness Classes</Text>
                <View style={styles.classGrid}>
                  {['HIIT Training', 'Yoga & Pilates', 'Spinning', 'Boxing & Kickboxing', 'Zumba & Dance', 'Running Club'].map((c) => (
                    <View key={c} style={styles.classPill}>
                      <Text style={styles.classPillText}>{c}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.progSection}>
                <Text style={styles.progTitle}>Specialized Services</Text>
                {[
                  'Body Composition Analysis',
                  'Nutrition Coaching',
                  'Health Assessments',
                  'Goal Setting & Tracking',
                ].map((s) => (
                  <View key={s} style={styles.whiteMiniCard}>
                    <Text style={styles.whiteMiniTitle}>{s}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.progSection}>
                <Text style={styles.progTitle}>Membership Benefits</Text>
                <View style={styles.classGrid}>
                  {['24/7 Access', 'Locker Rooms', 'Mobile App', 'Free WiFi', 'Free Parking', 'Community Events'].map((b) => (
                    <View key={b} style={styles.benefitPill}>
                      <Text style={styles.benefitPillText}>{b}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.ctaBanner}>
                <Text style={styles.ctaBannerTitle}>Ready to Start Your Fitness Journey?</Text>
                <Text style={styles.ctaBannerSub}>Join thousands of members who have transformed their lives with us</Text>
                <View style={styles.modalActions}>
                  <Pressable
                    style={styles.ctaWhiteBtn}
                    onPress={() => {
                      setShowAboutModal(false);
                      onNavigateTab('bookings');
                    }}
                  >
                    <Text style={styles.ctaWhiteText}>START FREE TRIAL</Text>
                  </Pressable>
                  <Pressable
                    style={styles.modalCloseBtn}
                    onPress={() => {
                      setShowAboutModal(false);
                      scrollRef.current?.scrollTo({ y: sectionY.current.offer || 0, animated: true });
                    }}
                  >
                    <Text style={styles.modalBtnText}>VIEW PRICING</Text>
                  </Pressable>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ADVANCED BOOKING SYSTEM MODAL */}
      <Modal
        visible={showBookingInfoModal}
        animationType="fade"
        transparent
        onRequestClose={() => setShowBookingInfoModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalTopRow}>
              <Text style={styles.modalTitle}>
                ADVANCED <Text style={{ color: COLORS.accent }}>BOOKING</Text> SYSTEM
              </Text>
              <Pressable onPress={() => setShowBookingInfoModal(false)} style={styles.modalCloseX}>
                <Icon name="close" size={18} color={COLORS.white} />
              </Pressable>
            </View>
            <Text style={styles.modalSub}>Streamlined management for your fitness journey</Text>

            {[
              {
                icon: 'calendar' as IconName,
                title: 'Smart Scheduling',
                desc: 'Real-time booking engine to secure slots with top-tier trainers instantly.',
                bullets: ['Real-time availability', 'Instant confirmation', 'Automated reminders'],
              },
              {
                icon: 'cloud-upload' as IconName,
                title: 'Digital Document Vault',
                desc: 'Securely upload and manage health certifications, transformation photos, and medical forms.',
                bullets: ['Easy mobile upload', 'Progress photo tracking', 'Encrypted storage'],
              },
              {
                icon: 'shield-checkmark' as IconName,
                title: 'Privacy & Security',
                desc: 'Industry-standard encryption ensures only you and your assigned trainers access your records.',
                bullets: [],
              },
            ].map((item) => (
              <View key={item.title} style={styles.advCard}>
                <View style={styles.advIconBox}>
                  <Icon name={item.icon} size={20} color={COLORS.accent} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.advTitle}>{item.title}</Text>
                  <Text style={styles.advDesc}>{item.desc}</Text>
                  {item.bullets.map((b) => (
                    <View key={b} style={styles.featRow}>
                      <Icon name="checkmark-circle" size={12} color={COLORS.accent} />
                      <Text style={styles.advBullet}>{b}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}

            <Pressable style={styles.gotItBtn} onPress={() => setShowBookingInfoModal(false)}>
              <Text style={styles.modalBtnText}>Got it!</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingBottom: 20 },
  heroBg: { height: 340, justifyContent: 'center' },
  darkOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.52)',
  },
  darkOverlayStrong: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(8,10,15,0.82)',
  },
  heroInner: { padding: 24, alignItems: 'center' },
  heroTag: { color: COLORS.white, fontSize: 16, letterSpacing: 2, fontWeight: '600', marginBottom: 4 },
  heroTitle: { color: COLORS.white, fontSize: 30, fontWeight: '800', textAlign: 'center', marginBottom: 10 },
  heroAccent: { color: COLORS.accent },
  heroSub: { color: '#d8dee9', fontSize: 13, textAlign: 'center', marginBottom: 20, lineHeight: 19 },
  discoverBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 24,
  },
  discoverText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
  section: { padding: 20, backgroundColor: '#0b0d12' },
  sectionBg: { width: '100%' },
  sectionInner: { padding: 20 },
  sectionHeading: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  headingAccent: { color: COLORS.accent },
  sectionSub: { color: COLORS.muted, fontSize: 13, textAlign: 'center', marginBottom: 18 },
  aboutImgWrap: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  aboutImg: {
    height: 220,
    justifyContent: 'space-between',
    padding: 12,
  },
  aboutBadgeCol: { alignItems: 'flex-end', gap: 6 },
  aboutRedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(190, 35, 48, 0.92)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  aboutRedPillText: { color: COLORS.white, fontSize: 11, fontWeight: '700' },
  aboutBottomBar: {
    flexDirection: 'row',
    gap: 6,
    backgroundColor: 'rgba(15, 18, 26, 0.82)',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  aboutBottomItem: { flex: 1, alignItems: 'center', gap: 3 },
  aboutBottomText: { color: COLORS.white, fontSize: 9, fontWeight: '600', textAlign: 'center' },
  aboutParagraph: {
    color: '#d8dee9',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 10,
  },
  aboutCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(230, 57, 70, 0.3)',
    marginBottom: 10,
    alignItems: 'center',
  },
  aboutTitle: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
  aboutDesc: { color: COLORS.muted, fontSize: 12, marginTop: 2 },
  outlineBtn: {
    alignSelf: 'center',
    marginTop: 8,
    paddingHorizontal: 26,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: COLORS.white,
  },
  outlineBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 12, letterSpacing: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' },
  equipCard: {
    width: '48%',
    backgroundColor: 'rgba(18, 22, 31, 0.88)',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    marginBottom: 4,
  },
  equipTitle: { color: COLORS.white, fontWeight: '700', fontSize: 14, marginTop: 8, marginBottom: 4, textAlign: 'center' },
  equipDesc: { color: COLORS.muted, fontSize: 11, textAlign: 'center', lineHeight: 16 },
  pkgCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 20,
    borderWidth: 1.5,
    marginBottom: 14,
    alignItems: 'center',
  },
  pkgBadge: {
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 10,
  },
  pkgBadgeText: { color: COLORS.white, fontSize: 10, fontWeight: '800' },
  pkgName: { color: COLORS.white, fontSize: 18, fontWeight: '800', marginBottom: 6, textAlign: 'center' },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 14 },
  oldPrice: { color: COLORS.muted, textDecorationLine: 'line-through', fontSize: 15 },
  newPrice: { color: COLORS.white, fontSize: 24, fontWeight: '800' },
  offPill: { backgroundColor: COLORS.accent, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  offPillText: { color: COLORS.white, fontSize: 10, fontWeight: '700' },
  featList: { alignSelf: 'center', marginTop: 4 },
  featRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  featText: { color: '#d8dee9', fontSize: 13 },
  perksTitle: { color: COLORS.white, fontSize: 18, fontWeight: '700', textAlign: 'center', marginTop: 8, marginBottom: 14 },
  perksGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', marginBottom: 18 },
  perkCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 8,
  },
  perkLabel: { color: COLORS.white, fontSize: 12, fontWeight: '600', textAlign: 'center' },
  limitedBanner: {
    backgroundColor: '#7f1d1d',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    marginTop: 6,
  },
  limitedTitle: { color: COLORS.white, fontSize: 20, fontWeight: '800', marginBottom: 4 },
  limitedSub: { color: '#fecaca', fontSize: 13, textAlign: 'center', marginBottom: 14 },
  quizBannerBtn: { backgroundColor: COLORS.white, paddingHorizontal: 18, paddingVertical: 11, borderRadius: 24 },
  quizBannerBtnText: { color: '#7f1d1d', fontWeight: '800', fontSize: 12 },
  offerEndsLabel: { color: '#fecaca', fontSize: 12, marginTop: 14, marginBottom: 8, fontWeight: '600' },
  timerRow: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  timerBox: {
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    minWidth: 62,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  timerVal: { color: COLORS.white, fontSize: 18, fontWeight: '800' },
  timerLbl: { color: '#fecaca', fontSize: 9, fontWeight: '700', marginTop: 2 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#121318',
    borderRadius: 16,
    padding: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalTitle: { color: COLORS.white, fontSize: 18, fontWeight: '800', flex: 1 },
  modalSub: { color: COLORS.muted, fontSize: 12, marginBottom: 14 },
  modalTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  modalCloseX: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progSection: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  progTitle: { color: COLORS.white, fontSize: 14, fontWeight: '700', marginBottom: 8 },
  progBody: { color: '#d0d6e0', fontSize: 12, lineHeight: 18 },
  whiteMiniCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  whiteMiniTitle: { color: '#111', fontSize: 13, fontWeight: '700' },
  whiteMiniDesc: { color: '#555', fontSize: 11, marginTop: 2 },
  durPill: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.accent,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 6,
  },
  durPillText: { color: COLORS.white, fontSize: 10, fontWeight: '700' },
  classGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  classPill: { width: '48%', backgroundColor: '#fff', borderRadius: 8, padding: 10, alignItems: 'center' },
  classPillText: { color: '#111', fontSize: 11, fontWeight: '700', textAlign: 'center' },
  benefitPill: {
    width: '48%',
    backgroundColor: '#1d1f27',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  benefitPillText: { color: COLORS.white, fontSize: 11, fontWeight: '600', textAlign: 'center' },
  ctaBanner: {
    backgroundColor: '#6d171f',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  ctaBannerTitle: { color: COLORS.white, fontSize: 15, fontWeight: '800', textAlign: 'center', marginBottom: 4 },
  ctaBannerSub: { color: '#fecaca', fontSize: 11, textAlign: 'center', marginBottom: 10 },
  ctaWhiteBtn: { flex: 1, backgroundColor: '#fff', paddingVertical: 11, borderRadius: 10, alignItems: 'center' },
  ctaWhiteText: { color: '#6d171f', fontWeight: '800', fontSize: 12 },
  advCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  advIconBox: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: 'rgba(230,57,70,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  advTitle: { color: COLORS.white, fontSize: 14, fontWeight: '700', marginBottom: 3 },
  advDesc: { color: COLORS.muted, fontSize: 11, lineHeight: 16, marginBottom: 6 },
  advBullet: { color: '#d8dee9', fontSize: 11 },
  gotItBtn: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.accent,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 10,
    marginTop: 6,
  },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 6, width: '100%' },
  modalCloseBtn: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  modalBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 12 },
  toolCard: {
    backgroundColor: 'rgba(18, 22, 31, 0.9)',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    marginBottom: 12,
  },
  toolTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700', marginTop: 10, marginBottom: 6 },
  toolDesc: { color: COLORS.muted, fontSize: 12, textAlign: 'center', lineHeight: 18, marginBottom: 12 },
  tryBtn: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  tryBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 12 },
  contactCard: {
    backgroundColor: 'rgba(18, 22, 31, 0.9)',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  input: {
    backgroundColor: 'rgba(10, 12, 18, 0.85)',
    color: COLORS.white,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
    fontSize: 13,
  },
  sendMsgBtn: { backgroundColor: COLORS.white, padding: 13, borderRadius: 24, alignItems: 'center' },
  sendMsgText: { color: '#111', fontWeight: '800', fontSize: 13 },
  contactInfoCard: {
    backgroundColor: 'rgba(18, 22, 31, 0.9)',
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 14,
  },
  contactInfoTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
  contactInfoList: {
    alignSelf: 'center',
  },
  infoRow: { flexDirection: 'row', gap: 12, marginBottom: 14, alignItems: 'flex-start' },
  infoIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(230, 57, 70, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(230, 57, 70, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  infoLabel: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  infoText: { color: COLORS.muted, fontSize: 12, marginTop: 1 },
  footer: { backgroundColor: '#14151a', padding: 20, paddingBottom: 48, borderTopWidth: 1, borderTopColor: COLORS.border },
  footerBrand: { color: COLORS.white, fontSize: 22, fontWeight: '800', marginBottom: 6 },
  footerDesc: { color: COLORS.muted, fontSize: 12, lineHeight: 18, marginBottom: 14 },
  socialRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  socialBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerCols: { flexDirection: 'row', gap: 16, marginBottom: 18 },
  footerColTitle: { color: COLORS.white, fontSize: 14, fontWeight: '700', marginBottom: 8 },
  footerLink: { color: COLORS.muted, fontSize: 12, marginBottom: 4 },
  subRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  subInput: {
    flex: 1,
    backgroundColor: '#0b0d12',
    color: COLORS.white,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  subBtn: { backgroundColor: COLORS.accent, paddingHorizontal: 16, borderRadius: 8, justifyContent: 'center' },
  subBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  footerBottom: { borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 12, gap: 4, alignItems: 'center' },
  copyright: { color: COLORS.muted, fontSize: 11, textAlign: 'center' },
});
