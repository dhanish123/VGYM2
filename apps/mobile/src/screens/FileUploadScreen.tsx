import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { mobileApi } from '../api/client';
import { Icon } from '../components/Icon';
import { useToast } from '../components/ToastProvider';
import { COLORS } from '../theme';

const bgUpload = require('../../assets/bg_file_upload.jpg');

interface UploadedItem {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

interface Props {
  onBack: () => void;
}

export const FileUploadScreen: React.FC<Props> = ({ onBack }) => {
  const toast = useToast();
  const [files, setFiles] = useState<UploadedItem[]>([]);
  const [uploading, setUploading] = useState(false);

  const loadUploads = () => {
    mobileApi
      .listMyUploads()
      .then(setFiles)
      .catch(() => {});
  };

  useEffect(() => {
    loadUploads();
  }, []);

  const handlePickAndUpload = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'image/*',
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ],
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];

      if (asset.size && asset.size > 5 * 1024 * 1024) {
        toast.error('File is too large. Maximum size is 5MB.');
        return;
      }

      setUploading(true);
      const uploaded = await mobileApi.uploadFile({
        uri: asset.uri,
        name: asset.name,
        type: asset.mimeType || 'application/octet-stream',
      });
      setFiles((prev) => [uploaded, ...prev]);
      toast.success(`${uploaded.originalName} uploaded!`);
    } catch (err) {
      toast.error((err as Error).message || 'Unable to upload file.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await mobileApi.deleteUpload(id);
      setFiles((prev) => prev.filter((f) => f.id !== id));
      toast.success('File deleted');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const formatBytes = (bytes: number) => {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <ImageBackground source={bgUpload} style={styles.bg} resizeMode="cover">
      <View style={styles.overlay} />
      <ScrollView contentContainerStyle={styles.container}>
        <Pressable style={styles.backBtn} onPress={onBack}>
          <Icon name="arrow-back" size={16} color={COLORS.white} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <View style={styles.panel}>
          <Text style={styles.title}>File Upload</Text>
          <Text style={styles.sub}>Upload your fitness documents and progress photos</Text>

          <Pressable
            style={styles.dropZone}
            onPress={handlePickAndUpload}
            disabled={uploading}
          >
            {uploading ? (
              <ActivityIndicator color={COLORS.accent} size="large" />
            ) : (
              <Icon name="cloud-upload" size={44} color={COLORS.accent} />
            )}
            <Text style={styles.dropTitle}>
              {uploading ? 'Uploading...' : 'Upload Files'}
            </Text>
            <Text style={styles.dropHint}>Tap to browse device files & photos</Text>

            <View style={styles.pillBox}>
              <Text style={styles.pillText}>Max size: 5MB</Text>
            </View>
            <View style={styles.pillBox}>
              <Text style={styles.pillText}>Accepted: image/*, .pdf, .doc, .docx</Text>
            </View>
          </Pressable>

          {files.length > 0 && (
            <View style={{ marginTop: 18 }}>
              <Text style={styles.listHeading}>Uploaded Files ({files.length})</Text>
              {files.map((f) => (
                <View key={f.id} style={styles.fileRow}>
                  <Icon
                    name={f.mimeType.startsWith('image/') ? 'image' : 'document-text'}
                    size={20}
                    color={COLORS.accent}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fileName} numberOfLines={1}>{f.originalName}</Text>
                    <Text style={styles.fileMeta}>{formatBytes(f.sizeBytes)}</Text>
                  </View>
                  <Pressable onPress={() => handleDelete(f.id)}>
                    <Icon name="trash" size={18} color={COLORS.danger} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: '#000' },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(6, 10, 18, 0.72)',
  },
  container: { padding: 16, paddingBottom: 32 },
  backBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 16,
  },
  backText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  panel: {
    backgroundColor: 'rgba(15, 19, 28, 0.85)',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  title: { color: COLORS.white, fontSize: 22, fontWeight: '800', textAlign: 'center', marginBottom: 4 },
  sub: { color: '#d0d6e0', fontSize: 12, textAlign: 'center', marginBottom: 18 },
  dropZone: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
  },
  dropTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700', marginTop: 10 },
  dropHint: { color: COLORS.muted, fontSize: 12, marginTop: 4, marginBottom: 14 },
  pillBox: {
    width: '100%',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 8,
    alignItems: 'center',
  },
  pillText: { color: COLORS.white, fontSize: 11, fontWeight: '600' },
  listHeading: { color: COLORS.white, fontSize: 14, fontWeight: '700', marginBottom: 10 },
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 10,
    borderRadius: 10,
    marginBottom: 8,
  },
  fileName: { color: COLORS.white, fontSize: 13, fontWeight: '600' },
  fileMeta: { color: COLORS.muted, fontSize: 11 },
});
