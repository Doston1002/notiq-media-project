import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { ArrowLeft, Heart, ShoppingBag, Sparkles, Zap } from 'lucide-react-native';
import { CompanionSpecies, MobileTabKey, UserProgress, VirtualPetState } from '../types';
import { DEFAULT_VIRTUAL_PET } from '../services/storageService';
import { useMobileLang } from '../i18n';

interface VirtualCompanionScreenProps {
  progress: UserProgress;
  onUpdateProgress: (next: UserProgress) => void;
  onNavigate: (tab: MobileTabKey) => void;
}

const SPECIES_LIST: { key: CompanionSpecies; emoji: string; label: string }[] = [
  { key: 'lion', emoji: '🦁', label: 'Shercha' },
  { key: 'owl', emoji: '🦉', label: 'Boyqush' },
  { key: 'bunny', emoji: '🐰', label: 'Quyoncha' },
  { key: 'puppy', emoji: '🐶', label: 'Kuchukcha' },
];

const SHOP_ITEMS = [
  { id: 'crown', slot: 'hat', emoji: '👑', name: 'Oltin toj', cost: 10 },
  { id: 'cap', slot: 'hat', emoji: '🧢', name: 'Sport kepka', cost: 6 },
  { id: 'wizard', slot: 'hat', emoji: '🎩', name: 'Sehrgar shlyapasi', cost: 14 },
  { id: 'glasses', slot: 'acc', emoji: '🕶️', name: 'Ajoyib ko‘zoynak', cost: 8 },
  { id: 'medal', slot: 'acc', emoji: '🏅', name: 'Notiq medali', cost: 12 },
  { id: 'scarf', slot: 'acc', emoji: '🧣', name: 'Issiq sharf', cost: 7 },
] as const;

