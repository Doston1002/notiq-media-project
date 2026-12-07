'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Star,
  Heart,
  Zap,
  ShoppingBag,
  Sparkles,
  Check,
  Edit3,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CompanionSpecies, UserProgress, VirtualPetState } from '../types';
import { useAppLanguage } from '../i18n';
import type { AppLanguage } from '../i18n/types';
import {
  COMPANION_SHOP_ITEMS,
  COMPANION_SPECIES,
  CompanionShopItem,
  ShopItemCategory,
} from '../data/companionShopData';

interface VirtualCompanionViewProps {
  progress: UserProgress;
  onBack: () => void;
  onUpdatePet: (pet: VirtualPetState) => void;
}

const COPY: Record<
  AppLanguage,
  {
    title: string;
    subtitle: string;
    balanceLabel: string;
    levelLabel: string;
    happiness: string;
    energy: string;
    petBtn: string;
    chooseFriend: string;
    shopTitle: string;
    tabs: Record<ShopItemCategory, string>;
    buy: string;
    equip: string;
    equipped: string;
    feed: string;
    notEnoughStars: string;
    renamePlaceholder: string;
    saveName: string;
  }
> = {
  uz: {
    title: 'Virtual do‘st va Yulduzchalar do‘koni',
    subtitle: 'Mashqlardan topgan yulduzchalaringiz bilan do‘stingizni bezang va boqing!',
    balanceLabel: 'Mavjud yulduzchalar',
    levelLabel: 'Daraja',
    happiness: 'Kayfiyat',
    energy: 'Quvvat',
    petBtn: 'Erkalash (+5 ❤️)',
    chooseFriend: 'Do‘stni tanlash',
    shopTitle: 'Yulduzchalar do‘koni',
    tabs: {
      hat: 'Bosh kiyim',
      accessory: 'Aksessuar',
      background: 'Xona foni',
      treat: 'Taomlar',
    },
    buy: 'Sotib olish',
    equip: 'Kiyish',
    equipped: 'Kiyilgan',
    feed: 'Ovqatlantirish',
    notEnoughStars: 'Yulduzcha yetarli emas — mashq bajarib yig‘ing!',
    renamePlaceholder: 'Do‘stingiz ismi...',
    saveName: 'Saqlash',
  },
  ru: {
    title: 'Виртуальный друг и Магазин звёзд',
    subtitle: 'Тратьте заработанные звёздочки на подарки, наряды и угощения для друга!',
    balanceLabel: 'Доступно звёзд',
    levelLabel: 'Уровень',
    happiness: 'Настроение',
    energy: 'Энергия',
    petBtn: 'Погладить (+5 ❤️)',
    chooseFriend: 'Выбрать друга',
    shopTitle: 'Магазин звёзд',
    tabs: {
      hat: 'Головные уборы',
      accessory: 'Аксессуары',
      background: 'Фоны комнаты',
      treat: 'Угощения',
    },
    buy: 'Купить',
    equip: 'Надеть',
    equipped: 'Надето',
    feed: 'Покормить',
    notEnoughStars: 'Недостаточно звёзд — пройдите ещё упражнения!',
    renamePlaceholder: 'Имя друга...',
    saveName: 'Сохранить',
  },
  en: {
    title: 'Virtual Companion & Star Shop',
    subtitle: 'Spend stars earned from speech practice on outfits, rooms, and treats!',
    balanceLabel: 'Available Stars',
    levelLabel: 'Level',
    happiness: 'Happiness',
    energy: 'Energy',
    petBtn: 'Cheer (+5 ❤️)',
    chooseFriend: 'Choose Friend',
    shopTitle: 'Star Reward Shop',
    tabs: {
      hat: 'Hats',
      accessory: 'Accessories',
      background: 'Rooms',
      treat: 'Treats',
    },
    buy: 'Buy',
    equip: 'Equip',
    equipped: 'Equipped',
    feed: 'Feed',
    notEnoughStars: 'Not enough stars yet — complete more practice!',
    renamePlaceholder: 'Companion name...',
    saveName: 'Save',
  },
  kaa: {
    title: 'Виртуал дос ҳәм Жулдызшалар дүканы',
    subtitle: 'Шынығыўлардан тапқан жулдызшаларыңыз бенен достыңызды безең ҳәм азықландырың!',
    balanceLabel: 'Бар жулдызшалар',
    levelLabel: 'Дәреже',
    happiness: 'Кейпият',
    energy: 'Қуўат',
    petBtn: 'Еркелетиў (+5 ❤️)',
    chooseFriend: 'Дос сайлаў',
    shopTitle: 'Жулдызшалар дүканы',
    tabs: {
      hat: 'Бас кийим',
      accessory: 'Аксессуар',
      background: 'Бөлме фоны',
      treat: 'Тағамлар',
    },
    buy: 'Сатып алыў',
    equip: 'Кийиў',
    equipped: 'Кийилген',
    feed: 'Азықландырыў',
    notEnoughStars: 'Жулдызша жеткиликсиз — шынығыў ислеп жыйнаң!',
    renamePlaceholder: 'Достыңыздың аты...',
    saveName: 'Сақлаў',
  },
};

