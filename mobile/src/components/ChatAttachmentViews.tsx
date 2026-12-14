import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import {
  Download,
  FileText,
  Film,
  Image as ImageIcon,
  X,
} from 'lucide-react-native';
import type { AppLanguage, ChatAttachmentKind, ChatAttachmentRecord } from '../types';
import { mobileApi } from '../services/apiClient';

export interface MobilePickedAttachment {
  uri: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  kind: ChatAttachmentKind;
  webFile?: File;
}

export interface MobilePendingAttachment {
  localId: string;
  fileName: string;
  sizeBytes: number;
  mimeType: string;
  kind: ChatAttachmentKind;
  previewUri?: string;
  status: 'uploading' | 'ready' | 'error';
  error?: string;
  uploaded?: ChatAttachmentRecord;
}

export const MOBILE_MAX_ATTACHMENTS_PER_MESSAGE = 5;

const MOBILE_ATTACHMENT_COPY: Record<
  AppLanguage,
  {
    sheetTitle: string;
    photo: string;
    photoSub: string;
    video: string;
    videoSub: string;
    file: string;
    fileSub: string;
    cancel: string;
    uploading: string;
    download: string;
    close: string;
    permissionDenied: string;
    maxFilesErr: string;
    openFailed: string;
    previewImage: string;
    previewVideo: string;
    previewFiles: (n: number) => string;
  }
> = {
  uz: {
    sheetTitle: 'Rasm, video yoki fayl biriktirish',
    photo: 'Rasm tanlash',
    photoSub: 'Galereyadan · 10 MB gacha',
    video: 'Video tanlash',
    videoSub: 'MP4, MOV, WebM · 25 MB gacha',
    file: 'Hujjat / Fayl tanlash',
    fileSub: 'PDF, Word, Excel, ZIP · 15 MB gacha',
    cancel: 'Bekor qilish',
    uploading: 'Yuklanmoqda...',
    download: 'Ochish / Yuklab olish',
    close: 'Yopish',
    permissionDenied: 'Galereyaga kirish ruxsati berilmadi.',
    maxFilesErr: 'Bitta xabarda ko‘pi bilan 5 ta fayl yuborish mumkin.',
    openFailed: 'Faylni ochib bo‘lmadi.',
    previewImage: '📷 Rasm',
    previewVideo: '🎬 Video',
    previewFiles: (n) => `📎 ${n} ta fayl`,
  },
  ru: {
    sheetTitle: 'Прикрепить фото, видео или файл',
    photo: 'Выбрать фото',
    photoSub: 'Из галереи · до 10 МБ',
    video: 'Выбрать видео',
    videoSub: 'MP4, MOV, WebM · до 25 МБ',
    file: 'Выбрать документ / файл',
    fileSub: 'PDF, Word, Excel, ZIP · до 15 МБ',
    cancel: 'Отмена',
    uploading: 'Загрузка...',
    download: 'Открыть / Скачать',
    close: 'Закрыть',
    permissionDenied: 'Нет доступа к галерее.',
    maxFilesErr: 'В одном сообщении можно отправить не более 5 файлов.',
    openFailed: 'Не удалось открыть файл.',
    previewImage: '📷 Фото',
    previewVideo: '🎬 Видео',
    previewFiles: (n) => `📎 ${n} файл(ов)`,
  },
  en: {
    sheetTitle: 'Attach photo, video, or file',
    photo: 'Choose Photo',
    photoSub: 'From gallery · up to 10 MB',
    video: 'Choose Video',
    videoSub: 'MP4, MOV, WebM · up to 25 MB',
    file: 'Choose Document / File',
    fileSub: 'PDF, Word, Excel, ZIP · up to 15 MB',
    cancel: 'Cancel',
    uploading: 'Uploading...',
    download: 'Open / Download',
    close: 'Close',
    permissionDenied: 'Media library permission was denied.',
    maxFilesErr: 'You can attach up to 5 files per message.',
    openFailed: 'Could not open file.',
    previewImage: '📷 Photo',
    previewVideo: '🎬 Video',
    previewFiles: (n) => `📎 ${n} attachments`,
  },
  kaa: {
    sheetTitle: 'Súwret, video yamasa fayl qosıw',
    photo: 'Súwret tańlaw',
    photoSub: 'Galereyadan · 10 MB shekem',
    video: 'Video tańlaw',
    videoSub: 'MP4, MOV, WebM · 25 MB shekem',
    file: 'Hújjet / Fayl tańlaw',
    fileSub: 'PDF, Word, Excel, ZIP · 15 MB shekem',
    cancel: 'Biykar qılıw',
    uploading: 'Júklenbekte...',
    download: 'Ashıw / Júklep alıw',
    close: 'Jabıw',
    permissionDenied: 'Galereyaǵa kiriw ruqsatı berilmedi.',
    maxFilesErr: 'Bir xabarda eń kóbi 5 fayl jiberiw múmkin.',
    openFailed: 'Fayldı ashıp bolmadı.',
    previewImage: '📷 Súwret',
    previewVideo: '🎬 Video',
    previewFiles: (n) => `📎 ${n} fayl`,
  },
};