export const VirtualCompanionScreen: React.FC<VirtualCompanionScreenProps> = ({
  progress,
  onUpdateProgress,
  onNavigate,
}) => {
  const { dict } = useMobileLang();
  const pet: VirtualPetState = progress.virtualPet || DEFAULT_VIRTUAL_PET;
  const [nameInput, setNameInput] = useState(pet.petName);
  const [toast, setToast] = useState<string | null>(null);

  const availableStars = Math.max(0, progress.stars - (pet.starsSpent || 0));
  const currentSpecies =
    SPECIES_LIST.find((s) => s.key === pet.species) || SPECIES_LIST[0];
  const equippedHat = SHOP_ITEMS.find((i) => i.id === pet.equippedHatId);
  const equippedAcc = SHOP_ITEMS.find((i) => i.id === pet.equippedAccessoryId);

  const savePet = (nextPet: VirtualPetState, message?: string) => {
    onUpdateProgress({ ...progress, virtualPet: nextPet });
    if (message) {
      setToast(message);
      setTimeout(() => setToast(null), 2200);
    }
  };

  const handleAction = (kind: 'feed' | 'play') => {
    savePet(
      {
        ...pet,
        happiness: Math.min(100, pet.happiness + (kind === 'play' ? 12 : 6)),
        energy: Math.min(100, pet.energy + (kind === 'feed' ? 14 : -4)),
        xp: pet.xp + 10,
        lastFedAt: new Date().toISOString(),
      },
      kind === 'feed' ? `${pet.petName} mazza qilib ovqatlandi! 🍎` : `${pet.petName} juda xursand! 🎾`
    );
  };

  const handleBuyOrEquip = (item: (typeof SHOP_ITEMS)[number]) => {
    const owned = pet.ownedItemIds.includes(item.id);
    if (!owned) {
      if (availableStars < item.cost) {
        setToast(`Yulduzchalar yetarli emas (${item.cost} ⭐ kerak)`);
        setTimeout(() => setToast(null), 2200);
        return;
      }
      savePet(
        {
          ...pet,
          starsSpent: (pet.starsSpent || 0) + item.cost,
          ownedItemIds: [...pet.ownedItemIds, item.id],
          equippedHatId: item.slot === 'hat' ? item.id : pet.equippedHatId,
          equippedAccessoryId: item.slot === 'acc' ? item.id : pet.equippedAccessoryId,
        },
        `${item.name} sotib olindi va kiyildi! 🎉`
      );
      return;
    }

    savePet(
      {
        ...pet,
        equippedHatId:
          item.slot === 'hat'
            ? pet.equippedHatId === item.id
              ? undefined
              : item.id
            : pet.equippedHatId,
        equippedAccessoryId:
          item.slot === 'acc'
            ? pet.equippedAccessoryId === item.id
              ? undefined
              : item.id
            : pet.equippedAccessoryId,
      },
      `${item.name} yangilandi`
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#FFFDF7' }}
      contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2.5">
          <Pressable
            onPress={() => onNavigate('home')}
            className="w-10 h-10 rounded-xl bg-white border border-slate-200 items-center justify-center"
          >
            <ArrowLeft size={18} color="#334155" />
          </Pressable>
          <View>
            <Text className="text-lg font-extrabold text-slate-900">{dict.modules.dost}</Text>
            <Text className="text-xs text-slate-500">Yulduzchalar do‘koni va virtual do‘st</Text>
          </View>
        </View>

        <View className="px-3 h-10 rounded-xl bg-amber-100 border border-amber-300 flex-row items-center gap-1.5">
          <Sparkles size={14} color="#b45309" />
          <Text
            style={{ fontVariant: ['tabular-nums'] }}
            className="text-sm font-extrabold text-amber-900"
          >
            {availableStars}
          </Text>
        </View>
      </View>

      {toast ? (
        <View className="bg-emerald-50 border border-emerald-200 rounded-2xl px-3.5 py-2.5">
          <Text className="text-xs font-extrabold text-emerald-800 text-center">{toast}</Text>
        </View>
      ) : null}

      {/* Pet Stage */}
      <View className="bg-white border border-amber-200 rounded-3xl p-5 items-center gap-3">
        <View className="w-32 h-32 rounded-full bg-amber-50 border-2 border-amber-200 items-center justify-center relative">
          {equippedHat ? (
            <Text className="text-3xl absolute -top-3">{equippedHat.emoji}</Text>
          ) : null}
          <Text className="text-6xl">{currentSpecies.emoji}</Text>
          {equippedAcc ? (
            <Text className="text-2xl absolute -bottom-1 right-2">{equippedAcc.emoji}</Text>
          ) : null}
        </View>

        <Text className="text-xl font-extrabold text-slate-900">{pet.petName}</Text>

        {/* Stats */}
        <View className="flex-row gap-3 w-full">
          <View className="flex-1 bg-rose-50 border border-rose-200 rounded-2xl p-3 items-center">
            <Heart size={16} color="#e11d48" />
            <Text
              style={{ fontVariant: ['tabular-nums'] }}
              className="text-sm font-extrabold text-rose-900 mt-1"
            >
              {pet.happiness}%
            </Text>
            <Text className="text-[10px] font-bold text-rose-700">Kayfiyat</Text>
          </View>
          <View className="flex-1 bg-emerald-50 border border-emerald-200 rounded-2xl p-3 items-center">
            <Zap size={16} color="#059669" />
            <Text
              style={{ fontVariant: ['tabular-nums'] }}
              className="text-sm font-extrabold text-emerald-900 mt-1"
            >
              {pet.energy}%
            </Text>
            <Text className="text-[10px] font-bold text-emerald-700">Quvvat</Text>
          </View>
        </View>

        {/* Feed & Play */}
        <View className="flex-row gap-2.5 w-full">
          <Pressable
            onPress={() => handleAction('feed')}
            className="flex-1 h-11 rounded-2xl bg-emerald-600 items-center justify-center"
          >
            <Text className="text-xs font-extrabold text-white">🍎 Ovqatlantirish</Text>
          </Pressable>
          <Pressable
            onPress={() => handleAction('play')}
            className="flex-1 h-11 rounded-2xl bg-orange-600 items-center justify-center"
          >
            <Text className="text-xs font-extrabold text-white">🎾 O‘ynash</Text>
          </Pressable>
        </View>
      </View>

      {/* Choose Species & Rename */}
      <View className="bg-white border border-slate-200 rounded-3xl p-4 gap-3">
        <Text className="text-xs font-extrabold text-slate-600">DO‘ST TURINI TANLANG</Text>
        <View className="flex-row gap-2">
          {SPECIES_LIST.map((sp) => {
            const active = pet.species === sp.key;
            return (
              <Pressable
                key={sp.key}
                onPress={() => savePet({ ...pet, species: sp.key })}
                className={`flex-1 py-2.5 rounded-2xl border items-center ${
                  active ? 'bg-amber-50 border-amber-400' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <Text className="text-2xl">{sp.emoji}</Text>
                <Text className="text-[10px] font-extrabold text-slate-700 mt-1">{sp.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <View className="flex-row gap-2">
          <TextInput
            value={nameInput}
            onChangeText={setNameInput}
            placeholder="Do‘st nomi..."
            placeholderTextColor="#94a3b8"
            className="flex-1 h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900"
          />
          <Pressable
            onPress={() => nameInput.trim() && savePet({ ...pet, petName: nameInput.trim() }, 'Nom saqlandi!')}
            className="h-11 px-4 rounded-xl bg-slate-900 items-center justify-center"
          >
            <Text className="text-xs font-extrabold text-white">{dict.save}</Text>
          </Pressable>
        </View>
      </View>

      {/* Star Shop */}
      <View className="bg-white border border-amber-200 rounded-3xl p-4 gap-3">
        <View className="flex-row items-center gap-2">
          <ShoppingBag size={16} color="#d97706" />
          <Text className="text-sm font-extrabold text-slate-900">Yulduzchalar do‘koni</Text>
        </View>
        <View className="flex-row flex-wrap gap-2.5">
          {SHOP_ITEMS.map((item) => {
            const owned = pet.ownedItemIds.includes(item.id);
            const equipped =
              pet.equippedHatId === item.id || pet.equippedAccessoryId === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => handleBuyOrEquip(item)}
                style={{ width: '48%' }}
                className={`rounded-2xl p-3 border items-center gap-1 ${
                  equipped
                    ? 'bg-emerald-50 border-emerald-400'
                    : owned
                      ? 'bg-amber-50 border-amber-200'
                      : 'bg-slate-50 border-slate-200'
                }`}
              >
                <Text className="text-3xl">{item.emoji}</Text>
                <Text className="text-xs font-extrabold text-slate-900 text-center">
                  {item.name}
                </Text>
                <Text className="text-[11px] font-extrabold text-amber-700">
                  {equipped ? 'Kiyilgan ✓' : owned ? 'Kiyish' : `${item.cost} ⭐`}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
};
