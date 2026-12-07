'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { ViewMode, ResourceItem, UserRole } from '../types';
import { 
  BookOpen, 
  ArrowLeft, 
  Search, 
  ExternalLink,
  Volume2,
  X,
  RotateCcw,
} from 'lucide-react';
import { audioManager } from '../utils/audio';
import { useAppLanguage } from '../i18n';
import { getTargetSoundsMeta } from '../data/contentRegistry';

interface ResourceLibraryViewProps {
  resources: ResourceItem[];
  onNavigate: (view: ViewMode) => void;
  currentUserRole?: UserRole;
}

export const ResourceLibraryView: React.FC<ResourceLibraryViewProps> = ({
  resources,
  onNavigate,
}) => {
  const { lang, option, t } = useAppLanguage();
  const targetSounds = useMemo(() => getTargetSoundsMeta(lang), [lang]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [selectedSound, setSelectedSound] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [previewItem, setPreviewItem] = useState<ResourceItem | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  useEffect(() => {
    audioManager.stopSpeaking();
    setIsPlayingAudio(false);
    setSelectedCategory('all');
    setSelectedGrade('all');
    setSelectedSound('all');
    setSelectedDifficulty('all');
    setSearchQuery('');
    setPreviewItem(null);
  }, [lang]);

  const categories = useMemo(
    () => [
      { key: 'all', label: t('library.allCategories') },
      { key: 'talaffuz', label: t('library.categories.talaffuz') },
      { key: 'tovushlar', label: t('library.categories.tovushlar') },
      { key: 'lugat', label: t('library.categories.lugat') },
      { key: 'gap_tuzish', label: t('library.categories.gap_tuzish') },
      { key: 'hikoyalar', label: t('library.categories.hikoyalar') },
      { key: 'tinglab_tushunish', label: t('library.categories.tinglab_tushunish') },
      { key: 'rasm_asosida', label: t('library.categories.rasm_asosida') },
      { key: 'oyinli', label: t('library.categories.oyinli') },
    ],
    [t]
  );

  const gradeOptions = useMemo(
    () => [
      { key: 'all', label: t('library.allGrades') },
      { key: '1-sinf', label: t('common.grade1') },
      { key: '2-sinf', label: t('common.grade2') },
      { key: '3-sinf', label: t('common.grade3') },
      { key: '4-sinf', label: t('common.grade4') },
    ],
    [t]
  );

  const formatGrade = (gradeKey: string) =>
    gradeOptions.find((g) => g.key === gradeKey)?.label || gradeKey;

  const hasActiveFilters = 
    selectedCategory !== 'all' || 
    selectedGrade !== 'all' || 
    selectedSound !== 'all' || 
    selectedDifficulty !== 'all' || 
    searchQuery.trim().length > 0;

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSelectedGrade('all');
    setSelectedSound('all');
    setSelectedDifficulty('all');
    setSearchQuery('');
  };

  const filteredResources = resources.filter((res) => {
    if (selectedCategory !== 'all' && res.category !== selectedCategory) return false;
    if (selectedGrade !== 'all' && res.grade !== selectedGrade) return false;
    if (selectedSound !== 'all' && res.targetSound !== selectedSound) return false;
    if (selectedDifficulty !== 'all' && res.difficulty !== selectedDifficulty) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = res.title.toLowerCase().includes(q);
      const matchDesc = res.description.toLowerCase().includes(q);
      const matchTag = res.tags.some((t) => t.toLowerCase().includes(q));
      if (!matchTitle && !matchDesc && !matchTag) return false;
    }
    return true;
  });

  const handleLaunch = (res: ResourceItem) => {
    audioManager.stopSpeaking();
    if (res.category === 'talaffuz') {
      onNavigate('talaffuz');
    } else if (res.category === 'hikoyalar') {
      onNavigate('hikoyachalar');
    } else if (res.category === 'tovushlar') {
      onNavigate('tovush');
    } else if (res.category === 'lugat') {
      onNavigate('rasm');
    } else if (res.category === 'gap_tuzish') {
      onNavigate('gap');
    } else if (res.category === 'tinglab_tushunish') {
      onNavigate('tovush');
    } else if (res.category === 'rasm_asosida') {
      onNavigate('hikoya');
    } else if (res.category === 'oyinli') {
      onNavigate('soz');
    } else {
      onNavigate('talaffuz');
    }
  };

  const handlePlayPreviewAudio = (text: string) => {
    if (isPlayingAudio) {
      audioManager.stopSpeaking();
      setIsPlayingAudio(false);
      return;
    }
    setIsPlayingAudio(true);
    audioManager.speakUzbekWithProfile(
      text,
      { lang, locale: option.locale, intonation: 'instruction', rate: 0.86 },
      { onEnd: () => setIsPlayingAudio(false) }
    );
  };

  const getDifficultyBadge = (diff: string) => {
    switch (diff) {
      case 'boshlangich':
        return { text: t('common.easy'), bg: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
      case 'orta':
        return { text: t('common.medium'), bg: 'bg-amber-50 text-amber-800 border-amber-200' };
      case 'yuqori':
        return { text: t('common.hard'), bg: 'bg-rose-50 text-rose-800 border-rose-200' };
      default:
        return { text: diff, bg: 'bg-slate-50 text-slate-800 border-slate-200' };
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-3xl border border-amber-100 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('home')}
            className="p-2.5 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-800 transition-colors cursor-pointer"
            title={t('common.backHome')}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">🏛️</span>
              <h1 className="font-display font-black text-xl sm:text-2xl text-slate-800">
                {t('library.title')}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              {t('library.subtitle')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="text-xs text-slate-600 font-bold bg-amber-50 px-3.5 py-2 rounded-xl border border-amber-200">
            {t('library.itemsCount', { count: filteredResources.length })}
          </div>
        </div>
      </div>

      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="input-resource-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('library.searchPlaceholder')}
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              {t('library.allCategories')}
            </label>
            <select
              id="select-resource-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
            >
              {categories.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              {t('stories.filterByGrade')}
            </label>
            <select
              id="select-resource-grade"
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
            >
              {gradeOptions.map((g) => (
                <option key={g.key} value={g.key}>{g.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              {t('stories.filterBySound')}
            </label>
            <select
              id="select-resource-sound"
              value={selectedSound}
              onChange={(e) => setSelectedSound(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
            >
              <option value="all">{t('library.allSounds')}</option>
              {targetSounds.map((s) => (
                <option key={s.sound} value={s.sound}>{s.sound} — {s.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              {t('common.level')}
            </label>
            <select
              id="select-resource-difficulty"
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
            >
              <option value="all">{t('common.all')}</option>
              <option value="boshlangich">{t('common.easy')}</option>
              <option value="orta">{t('common.medium')}</option>
              <option value="yuqori">{t('common.hard')}</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {selectedCategory !== 'all' && (
                <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md font-semibold text-[11px]">
                  {categories.find((c) => c.key === selectedCategory)?.label}
                </span>
              )}
              {selectedGrade !== 'all' && (
                <span className="bg-sky-100 text-sky-900 px-2 py-0.5 rounded-md font-semibold text-[11px]">
                  {formatGrade(selectedGrade)}
                </span>
              )}
              {selectedSound !== 'all' && (
                <span className="bg-rose-100 text-rose-900 px-2 py-0.5 rounded-md font-semibold text-[11px]">
                  {selectedSound} {t('common.soundSuffix')}
                </span>
              )}
              {selectedDifficulty !== 'all' && (
                <span className="bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded-md font-semibold text-[11px]">
                  {getDifficultyBadge(selectedDifficulty).text}
                </span>
              )}
              {searchQuery && (
                <span className="bg-purple-100 text-purple-900 px-2 py-0.5 rounded-md font-semibold text-[11px]">
                  «{searchQuery}»
                </span>
              )}
            </div>

            <button
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 hover:text-amber-950 bg-amber-50 hover:bg-amber-100 px-3 py-1 rounded-lg border border-amber-200 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t('exercises.clearSelection')}</span>
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredResources.length === 0 ? (
          <div className="col-span-full bg-white p-12 rounded-3xl text-center text-slate-400 border border-slate-200 space-y-3">
            <BookOpen className="w-12 h-12 mx-auto text-amber-300 opacity-80" />
            <h4 className="font-display font-bold text-base text-slate-700">
              {t('stories.emptyFilter')}
            </h4>
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer shadow-xs inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t('exercises.clearSelection')}</span>
            </button>
          </div>
        ) : (
          filteredResources.map((res) => {
            const diffBadge = getDifficultyBadge(res.difficulty);

            return (
              <div
                key={res.id}
                onClick={() => setPreviewItem(res)}
                className="group bg-white p-5 rounded-3xl border border-slate-200 hover:border-amber-400 hover:shadow-md transition-all duration-200 flex flex-col justify-between cursor-pointer"
              >
                <div className="space-y-3">
                  
                  {/* Top Badges */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                      {res.icon}
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                      <span className="bg-sky-50 text-sky-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-sky-200">
                        {formatGrade(res.grade)}
                      </span>
                      <span className="bg-rose-50 text-rose-800 text-[10px] font-black px-2 py-0.5 rounded-full border border-rose-200">
                        {res.targetSound}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${diffBadge.bg}`}>
                        {diffBadge.text}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display font-bold text-sm text-slate-900 leading-snug group-hover:text-amber-800 transition-colors">
                      {res.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1.5 line-clamp-3 leading-relaxed">
                      {res.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap pt-1">
                    {res.tags.map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-medium">
                    {res.recommendedAge}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleLaunch(res);
                      }}
                      className="inline-flex items-center gap-1 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs px-3 py-1.5 rounded-xl transition-colors cursor-pointer shadow-2xs"
                    >
                      <span>{t('library.openMaterial')}</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {previewItem && (
        <div
          onClick={() => {
            audioManager.stopSpeaking();
            setIsPlayingAudio(false);
            setPreviewItem(null);
          }}
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border-2 border-amber-200 relative animate-in zoom-in-95"
          >
            <button
              onClick={() => {
                audioManager.stopSpeaking();
                setIsPlayingAudio(false);
                setPreviewItem(null);
              }}
              className="absolute right-4 top-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center text-3xl">
                  {previewItem.icon}
                </div>
                <div>
                  <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                    <span className="bg-sky-100 text-sky-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {formatGrade(previewItem.grade)}
                    </span>
                    <span className="bg-rose-100 text-rose-900 text-[10px] font-black px-2 py-0.5 rounded-full">
                      {previewItem.targetSound} {t('common.soundSuffix')}
                    </span>
                    <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {previewItem.recommendedAge}
                    </span>
                  </div>
                  <h3 className="font-display font-black text-lg text-slate-900 leading-snug">
                    {previewItem.title}
                  </h3>
                </div>
              </div>

              <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                    {t('exercises.hintLabel')}
                  </span>
                  <button
                    onClick={() => handlePlayPreviewAudio(`${previewItem.title}. ${previewItem.description}`)}
                    className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-xl transition-all cursor-pointer ${
                      isPlayingAudio
                        ? 'bg-amber-600 text-white animate-pulse'
                        : 'bg-white text-amber-800 border border-amber-300 hover:bg-amber-100'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{isPlayingAudio ? t('common.stop') : t('common.listen')}</span>
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {previewItem.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {previewItem.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-xl font-medium"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  onClick={() => {
                    audioManager.stopSpeaking();
                    setIsPlayingAudio(false);
                    setPreviewItem(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                >
                  {t('common.close')}
                </button>

                <button
                  onClick={() => {
                    handleLaunch(previewItem);
                    setPreviewItem(null);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs shadow-md shadow-orange-300/30 transition-all cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span>{t('library.openMaterial')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