export function getMobileAttachmentCopy(lang: AppLanguage) {
  return MOBILE_ATTACHMENT_COPY[lang] || MOBILE_ATTACHMENT_COPY.uz;
}

export function formatMobileFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatMobileAttachmentPreview(
  attachments: ChatAttachmentRecord[] | undefined,
  lang: AppLanguage
): string {
  if (!Array.isArray(attachments) || attachments.length === 0) return '';
  const c = getMobileAttachmentCopy(lang);
  if (attachments.length === 1) {
    const first = attachments[0];
    if (first.kind === 'image') return c.previewImage;
    if (first.kind === 'video') return c.previewVideo;
    return `📎 ${first.fileName}`;
  }
  return c.previewFiles(attachments.length);
}

interface MobileAttachmentPickerModalProps {
  visible: boolean;
  lang: AppLanguage;
  onClose: () => void;
  onPicked: (files: MobilePickedAttachment[]) => void;
  onError: (msg: string) => void;
}

export const MobileAttachmentPickerModal: React.FC<MobileAttachmentPickerModalProps> = ({
  visible,
  lang,
  onClose,
  onPicked,
  onError,
}) => {
  const c = getMobileAttachmentCopy(lang);

  const pickMedia = async (kind: 'image' | 'video') => {
    onClose();
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        onError(c.permissionDenied);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: kind === 'image' ? ['images'] : ['videos'],
        allowsMultipleSelection: kind === 'image',
        quality: 0.85,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) return;

      const picked: MobilePickedAttachment[] = result.assets.map((asset, idx) => {
        const fallbackExt = kind === 'image' ? '.jpg' : '.mp4';
        const fallbackMime = kind === 'image' ? 'image/jpeg' : 'video/mp4';
        const name = asset.fileName || `${kind}-${Date.now()}-${idx}${fallbackExt}`;
        return {
          uri: asset.uri,
          name,
          mimeType: asset.mimeType || fallbackMime,
          sizeBytes: asset.fileSize || 0,
          kind,
          webFile: (asset as unknown as { file?: File }).file,
        };
      });

      onPicked(picked);
    } catch (err: any) {
      onError(err?.message || c.openFailed);
    }
  };

  const pickDocument = async () => {
    onClose();
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'application/vnd.ms-powerpoint',
          'application/vnd.openxmlformats-officedocument.presentationml.presentation',
          'text/plain',
          'text/csv',
          'application/zip',
          'image/*',
          'video/*',
        ],
        multiple: true,
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) return;

      const picked: MobilePickedAttachment[] = result.assets.map((asset) => {
        const mime = asset.mimeType || 'application/octet-stream';
        const kind: ChatAttachmentKind = mime.startsWith('image/')
          ? 'image'
          : mime.startsWith('video/')
            ? 'video'
            : 'file';
        return {
          uri: asset.uri,
          name: asset.name || `document-${Date.now()}`,
          mimeType: mime,
          sizeBytes: asset.size || 0,
          kind,
          webFile: (asset as unknown as { file?: File }).file,
        };
      });

      onPicked(picked);
    } catch (err: any) {
      onError(err?.message || c.openFailed);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
        className="flex-1 bg-slate-900/50 justify-end"
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          className="bg-white rounded-t-3xl px-5 pt-4 pb-8 border-t border-slate-200 gap-2.5"
        >
          <View className="flex-row items-center justify-between mb-1">
            <Text className="text-sm font-extrabold text-slate-900">{c.sheetTitle}</Text>
            <Pressable
              onPress={onClose}
              className="w-10 h-10 rounded-xl bg-slate-100 items-center justify-center"
            >
              <X size={18} color="#475569" />
            </Pressable>
          </View>

          <Pressable
            onPress={() => pickMedia('image')}
            className="flex-row items-center gap-3 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 min-h-[56px]"
          >
            <View className="w-10 h-10 rounded-xl bg-emerald-600 items-center justify-center">
              <ImageIcon size={20} color="#ffffff" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-extrabold text-emerald-950">{c.photo}</Text>
              <Text className="text-xs font-semibold text-emerald-700">{c.photoSub}</Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => pickMedia('video')}
            className="flex-row items-center gap-3 p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 min-h-[56px]"
          >
            <View className="w-10 h-10 rounded-xl bg-indigo-600 items-center justify-center">
              <Film size={20} color="#ffffff" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-extrabold text-indigo-950">{c.video}</Text>
              <Text className="text-xs font-semibold text-indigo-700">{c.videoSub}</Text>
            </View>
          </Pressable>

          <Pressable
            onPress={pickDocument}
            className="flex-row items-center gap-3 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 min-h-[56px]"
          >
            <View className="w-10 h-10 rounded-xl bg-amber-600 items-center justify-center">
              <FileText size={20} color="#ffffff" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-extrabold text-amber-950">{c.file}</Text>
              <Text className="text-xs font-semibold text-amber-800">{c.fileSub}</Text>
            </View>
          </Pressable>

          <Pressable
            onPress={onClose}
            className="mt-1 h-12 rounded-2xl bg-slate-100 items-center justify-center"
          >
            <Text className="text-xs font-extrabold text-slate-700">{c.cancel}</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

