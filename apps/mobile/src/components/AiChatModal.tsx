import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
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
}

export const AiChatModal: React.FC<Props> = ({ visible, onClose }) => {
  const [messages, setMessages] = useState<ChatMsg[]>([
    { id: 1, sender: 'bot', text: "Hello! I'm your VGym AI Assistant. How can I help?" },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || sending) return;

    const userMsg: ChatMsg = { id: Date.now(), sender: 'user', text };
    const history = messages.slice(-8).map((m) => ({ sender: m.sender, text: m.text }));
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await mobileApi.chatWithAi(text, history);
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, sender: 'bot', text: res.reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, sender: 'bot', text: 'Unable to reach AI right now.' },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>VGym AI Coach</Text>
            <Pressable onPress={onClose}>
              <Icon name="close" size={24} color={COLORS.white} />
            </Pressable>
          </View>

          <ScrollView style={styles.list}>
            {messages.map((m) => (
              <View
                key={m.id}
                style={[styles.bubble, m.sender === 'user' ? styles.userBubble : styles.botBubble]}
              >
                <Text style={styles.bubbleText}>{m.text}</Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Ask about trainers, equipment..."
              placeholderTextColor={COLORS.muted}
              value={input}
              onChangeText={setInput}
            />
            <Pressable style={styles.sendBtn} onPress={sendMessage}>
              <Icon name="send" size={18} color={COLORS.white} />
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  sheet: {
    height: '80%',
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    borderTopWidth: 1,
    borderColor: COLORS.border,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { color: COLORS.white, fontSize: 18, fontWeight: '800' },
  list: { flex: 1, marginBottom: 10 },
  bubble: { padding: 12, borderRadius: 12, marginBottom: 8, maxWidth: '85%' },
  userBubble: { alignSelf: 'flex-end', backgroundColor: COLORS.accent },
  botBubble: { alignSelf: 'flex-start', backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  bubbleText: { color: COLORS.white, fontSize: 14 },
  inputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: {
    flex: 1,
    backgroundColor: COLORS.surface,
    color: COLORS.white,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sendBtn: { backgroundColor: COLORS.accent, padding: 13, borderRadius: 10 },
});
