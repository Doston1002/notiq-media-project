import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ChevronDown, Search, X } from 'lucide-react-native';

export interface CountryDialOption {
  iso: string;
  flag: string;
  name: string;
  dialCode: string;
  minDigits: number;
  maxDigits: number;
  placeholder: string;
}

export const COUNTRY_DIAL_OPTIONS: CountryDialOption[] = [
  { iso: 'UZ', flag: '🇺🇿', name: 'O‘zbekiston', dialCode: '+998', minDigits: 9, maxDigits: 9, placeholder: '90 123 45 67' },
  { iso: 'KZ', flag: '🇰🇿', name: 'Qozog‘iston', dialCode: '+7', minDigits: 10, maxDigits: 10, placeholder: '701 234 56 78' },
  { iso: 'RU', flag: '🇷🇺', name: 'Rossiya', dialCode: '+7', minDigits: 10, maxDigits: 10, placeholder: '912 345 67 89' },
  { iso: 'KG', flag: '🇰🇬', name: 'Qirg‘iziston', dialCode: '+996', minDigits: 9, maxDigits: 9, placeholder: '700 123 456' },
  { iso: 'TJ', flag: '🇹🇯', name: 'Tojikiston', dialCode: '+992', minDigits: 9, maxDigits: 9, placeholder: '90 123 45 67' },
  { iso: 'TM', flag: '🇹🇲', name: 'Turkmaniston', dialCode: '+993', minDigits: 8, maxDigits: 8, placeholder: '65 12 34 56' },
  { iso: 'TR', flag: '🇹🇷', name: 'Turkiya', dialCode: '+90', minDigits: 10, maxDigits: 10, placeholder: '532 123 45 67' },
  { iso: 'US', flag: '🇺🇸', name: 'AQSh', dialCode: '+1', minDigits: 10, maxDigits: 10, placeholder: '415 555 0199' },
  { iso: 'GB', flag: '🇬🇧', name: 'Buyuk Britaniya', dialCode: '+44', minDigits: 10, maxDigits: 10, placeholder: '7700 900123' },
  { iso: 'DE', flag: '🇩🇪', name: 'Germaniya', dialCode: '+49', minDigits: 10, maxDigits: 11, placeholder: '151 23456789' },
  { iso: 'AE', flag: '🇦🇪', name: 'BAA', dialCode: '+971', minDigits: 9, maxDigits: 9, placeholder: '50 123 4567' },
  { iso: 'KR', flag: '🇰🇷', name: 'Janubiy Koreya', dialCode: '+82', minDigits: 9, maxDigits: 10, placeholder: '10 1234 5678' },
];

export function formatPhoneWithCountry(countryIso: string, rawDigits: string): string {
  const digits = rawDigits.replace(/\D/g, '');
  if (!digits) return '';
  const country = COUNTRY_DIAL_OPTIONS.find((c) => c.iso === countryIso) || COUNTRY_DIAL_OPTIONS[0];
  return `${country.dialCode}${digits}`;
}

export function validateCountryPhone(
  countryIso: string,
  rawDigits: string,
  required = false
): string | null {
  const digits = rawDigits.replace(/\D/g, '');
  if (!digits) {
    return required ? 'Telefon raqamini kiriting' : null;
  }
  const country = COUNTRY_DIAL_OPTIONS.find((c) => c.iso === countryIso) || COUNTRY_DIAL_OPTIONS[0];
  if (digits.length < country.minDigits || digits.length > country.maxDigits) {
    return `${country.name} (${country.dialCode}) uchun ${country.minDigits}${
      country.minDigits !== country.maxDigits ? `–${country.maxDigits}` : ''
    } ta raqam kiriting`;
  }
  return null;
}

interface CountryPhoneInputProps {
  label?: string;
  countryIso: string;
  localDigits: string;
  onChangeCountry: (iso: string) => void;
  onChangeLocalDigits: (digits: string) => void;
}

export const CountryPhoneInput: React.FC<CountryPhoneInputProps> = ({
  label,
  countryIso,
  localDigits,
  onChangeCountry,
  onChangeLocalDigits,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  const selected = useMemo(
    () => COUNTRY_DIAL_OPTIONS.find((c) => c.iso === countryIso) || COUNTRY_DIAL_OPTIONS[0],
    [countryIso]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return COUNTRY_DIAL_OPTIONS;
    return COUNTRY_DIAL_OPTIONS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dialCode.includes(q) ||
        c.iso.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <View>
      {label ? (
        <Text className="text-xs font-bold text-slate-600 mb-1.5">{label}</Text>
      ) : null}

      <View className="flex-row items-center gap-2">
        <Pressable
          onPress={() => setModalOpen(true)}
          className="h-12 px-3 rounded-2xl bg-slate-50 border border-slate-200 flex-row items-center gap-1.5"
        >
          <Text className="text-base">{selected.flag}</Text>
          <Text className="text-xs font-extrabold text-slate-800">{selected.dialCode}</Text>
          <ChevronDown size={14} color="#64748b" />
        </Pressable>

        <TextInput
          value={localDigits}
          onChangeText={(txt) => onChangeLocalDigits(txt.replace(/[^\d\s-]/g, '').slice(0, 15))}
          placeholder={selected.placeholder}
          placeholderTextColor="#94a3b8"
          keyboardType="phone-pad"
          className="flex-1 h-12 px-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900"
        />
      </View>

      <Modal visible={modalOpen} transparent animationType="slide" onRequestClose={() => setModalOpen(false)}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-4 max-h-[75%]">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-base font-extrabold text-slate-900">Davlat kodini tanlang</Text>
              <Pressable
                onPress={() => setModalOpen(false)}
                className="w-10 h-10 rounded-xl bg-slate-100 items-center justify-center"
              >
                <X size={18} color="#334155" />
              </Pressable>
            </View>

            <View className="flex-row items-center bg-slate-50 border border-slate-200 rounded-2xl px-3 mb-3">
              <Search size={16} color="#94a3b8" />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Davlat yoki +998..."
                placeholderTextColor="#94a3b8"
                className="flex-1 h-11 px-2 text-sm text-slate-900"
              />
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {filtered.map((item) => {
                const active = item.iso === selected.iso;
                return (
                  <Pressable
                    key={item.iso}
                    onPress={() => {
                      onChangeCountry(item.iso);
                      setModalOpen(false);
                      setSearch('');
                    }}
                    className={`flex-row items-center justify-between px-3.5 py-3 rounded-2xl mb-1.5 ${
                      active ? 'bg-amber-50 border border-amber-300' : 'bg-white'
                    }`}
                  >
                    <View className="flex-row items-center gap-2.5">
                      <Text className="text-xl">{item.flag}</Text>
                      <Text className="text-sm font-bold text-slate-900">{item.name}</Text>
                    </View>
                    <Text className="text-xs font-extrabold text-amber-700">{item.dialCode}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};