interface MobilePendingAttachmentBarProps {
  items: MobilePendingAttachment[];
  lang: AppLanguage;
  onRemove: (localId: string) => void;
}

export const MobilePendingAttachmentBar: React.FC<MobilePendingAttachmentBarProps> = ({
  items,
  lang,
  onRemove,
}) => {
  if (items.length === 0) return null;
  const c = getMobileAttachmentCopy(lang);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingBottom: 8 }}
    >
      {items.map((item) => (
        <View
          key={item.localId}
          className={`flex-row items-center gap-2 rounded-xl border p-2 pr-8 max-w-[220px] ${
            item.status === 'error'
              ? 'bg-rose-50 border-rose-200'
              : 'bg-slate-50 border-slate-200'
          }`}
        >
          {item.kind === 'image' && item.previewUri ? (
            <Image
              source={{ uri: item.previewUri }}
              className="w-10 h-10 rounded-lg bg-slate-200"
              resizeMode="cover"
            />
          ) : item.kind === 'video' ? (
            <View className="w-10 h-10 rounded-lg bg-indigo-100 items-center justify-center">
              <Film size={18} color="#4338ca" />
            </View>
          ) : (
            <View className="w-10 h-10 rounded-lg bg-amber-100 items-center justify-center">
              <FileText size={18} color="#b45309" />
            </View>
          )}

          <View className="flex-1 min-w-0">
            <Text numberOfLines={1} className="text-xs font-bold text-slate-800">
              {item.fileName}
            </Text>
            <View className="flex-row items-center gap-1 mt-0.5">
              {item.status === 'uploading' ? (
                <>
                  <ActivityIndicator size="small" color="#4f46e5" />
                  <Text className="text-[10px] font-semibold text-indigo-700">{c.uploading}</Text>
                </>
              ) : item.status === 'error' ? (
                <Text numberOfLines={1} className="text-[10px] font-bold text-rose-700">
                  {item.error || c.openFailed}
                </Text>
              ) : (
                <Text className="text-[10px] font-semibold text-slate-500">
                  {formatMobileFileSize(item.sizeBytes)}
                </Text>
              )}
            </View>
          </View>

          <Pressable
            onPress={() => onRemove(item.localId)}
            className="w-6 h-6 rounded-full bg-white border border-slate-200 items-center justify-center absolute top-1.5 right-1.5"
          >
            <X size={13} color="#64748b" />
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
};

interface MobileMessageAttachmentsProps {
  attachments?: ChatAttachmentRecord[];
  isMine: boolean;
  lang: AppLanguage;
  onOpenImage: (url: string, attachment: ChatAttachmentRecord) => void;
  onError: (msg: string) => void;
}

export const MobileMessageAttachments: React.FC<MobileMessageAttachmentsProps> = ({
  attachments,
  isMine,
  lang,
  onOpenImage,
  onError,
}) => {
  const [openingId, setOpeningId] = useState<string | null>(null);
  if (!Array.isArray(attachments) || attachments.length === 0) return null;

  const c = getMobileAttachmentCopy(lang);
  const authHeaders = mobileApi.getAuthHeaders();

  const handleOpenFile = async (att: ChatAttachmentRecord) => {
    setOpeningId(att.id);
    try {
      const signed = await mobileApi.signChatAttachmentUrl(att.id);
      const targetUrl = mobileApi.resolveMediaUrl(
        signed.url.includes('?') ? `${signed.url}&download=1` : `${signed.url}?download=1`
      );
      await Linking.openURL(targetUrl);
    } catch (err: any) {
      onError(err?.message || c.openFailed);
    } finally {
      setOpeningId(null);
    }
  };

  return (
    <View className="gap-2 mb-1.5">
      {attachments.map((att) => {
        const mediaUrl = mobileApi.resolveMediaUrl(att.url);
        if (!mediaUrl) return null;

        if (att.kind === 'image') {
          return (
            <Pressable
              key={att.id}
              onPress={() => onOpenImage(mediaUrl, att)}
              className="overflow-hidden rounded-xl border border-black/10 bg-black/5"
            >
              <Image
                source={{ uri: mediaUrl, headers: authHeaders }}
                style={{ width: 220, height: 170 }}
                resizeMode="cover"
              />
            </Pressable>
          );
        }

        if (att.kind === 'video') {
          return (
            <View
              key={att.id}
              className="overflow-hidden rounded-xl border border-black/15 bg-black"
            >
              <Video
                source={{ uri: mediaUrl, headers: authHeaders }}
                style={{ width: 230, height: 155 }}
                useNativeControls
                resizeMode={ResizeMode.CONTAIN}
              />
              <View
                className={`flex-row items-center justify-between px-2.5 py-1.5 ${
                  isMine ? 'bg-orange-700/90' : 'bg-slate-100'
                }`}
              >
                <Text
                  numberOfLines={1}
                  className={`text-[11px] font-bold flex-1 mr-2 ${
                    isMine ? 'text-white' : 'text-slate-700'
                  }`}
                >
                  {att.fileName}
                </Text>
                <Text
                  className={`text-[10px] font-semibold ${
                    isMine ? 'text-orange-100' : 'text-slate-500'
                  }`}
                >
                  {formatMobileFileSize(att.sizeBytes)}
                </Text>
              </View>
            </View>
          );
        }

        return (
          <Pressable
            key={att.id}
            onPress={() => handleOpenFile(att)}
            disabled={openingId === att.id}
            className={`flex-row items-center gap-2.5 rounded-xl border px-3 py-2.5 min-w-[200px] min-h-[48px] ${
              isMine
                ? 'bg-white/20 border-white/25'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <View
              className={`w-9 h-9 rounded-xl items-center justify-center ${
                isMine ? 'bg-white/25' : 'bg-amber-100'
              }`}
            >
              <FileText size={18} color={isMine ? '#ffffff' : '#b45309'} />
            </View>
            <View className="flex-1 min-w-0">
              <Text
                numberOfLines={1}
                className={`text-xs font-extrabold ${isMine ? 'text-white' : 'text-slate-800'}`}
              >
                {att.fileName}
              </Text>
              <Text
                className={`text-[10px] font-semibold mt-0.5 ${
                  isMine ? 'text-orange-100' : 'text-slate-500'
                }`}
              >
                {formatMobileFileSize(att.sizeBytes)}
              </Text>
            </View>
            {openingId === att.id ? (
              <ActivityIndicator size="small" color={isMine ? '#ffffff' : '#4f46e5'} />
            ) : (
              <Download size={16} color={isMine ? '#ffffff' : '#4f46e5'} />
            )}
          </Pressable>
        );
      })}
    </View>
  );
};

interface MobileImageLightboxModalProps {
  image: { url: string; attachment: ChatAttachmentRecord } | null;
  lang: AppLanguage;
  onClose: () => void;
}

export const MobileImageLightboxModal: React.FC<MobileImageLightboxModalProps> = ({
  image,
  lang,
  onClose,
}) => {
  if (!image) return null;
  const c = getMobileAttachmentCopy(lang);
  const authHeaders = mobileApi.getAuthHeaders();

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-slate-950/95 justify-between px-4 py-10">
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-1 min-w-0">
            <Text numberOfLines={1} className="text-sm font-extrabold text-white">
              {image.attachment.fileName}
            </Text>
            <Text className="text-xs font-semibold text-slate-300">
              {formatMobileFileSize(image.attachment.sizeBytes)}
            </Text>
          </View>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={c.close}
            className="w-11 h-11 rounded-xl bg-white/15 items-center justify-center"
          >
            <X size={20} color="#ffffff" />
          </Pressable>
        </View>

        <View className="flex-1 items-center justify-center my-4">
          <Image
            source={{ uri: image.url, headers: authHeaders }}
            style={{ width: '100%', height: '100%' }}
            resizeMode="contain"
          />
        </View>
      </View>
    </Modal>
  );
};