function createDefaultPet(lang: AppLanguage): VirtualPetState {
  return {
    species: 'lion',
    petName: COMPANION_SPECIES[0].names[lang] || 'Shercha Notiq',
    happiness: 80,
    energy: 75,
    xp: 20,
    starsSpent: 0,
    ownedItemIds: ['bg-meadow'],
    equippedBackgroundId: 'bg-meadow',
  };
}

export const VirtualCompanionView: React.FC<VirtualCompanionViewProps> = ({
  progress,
  onBack,
  onUpdatePet,
}) => {
  const { lang } = useAppLanguage();
  const copy = COPY[lang] || COPY.uz;

  const pet: VirtualPetState = useMemo(
    () => progress.virtualPet || createDefaultPet(lang),
    [progress.virtualPet, lang]
  );

  const speciesMeta = useMemo(
    () => COMPANION_SPECIES.find((s) => s.id === pet.species) || COMPANION_SPECIES[0],
    [pet.species]
  );

  const [shopTab, setShopTab] = useState<ShopItemCategory>('hat');
  const [speechBubble, setSpeechBubble] = useState<string>(
    () => speciesMeta.cheers[lang]?.[0] || speciesMeta.cheers.uz[0]
  );
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(pet.petName);
  const [shopNotice, setShopNotice] = useState<string | null>(null);
  const [bounceAnim, setBounceAnim] = useState(false);

  const availableStars = Math.max(0, (progress.stars || 0) - (pet.starsSpent || 0));
  const petLevel = Math.min(10, Math.floor((pet.xp || 0) / 50) + 1);

  const activeBg =
    COMPANION_SHOP_ITEMS.find((i) => i.id === pet.equippedBackgroundId)?.bgGradient ||
    'from-emerald-100 via-lime-50 to-amber-100';
  const activeHat = COMPANION_SHOP_ITEMS.find((i) => i.id === pet.equippedHatId);
  const activeAccessory = COMPANION_SHOP_ITEMS.find((i) => i.id === pet.equippedAccessoryId);
  const isDarkBg = pet.equippedBackgroundId === 'bg-space';

  const triggerBounce = (msg: string) => {
    setSpeechBubble(msg);
    setBounceAnim(true);
    window.setTimeout(() => setBounceAnim(false), 600);
  };

  const handleSelectSpecies = (speciesId: CompanionSpecies) => {
    const nextMeta = COMPANION_SPECIES.find((s) => s.id === speciesId) || COMPANION_SPECIES[0];
    onUpdatePet({
      ...pet,
      species: speciesId,
      petName: nextMeta.names[lang] || nextMeta.names.uz,
    });
    setDraftName(nextMeta.names[lang] || nextMeta.names.uz);
    triggerBounce(nextMeta.cheers[lang]?.[0] || nextMeta.cheers.uz[0]);
  };

  const handleCheerPet = () => {
    const cheers = speciesMeta.cheers[lang] || speciesMeta.cheers.uz;
    const msg = cheers[Math.floor(Math.random() * cheers.length)];
    onUpdatePet({
      ...pet,
      happiness: Math.min(100, pet.happiness + 5),
      xp: pet.xp + 5,
    });
    triggerBounce(msg);
  };

  const handleSavePetName = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draftName.trim().slice(0, 28);
    if (clean) {
      onUpdatePet({ ...pet, petName: clean });
    }
    setEditingName(false);
  };

  const handleShopItemClick = (item: CompanionShopItem) => {
    setShopNotice(null);

    if (item.category === 'treat') {
      if (availableStars < item.price) {
        setShopNotice(copy.notEnoughStars);
        return;
      }
      confetti({ particleCount: 35, spread: 50, origin: { y: 0.6 } });
      onUpdatePet({
        ...pet,
        starsSpent: (pet.starsSpent || 0) + item.price,
        energy: Math.min(100, pet.energy + (item.energyBoost || 15)),
        happiness: Math.min(100, pet.happiness + (item.happinessBoost || 15)),
        xp: pet.xp + 15,
        lastFedAt: new Date().toISOString(),
      });
      triggerBounce(`${item.emoji} ${item.names[lang]}! +15 XP`);
      return;
    }

    const isOwned = (pet.ownedItemIds || []).includes(item.id) || item.price === 0;
    if (!isOwned) {
      if (availableStars < item.price) {
        setShopNotice(copy.notEnoughStars);
        return;
      }
      confetti({ particleCount: 45, spread: 55, origin: { y: 0.65 } });
      const nextOwned = Array.from(new Set([...(pet.ownedItemIds || []), item.id]));
      onUpdatePet({
        ...pet,
        starsSpent: (pet.starsSpent || 0) + item.price,
        ownedItemIds: nextOwned,
        xp: pet.xp + 20,
        ...(item.category === 'hat' ? { equippedHatId: item.id } : {}),
        ...(item.category === 'accessory' ? { equippedAccessoryId: item.id } : {}),
        ...(item.category === 'background' ? { equippedBackgroundId: item.id } : {}),
      });
      triggerBounce(`${item.emoji} ${item.names[lang]}!`);
      return;
    }

    // Equip / unequip owned item
    if (item.category === 'hat') {
      onUpdatePet({
        ...pet,
        equippedHatId: pet.equippedHatId === item.id ? undefined : item.id,
      });
    } else if (item.category === 'accessory') {
      onUpdatePet({
        ...pet,
        equippedAccessoryId: pet.equippedAccessoryId === item.id ? undefined : item.id,
      });
    } else if (item.category === 'background') {
      onUpdatePet({ ...pet, equippedBackgroundId: item.id });
    }
  };

  const filteredItems = COMPANION_SHOP_ITEMS.filter((i) => i.category === shopTab);

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-5 py-5 sm:py-7 space-y-5">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-amber-200/80 p-4 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-800 shrink-0 cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-display font-black text-xl sm:text-2xl text-slate-900">
              {copy.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{copy.subtitle}</p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 shrink-0">
          <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
          <div>
            <span className="text-[10px] font-bold text-amber-800 block leading-none">
              {copy.balanceLabel}
            </span>
            <span className="text-lg font-black text-amber-950 tabular-nums">
              {availableStars}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Companion Stage */}
        <div className="lg:col-span-6 space-y-4">
          <div
            className={`relative rounded-3xl border border-slate-200 bg-gradient-to-b ${activeBg} p-6 flex flex-col items-center justify-between min-h-[360px] shadow-xs overflow-hidden`}
          >
            {/* Top Level + Name */}
            <div className="w-full flex items-center justify-between gap-2">
              {editingName ? (
                <form onSubmit={handleSavePetName} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder={copy.renamePlaceholder}
                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-900 w-36"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-bold cursor-pointer"
                  >
                    {copy.saveName}
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(pet.petName);
                    setEditingName(true);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                    isDarkBg
                      ? 'bg-white/15 text-white hover:bg-white/25'
                      : 'bg-white/85 text-slate-900 hover:bg-white'
                  }`}
                >
                  <span>{pet.petName}</span>
                  <Edit3 className="w-3 h-3 opacity-70" />
                </button>
              )}

              <span className="px-3 py-1 rounded-xl bg-amber-500 text-white text-xs font-black tabular-nums shadow-xs">
                {copy.levelLabel} {petLevel}
              </span>
            </div>

            {/* Speech Bubble */}
            <div className="bg-white/95 border border-slate-200 rounded-2xl px-4 py-2 text-xs font-extrabold text-slate-800 shadow-xs text-center max-w-xs mt-2">
              {speechBubble}
            </div>

            {/* Illustrated Companion Character with Equipped Items */}
            <div
              className={`relative my-3 transition-transform duration-300 ${
                bounceAnim ? 'scale-110 -translate-y-2' : 'scale-100'
              }`}
            >
              {activeHat && (
                <div className="text-4xl text-center -mb-5 relative z-10 select-none">
                  {activeHat.emoji}
                </div>
              )}

              <div
                className="w-36 h-36 rounded-full border-4 border-white shadow-lg flex items-center justify-center relative"
                style={{ backgroundColor: speciesMeta.bellyColor }}
              >
                <span className="text-7xl select-none">{speciesMeta.emoji}</span>
                {activeAccessory && (
                  <span className="absolute -bottom-2 -right-2 text-3xl bg-white rounded-full p-1 shadow-md select-none">
                    {activeAccessory.emoji}
                  </span>
                )}
              </div>
            </div>

            {/* Stats Bars + Cheer Button */}
            <div className="w-full bg-white/95 backdrop-blur-xs rounded-2xl border border-slate-200 p-3.5 space-y-2.5">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center justify-between font-bold text-slate-700">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                      {copy.happiness}
                    </span>
                    <span className="tabular-nums">{pet.happiness}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-rose-500 transition-all"
                      style={{ width: `${pet.happiness}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between font-bold text-slate-700">
                    <span className="inline-flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      {copy.energy}
                    </span>
                    <span className="tabular-nums">{pet.energy}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-amber-500 transition-all"
                      style={{ width: `${pet.energy}%` }}
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheerPet}
                className="w-full py-2 min-h-[38px] rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-extrabold cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{copy.petBtn}</span>
              </button>
            </div>
          </div>

          {/* Species Switcher */}
          <div className="bg-white rounded-3xl border border-slate-200 p-4 space-y-2.5">
            <span className="text-xs font-extrabold text-slate-700 block">
              {copy.chooseFriend}
            </span>
            <div className="grid grid-cols-4 gap-2">
              {COMPANION_SPECIES.map((sp) => {
                const isSelected = sp.id === pet.species;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => handleSelectSpecies(sp.id)}
                    className={`p-2.5 rounded-2xl border text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-50 border-amber-400 shadow-xs'
                        : 'bg-slate-50 border-slate-200 hover:bg-amber-50/50'
                    }`}
                  >
                    <div className="text-2xl">{sp.emoji}</div>
                    <div className="text-[11px] font-bold text-slate-800 truncate mt-1">
                      {sp.names[lang].split(' ')[0]}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Star Reward Shop */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-black text-lg text-slate-900 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-amber-600" />
              <span>{copy.shopTitle}</span>
            </h2>
          </div>

          {/* Category Tabs */}
          <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-2xl border border-slate-200">
            {(['hat', 'accessory', 'background', 'treat'] as ShopItemCategory[]).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setShopTab(cat);
                    setShopNotice(null);
                  }}
                  className={`py-2 px-1.5 rounded-xl text-[11px] font-extrabold cursor-pointer transition-all truncate ${
                    shopTab === cat
                      ? 'bg-white text-amber-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {copy.tabs[cat]}
                </button>
              )
            )}
          </div>

          {shopNotice && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
              {shopNotice}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            {filteredItems.map((item) => {
              const isTreat = item.category === 'treat';
              const isOwned =
                !isTreat && ((pet.ownedItemIds || []).includes(item.id) || item.price === 0);
              const isEquipped =
                pet.equippedHatId === item.id ||
                pet.equippedAccessoryId === item.id ||
                pet.equippedBackgroundId === item.id;

              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 transition-all ${
                    isEquipped
                      ? 'bg-amber-50 border-amber-400'
                      : 'bg-slate-50/70 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-3xl">{item.emoji}</span>
                    {isEquipped ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-lg">
                        <Check className="w-3 h-3" />
                        {copy.equipped}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-black text-amber-800 tabular-nums">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                        {item.price}
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-extrabold text-slate-900">
                      {item.names[lang]}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleShopItemClick(item)}
                    className={`w-full py-2 min-h-[36px] rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                      isEquipped
                        ? 'bg-white border border-amber-300 text-amber-800 hover:bg-amber-100'
                        : isOwned
                        ? 'bg-slate-900 hover:bg-slate-800 text-white'
                        : 'bg-amber-500 hover:bg-amber-600 text-white'
                    }`}
                  >
                    {isTreat
                      ? `${copy.feed} (${item.price} ⭐)`
                      : isEquipped
                      ? copy.equipped
                      : isOwned
                      ? copy.equip
                      : `${copy.buy} (${item.price} ⭐)`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
