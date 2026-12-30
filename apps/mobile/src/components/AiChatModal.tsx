import React, { useState, useRef, useEffect } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  ActivityIndicator,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { Icon } from './Icon';
import { mobileApi } from '../api/client';
import { COLORS } from '../theme';

interface Props {
  visible: boolean;
  onClose: () => void;
}

interface ChatMsg {
  id: number;
  sender: 'user' | 'bot';
  text: string;
  quickReplies?: Array<{ text: string; action: string }>;
}

export const AiChatModal: React.FC<Props> = ({ visible, onClose }) => {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 1,
      sender: 'bot',
      text: "Hello! 👋 I'm your VGym AI Assistant. How can I help you today?",
      quickReplies: [
        { text: "Membership Info", action: "membership" },
        { text: "Classes", action: "classes" },
        { text: "Trainers", action: "trainers" },
        { text: "Equipment", action: "equipment" }
      ]
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const fallbackResponses: Record<string, { text: string; quickReplies?: Array<{ text: string; action: string }> }> = {
    membership: {
      text: "We offer three flexible membership plans:\n\n💪 Basic: $29/mo - Full gym access\n🔥 Premium: $49/mo - Plus personal training\n👑 Elite: $79/mo - Everything + spa access",
      quickReplies: [
        { text: "Book Tour", action: "tour" },
        { text: "Start Trial", action: "trial" },
        { text: "Contact Sales", action: "contact_sales" }
      ]
    },
    classes: {
      text: "🏋️ Our Popular Classes:\n\n6:00 AM - Morning HIIT\n7:30 AM - Yoga Flow\n9:00 AM - Strength\n5:30 PM - Spinning\n7:00 PM - Zumba\n\nAll classes have expert trainers!",
      quickReplies: [
        { text: "Book a Class", action: "book_class" },
        { text: "View Full Schedule", action: "full_schedule" },
        { text: "Class Descriptions", action: "class_descriptions" }
      ]
    },
    trainers: {
      text: "👨‍🏫 Our Certified Trainers:\n\n• Sarah Johnson - Weight Loss & HIIT (8 yrs)\n• Mike Chen - Strength Training (12 yrs)\n• Emma Davis - Yoga & Flexibility (6 yrs)\n\nAll available for 1-on-1 sessions!",
      quickReplies: [
        { text: "Book Session", action: "book_trainer" },
        { text: "View Profiles", action: "profiles" },
        { text: "Back to Menu", action: "menu" }
      ]
    },
    equipment: {
      text: "🏋️ State-of-the-Art Equipment:\n\n📍 Cardio Zone: Treadmills, Bikes, Rowers\n📍 Strength: Free weights, Dumbbells, Machines\n📍 Functional: TRX, Kettlebells, Resistance bands",
      quickReplies: [
        { text: "Equipment Demo", action: "demo" },
        { text: "Safety Tips", action: "safety" },
        { text: "Back to Menu", action: "menu" }
      ]
    },
    tour: {
      text: "🏢 Book a Tour\n\nTours available Mon-Fri 9AM-7PM & Sat 10AM-4PM.\nWhat day works best for you?",
      quickReplies: [
        { text: "Today", action: "tour_today" },
        { text: "Tomorrow", action: "tour_tomorrow" },
        { text: "This Week", action: "tour_week" }
      ]
    },
    trial: {
      text: "🎉 FREE 7-Day Trial\n\nStart your free trial today! No commitment required.\nJust bring ID and workout clothes.",
      quickReplies: [
        { text: "Start Now", action: "trial_now" },
        { text: "More Info", action: "trial_info" },
        { text: "Back to Menu", action: "menu" }
      ]
    },
    contact_sales: {
      text: "📞 Contact Our Sales Team\n\nPhone: +1 (555) 123-4567\nEmail: sales@vgym.com\nAvailable: Mon-Fri 9AM-7PM",
      quickReplies: [
        { text: "Call Now", action: "call" },
        { text: "Back to Menu", action: "menu" }
      ]
    },
    book_class: {
      text: "📚 Book a Class\n\n1. Choose your preferred class\n2. Select time slot (must have available spots)\n3. Confirm your booking\n\nYou'll get confirmation email & SMS reminder 1 hour before!",
      quickReplies: [
        { text: "Available Classes", action: "classes" },
        { text: "My Bookings", action: "my_bookings" },
        { text: "Back to Menu", action: "menu" }
      ]
    },
    full_schedule: {
      text: "📅 FULL WEEKLY SCHEDULE\n\n🔴 MON-FRI\n6:00 AM - Morning HIIT (Sarah)\n7:30 AM - Yoga Flow (Mike)\n9:00 AM - Strength Training (Alex)\n5:30 PM - Spinning (Emma)\n7:00 PM - Zumba (Diego)\n\n🟢 SATURDAY\n8:00 AM - Full Body Workout\n10:00 AM - Advanced Yoga\n2:00 PM - Swimming\n\n⚪ SUNDAY\n9:00 AM - Relaxation Yoga\n11:00 AM - Pilates",
      quickReplies: [
        { text: "Book a Class", action: "book_class" },
        { text: "Back to Menu", action: "menu" }
      ]
    },
    class_descriptions: {
      text: "🏋️ CLASS DESCRIPTIONS\n\n💪 HIIT: High-intensity interval training for max calorie burn\n\n🧘 YOGA: Flexibility, balance & mindfulness\n\n📈 STRENGTH: Build muscle with weights & resistance\n\n🚴 SPINNING: Intense cardio with great music\n\n💃 ZUMBA: Fun dance-based fitness\n\n🏊 SWIMMING: Full-body low-impact exercise\n\n🧘‍♀️ PILATES: Core-strengthening & conditioning",
      quickReplies: [
        { text: "Book a Class", action: "book_class" },
        { text: "View Schedule", action: "full_schedule" },
        { text: "Back to Menu", action: "menu" }
      ]
    },
    menu: {
      text: "What would you like to know?",
      quickReplies: [
        { text: "Membership Info", action: "membership" },
        { text: "Classes", action: "classes" },
        { text: "Trainers", action: "trainers" },
        { text: "Equipment", action: "equipment" }
      ]
    },
    default: {
      text: "Great question! 💪 You can ask me about memberships, classes, trainers, equipment, or anything fitness-related. How else can I help?",
      quickReplies: [
        { text: "Back to Menu", action: "menu" }
      ]
    }
  };

  const sendMessage = async (text?: string, action?: string) => {
    const messageText = text || input.trim();
    if (!messageText || sending) return;

    const userMsg: ChatMsg = { id: Date.now(), sender: 'user', text: messageText };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const history = messages
        .filter(m => m.sender && m.text)
        .slice(-8)
        .map((m) => ({ sender: m.sender, text: m.text }));

      // Handle specific actions with responses from fallbackResponses
      if (action && fallbackResponses[action]) {
        const botMsg: ChatMsg = {
          id: Date.now() + 1,
          sender: 'bot',
          text: fallbackResponses[action].text,
          quickReplies: fallbackResponses[action].quickReplies
        };
        setMessages((prev) => [...prev, botMsg]);
      } else if (action) {
        // For unknown actions, show default
        const botMsg: ChatMsg = {
          id: Date.now() + 1,
          sender: 'bot',
          text: fallbackResponses.default.text,
          quickReplies: fallbackResponses.default.quickReplies
        };
        setMessages((prev) => [...prev, botMsg]);
      } else {
        // General chat with AI
        try {
          const res = await mobileApi.chatWithAi(messageText, history);
          const botMsg: ChatMsg = {
            id: Date.now() + 1,
            sender: 'bot',
            text: res?.reply || fallbackResponses.default.text,
            quickReplies: [{ text: "Back to Menu", action: "menu" }]
          };
          setMessages((prev) => [...prev, botMsg]);
        } catch (aiError) {
          console.error('AI Chat error:', aiError);
          const botMsg: ChatMsg = {
            id: Date.now() + 1,
            sender: 'bot',
            text: fallbackResponses.default.text,
            quickReplies: fallbackResponses.default.quickReplies
          };
          setMessages((prev) => [...prev, botMsg]);
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      const fallback = action && fallbackResponses[action] ? fallbackResponses[action] : fallbackResponses.default;
      const botMsg: ChatMsg = {
        id: Date.now() + 1,
        sender: 'bot',
        text: fallback.text,
        quickReplies: fallback.quickReplies
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setSending(false);
    }
  };

  const handleQuickReply = (text: string, action: string) => {
    // If action is "menu", show initial greeting with main menu
    if (action === 'menu') {
      const userMsg: ChatMsg = { id: Date.now(), sender: 'user', text };
      setMessages((prev) => [...prev, userMsg]);
      
      setTimeout(() => {
        const menuMsg: ChatMsg = {
          id: Date.now() + 1,
          sender: 'bot',
          text: "Hello! 👋 I'm your VGym AI Assistant. How can I help you today?",
          quickReplies: [
            { text: "Membership Info", action: "membership" },
            { text: "Classes", action: "classes" },
            { text: "Trainers", action: "trainers" },
            { text: "Equipment", action: "equipment" }
          ]
        };
        setMessages((prev) => [...prev, menuMsg]);
      }, 300);
    } else {
      sendMessage(text, action);
    }
  };

  useEffect(() => {
    // Auto-scroll to bottom when messages change
    // ScrollView will automatically show the latest message
  }, [messages]);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <Icon name="chatbubbles" size={24} color={COLORS.white} />
              <View style={styles.headerText}>
                <Text style={styles.title}>VGym AI Coach</Text>
                <Text style={styles.status}>🟢 Online & Ready</Text>
              </View>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Icon name="close" size={24} color={COLORS.white} />
            </Pressable>
          </View>

          {/* Messages */}
          <ScrollView
            style={styles.messages}
            contentContainerStyle={styles.messagesContent}
            showsVerticalScrollIndicator={false}
          >
            {messages.map((m) => (
              <View key={m.id} style={[styles.messageRow, m.sender === 'user' && styles.userRow]}>
                {m.sender === 'bot' && (
                  <View style={styles.botAvatar}>
                    <Icon name="barbell" size={16} color={COLORS.white} />
                  </View>
                )}
                <View style={[
                  styles.bubble,
                  m.sender === 'user' ? styles.userBubble : styles.botBubble
                ]}>
                  <Text style={styles.bubbleText}>{m.text}</Text>
                </View>
              </View>
            ))}

            {sending && (
              <View style={[styles.messageRow]}>
                <View style={styles.botAvatar}>
                  <ActivityIndicator size="small" color={COLORS.white} />
                </View>
                <View style={[styles.bubble, styles.botBubble]}>
                  <View style={styles.typing}>
                    <View style={styles.typingDot} />
                    <View style={styles.typingDot} />
                    <View style={styles.typingDot} />
                  </View>
                </View>
              </View>
            )}

            {/* Quick Replies */}
            {messages.length > 0 && messages[messages.length - 1].quickReplies && (
              <View style={styles.quickRepliesContainer}>
                {messages[messages.length - 1].quickReplies?.map((reply, idx) => (
                  <Pressable
                    key={idx}
                    style={styles.quickReplyBtn}
                    onPress={() => handleQuickReply(reply.text, reply.action)}
                  >
                    <Text style={styles.quickReplyText}>{reply.text}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </ScrollView>

          {/* Input */}
          <View style={styles.inputArea}>
            <TextInput
              style={styles.input}
              placeholder="Ask about trainers, classes..."
              placeholderTextColor={COLORS.muted}
              value={input}
              onChangeText={setInput}
              editable={!sending}
            />
            <Pressable
              style={[styles.sendBtn, (!input.trim() || sending) && styles.sendBtnDisabled]}
              onPress={() => sendMessage()}
              disabled={!input.trim() || sending}
            >
              <Icon name="send" size={18} color={COLORS.white} />
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modal: {
    height: '90%',
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    borderTopWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'column',
  },
  header: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerText: {
    gap: 2,
  },
  title: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '800',
  },
  status: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 11,
    fontWeight: '600',
  },
  closeBtn: {
    padding: 8,
  },
  messages: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  messageRow: {
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  userRow: {
    justifyContent: 'flex-end',
  },
  botAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubble: {
    maxWidth: '80%',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
  },
  userBubble: {
    backgroundColor: COLORS.accent,
  },
  botBubble: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  bubbleText: {
    color: COLORS.white,
    fontSize: 14,
    lineHeight: 20,
  },
  typing: {
    flexDirection: 'row',
    gap: 4,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.muted,
  },
  quickRepliesContainer: {
    marginVertical: 12,
    gap: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  quickReplyBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.accent,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  quickReplyText: {
    color: COLORS.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  inputArea: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.surface,
    color: COLORS.white,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    fontSize: 14,
  },
  sendBtn: {
    backgroundColor: COLORS.accent,
    padding: 12,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.5,
  },
});
