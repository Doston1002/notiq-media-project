import React, { useCallback, useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Mail,
  MessageCircle,
  Phone,
  RotateCcw,
  Server,
  ShieldCheck,
  UserPlus,
} from 'lucide-react-native';
import { AuthCodeRequestResponse, AuthUser, FindEmailByPhoneResponse } from '../types';
import { mobileApi } from '../services/apiClient';
import { LANGUAGE_OPTIONS, useMobileLang } from '../i18n';
import { NotiqVoiceWaveLoader } from '../components/VoiceWaveLoader';
import {
  CountryPhoneInput,
  formatPhoneWithCountry,
  validateCountryPhone,
} from '../components/CountryPhoneInput';

type AuthMode = 'login' | 'otp' | 'register' | 'reset' | 'find_email';

interface AuthScreenProps {
  onAuthenticated: (user: AuthUser) => void;
  onContinueAsGuest?: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onAuthenticated,
  onContinueAsGuest,
}) => {
  const { lang, setLang, dict } = useMobileLang();

  const [checkingStatus, setCheckingStatus] = useState(true);
  const [needsBootstrap, setNeedsBootstrap] = useState(false);
  const [mode, setMode] = useState<AuthMode>('login');

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSentInfo, setOtpSentInfo] = useState<AuthCodeRequestResponse | null>(null);
  const [resetSentInfo, setResetSentInfo] = useState<AuthCodeRequestResponse | null>(null);
  const [countryIso, setCountryIso] = useState('UZ');
  const [phoneLocalDigits, setPhoneLocalDigits] = useState('');
  const [foundAccount, setFoundAccount] = useState<FindEmailByPhoneResponse | null>(null);

  // Server URL config
  const [showServerBox, setShowServerBox] = useState(false);
  const [serverUrlInput, setServerUrlInput] = useState(mobileApi.getBaseUrl());

  // UI feedback
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const checkServerStatus = useCallback(async () => {
    setCheckingStatus(true);
    setError(null);
    try {
      const status = await mobileApi.getAuthStatus();
      setNeedsBootstrap(status.needsBootstrap);
    } catch (err: any) {
      setError(err?.message || 'Server holatini tekshirib bo‘lmadi');
    } finally {
      setCheckingStatus(false);
    }
  }, []);

  useEffect(() => {
    checkServerStatus();
  }, [checkServerStatus]);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setNotice(null);
    setFoundAccount(null);
  };

  const handleSaveServerUrl = async () => {
    setError(null);
    setNotice(null);
    try {
      const cleaned = await mobileApi.setBaseUrl(serverUrlInput);
      setServerUrlInput(cleaned);
      setNotice('Server manzili saqlandi');
      await checkServerStatus();
    } catch (err: any) {
      setError(err?.message || 'Server manzili noto‘g‘ri');
    }
  };

  const handleResetServerUrl = async () => {
    const def = await mobileApi.resetBaseUrl();
    setServerUrlInput(def);
    setNotice('Standart server manzili tiklandi');
    await checkServerStatus();
  };

  const handleBootstrap = async () => {
    setError(null);
    setNotice(null);
    if (!name.trim() || !email.trim() || password.length < 6) {
      setError('Ism, email va kamida 6 belgili parol kiriting');
      return;
    }
    const phoneErr = validateCountryPhone(countryIso, phoneLocalDigits, false);
    if (phoneErr) {
      setError(phoneErr);
      return;
    }
    setSubmitting(true);
    try {
      const phone = formatPhoneWithCountry(countryIso, phoneLocalDigits);
      const res = await mobileApi.bootstrapSuperAdmin({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: phone || undefined,
      });
      onAuthenticated(res.user);
    } catch (err: any) {
      setError(err?.message || 'SuperAdmin yaratishda xatolik');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordLogin = async () => {
    setError(null);
    setNotice(null);
    if (!email.trim() || !password) {
      setError('Email va parolni kiriting');
      return;
    }
    setSubmitting(true);
    try {
      const res = await mobileApi.login({
        email: email.trim().toLowerCase(),
        password,
      });
      onAuthenticated(res.user);
    } catch (err: any) {
      setError(err?.message || 'Kirishda xatolik yuz berdi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestOtp = async () => {
    setError(null);
    setNotice(null);
    if (!email.trim()) {
      setError('Email manzilini kiriting');
      return;
    }
    setSubmitting(true);
    try {
      const res = await mobileApi.requestEmailLoginCode(email.trim().toLowerCase());
      setOtpSentInfo(res);
      if (res.previewCode) {
        setOtpCode(res.previewCode);
      }
      setNotice(res.message);
    } catch (err: any) {
      setError(err?.message || 'Kod yuborib bo‘lmadi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError(null);
    setNotice(null);
    if (!email.trim() || otpCode.trim().length < 6) {
      setError('Email va 6 xonali kodni kiriting');
      return;
    }
    setSubmitting(true);
    try {
      const res = await mobileApi.verifyEmailLoginCode({
        email: email.trim().toLowerCase(),
        code: otpCode.trim(),
      });
      onAuthenticated(res.user);
    } catch (err: any) {
      setError(err?.message || 'Kod noto‘g‘ri yoki muddati tugagan');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterParent = async () => {
    setError(null);
    setNotice(null);
    if (!name.trim() || !email.trim() || password.length < 6) {
      setError('Ism, email va kamida 6 belgili parol kiriting');
      return;
    }
    const phoneErr = validateCountryPhone(countryIso, phoneLocalDigits, false);
    if (phoneErr) {
      setError(phoneErr);
      return;
    }
    setSubmitting(true);
    try {
      const phone = formatPhoneWithCountry(countryIso, phoneLocalDigits);
      const res = await mobileApi.registerParent({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: phone || undefined,
      });
      onAuthenticated(res.user);
    } catch (err: any) {
      setError(err?.message || 'Ro‘yxatdan o‘tishda xatolik');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestPasswordReset = async () => {
    setError(null);
    setNotice(null);
    if (!email.trim()) {
      setError('Email manzilini kiriting');
      return;
    }
    setSubmitting(true);
    try {
      const res = await mobileApi.requestPasswordResetCode(email.trim().toLowerCase());
      setResetSentInfo(res);
      if (res.previewCode) {
        setOtpCode(res.previewCode);
      }
      setNotice(res.message);
    } catch (err: any) {
      setError(err?.message || 'Tiklash kodini yuborib bo‘lmadi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmPasswordReset = async () => {
    setError(null);
    setNotice(null);
    if (!email.trim() || otpCode.trim().length < 6 || newPassword.length < 6) {
      setError('Email, 6 xonali kod va kamida 6 belgili yangi parol kiriting');
      return;
    }
    setSubmitting(true);
    try {
      const res = await mobileApi.confirmPasswordReset({
        email: email.trim().toLowerCase(),
        code: otpCode.trim(),
        newPassword,
      });
      setPassword(newPassword);
      setNewPassword('');
      setOtpCode('');
      setResetSentInfo(null);
      setMode('login');
      setNotice(res.message || 'Parol muvaffaqiyatli yangilandi');
    } catch (err: any) {
      setError(err?.message || 'Parolni yangilab bo‘lmadi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFindEmail = async () => {
    setError(null);
    setNotice(null);
    setFoundAccount(null);
    const phoneErr = validateCountryPhone(countryIso, phoneLocalDigits, true);
    if (phoneErr) {
      setError(phoneErr);
      return;
    }
    setSubmitting(true);
    try {
      const fullPhone = formatPhoneWithCountry(countryIso, phoneLocalDigits);
      const res = await mobileApi.recoverEmailByPhone(fullPhone);
      setFoundAccount(res);
      if (!res.found) {
        setError(res.message || 'Ushbu raqamga bog‘langan hisob topilmadi');
      }
    } catch (err: any) {
      setError(err?.message || 'Qidirishda xatolik');
    } finally {
      setSubmitting(false);
    }
  };

  const modeTabs: { key: AuthMode; label: string }[] = [
    { key: 'login', label: dict.auth.tabLogin },
    { key: 'otp', label: dict.auth.tabOtp },
    { key: 'register', label: dict.auth.tabRegister },
    { key: 'reset', label: dict.auth.tabReset },
    { key: 'find_email', label: dict.auth.tabFindEmail },
  ];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: '#FFFDF7' }}
    >
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Top bar: Language & Guest back */}
        <View className="flex-row items-center justify-between mb-4">
          {onContinueAsGuest ? (
            <Pressable
              onPress={onContinueAsGuest}
              className="h-11 px-3 rounded-2xl bg-white border border-slate-200 flex-row items-center gap-1.5"
            >
              <ArrowLeft size={16} color="#334155" />
              <Text className="text-xs font-extrabold text-slate-700">{dict.back}</Text>
            </Pressable>
          ) : (
            <View />
          )}

          <View className="flex-row items-center bg-white border border-slate-200 rounded-2xl p-1 gap-1">
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = opt.code === lang;
              return (
                <Pressable
                  key={opt.code}
                  onPress={() => setLang(opt.code)}
                  className={`px-2.5 py-1.5 rounded-xl ${
                    active ? 'bg-amber-500' : 'bg-transparent'
                  }`}
                >
                  <Text
                    className={`text-[11px] font-extrabold ${
                      active ? 'text-white' : 'text-slate-600'
                    }`}
                  >
                    {opt.short}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Hero Brand Header */}
        <View className="items-center mb-5">
          <LinearGradient
            colors={['#f59e0b', '#ea580c', '#e11d48']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              width: 64,
              height: 64,
              borderRadius: 22,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 10,
            }}
          >
            <MessageCircle size={32} color="#ffffff" strokeWidth={2.5} />
          </LinearGradient>
          <Text className="text-2xl font-extrabold text-slate-900">
            Notiq<Text className="text-orange-600">-Kids</Text>
          </Text>
          <Text className="text-xs font-semibold text-amber-800/80 mt-1 text-center">
            {dict.tagline}
          </Text>
        </View>

        {checkingStatus ? (
          <NotiqVoiceWaveLoader variant="card" label={dict.loadingData} />
        ) : (
          <View className="bg-white rounded-3xl p-4 border border-amber-200/80 shadow-sm">
            {needsBootstrap ? (
              <View className="gap-3">
                <View className="flex-row items-center gap-2 bg-amber-50 border border-amber-200 rounded-2xl p-3">
                  <ShieldCheck size={20} color="#d97706" />
                  <Text className="text-sm font-extrabold text-amber-900 flex-1">
                    {dict.auth.bootstrapTitle}
                  </Text>
                </View>

                <View>
                  <Text className="text-xs font-bold text-slate-600 mb-1.5">
                    {dict.auth.nameLabel}
                  </Text>
                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="SuperAdmin"
                    placeholderTextColor="#94a3b8"
                    className="h-12 px-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900"
                  />
                </View>

                <View>
                  <Text className="text-xs font-bold text-slate-600 mb-1.5">
                    {dict.auth.emailLabel}
                  </Text>
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    placeholder="admin@notiq-kids.uz"
                    placeholderTextColor="#94a3b8"
                    className="h-12 px-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900"
                  />
                </View>

                <View>
                  <Text className="text-xs font-bold text-slate-600 mb-1.5">
                    {dict.auth.passwordLabel}
                  </Text>
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    placeholder="••••••"
                    placeholderTextColor="#94a3b8"
                    className="h-12 px-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900"
                  />
                </View>

                <CountryPhoneInput
                  label={dict.auth.phoneOptional}
                  countryIso={countryIso}
                  localDigits={phoneLocalDigits}
                  onChangeCountry={setCountryIso}
                  onChangeLocalDigits={setPhoneLocalDigits}
                />

                <Pressable
                  onPress={handleBootstrap}
                  disabled={submitting}
                  className="h-12 rounded-2xl bg-orange-600 items-center justify-center mt-1"
                >
                  {submitting ? (
                    <NotiqVoiceWaveLoader variant="inline" accent="brand" />
                  ) : (
                    <Text className="text-sm font-extrabold text-white">
                      {dict.auth.bootstrapTitle}
                    </Text>
                  )}
                </Pressable>
              </View>
            ) : (
              <View className="gap-3.5">
                {/* Mode switcher */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 6 }}
                >
                  {modeTabs.map((tab) => {
                    const active = mode === tab.key;
                    return (
                      <Pressable
                        key={tab.key}
                        onPress={() => switchMode(tab.key)}
                        className={`h-10 px-3.5 rounded-xl items-center justify-center border ${
                          active
                            ? 'bg-orange-600 border-orange-600'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <Text
                          className={`text-xs font-extrabold ${
                            active ? 'text-white' : 'text-slate-700'
                          }`}
                        >
                          {tab.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                {/* Error & Notice Banners */}
                {error ? (
                  <View className="bg-rose-50 border border-rose-200 rounded-2xl px-3.5 py-2.5">
                    <Text className="text-xs font-bold text-rose-700">{error}</Text>
                  </View>
                ) : null}

                {notice ? (
                  <View className="bg-emerald-50 border border-emerald-200 rounded-2xl px-3.5 py-2.5 flex-row items-center gap-2">
                    <CheckCircle2 size={16} color="#059669" />
                    <Text className="text-xs font-bold text-emerald-800 flex-1">{notice}</Text>
                  </View>
                ) : null}

                {/* 1. PASSWORD LOGIN */}
                {mode === 'login' ? (
                  <View className="gap-3">
                    <View>
                      <Text className="text-xs font-bold text-slate-600 mb-1.5">
                        {dict.auth.emailLabel}
                      </Text>
                      <TextInput
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        placeholder="email@example.com"
                        placeholderTextColor="#94a3b8"
                        className="h-12 px-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900"
                      />
                    </View>
                    <View>
                      <Text className="text-xs font-bold text-slate-600 mb-1.5">
                        {dict.auth.passwordLabel}
                      </Text>
                      <TextInput
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        placeholder="••••••"
                        placeholderTextColor="#94a3b8"
                        className="h-12 px-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900"
                      />
                    </View>
                    <Pressable
                      onPress={handlePasswordLogin}
                      disabled={submitting}
                      className="h-12 rounded-2xl bg-orange-600 flex-row items-center justify-center gap-2"
                    >
                      {submitting ? (
                        <NotiqVoiceWaveLoader variant="inline" accent="brand" />
                      ) : (
                        <>
                          <KeyRound size={17} color="#ffffff" />
                          <Text className="text-sm font-extrabold text-white">{dict.login}</Text>
                        </>
                      )}
                    </Pressable>
                  </View>
                ) : null}

                {/* 2. EMAIL OTP LOGIN */}
                {mode === 'otp' ? (
                  <View className="gap-3">
                    <View>
                      <Text className="text-xs font-bold text-slate-600 mb-1.5">
                        {dict.auth.emailLabel}
                      </Text>
                      <TextInput
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        placeholder="email@example.com"
                        placeholderTextColor="#94a3b8"
                        className="h-12 px-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900"
                      />
                    </View>

                    <Pressable
                      onPress={handleRequestOtp}
                      disabled={submitting}
                      className="h-11 rounded-2xl bg-amber-100 border border-amber-300 flex-row items-center justify-center gap-2"
                    >
                      <Mail size={16} color="#b45309" />
                      <Text className="text-xs font-extrabold text-amber-900">
                        {dict.auth.sendCodeBtn}
                      </Text>
                    </Pressable>

                    {otpSentInfo?.previewCode ? (
                      <View className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3 flex-row items-center justify-between">
                        <Text className="text-xs font-bold text-indigo-800">
                          {dict.auth.previewCodeLabel}:
                        </Text>
                        <Text
                          className="text-base font-extrabold text-indigo-900"
                          style={{ fontVariant: ['tabular-nums'] }}
                        >
                          {otpSentInfo.previewCode}
                        </Text>
                      </View>
                    ) : null}

                    <View>
                      <Text className="text-xs font-bold text-slate-600 mb-1.5">
                        {dict.auth.otpCodeLabel}
                      </Text>
                      <TextInput
                        value={otpCode}
                        onChangeText={(t) => setOtpCode(t.replace(/\D/g, '').slice(0, 6))}
                        keyboardType="number-pad"
                        placeholder="123456"
                        placeholderTextColor="#94a3b8"
                        className="h-12 px-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-base font-extrabold text-slate-900 tracking-widest"
                      />
                    </View>

                    <Pressable
                      onPress={handleVerifyOtp}
                      disabled={submitting}
                      className="h-12 rounded-2xl bg-orange-600 items-center justify-center"
                    >
                      {submitting ? (
                        <NotiqVoiceWaveLoader variant="inline" accent="brand" />
                      ) : (
                        <Text className="text-sm font-extrabold text-white">
                          {dict.auth.verifyAndLoginBtn}
                        </Text>
                      )}
                    </Pressable>
                  </View>
                ) : null}

                {/* 3. PARENT REGISTRATION */}
                {mode === 'register' ? (
                  <View className="gap-3">
                    <View>
                      <Text className="text-xs font-bold text-slate-600 mb-1.5">
                        {dict.auth.nameLabel}
                      </Text>
                      <TextInput
                        value={name}
                        onChangeText={setName}
                        placeholder="Aliyev Vali"
                        placeholderTextColor="#94a3b8"
                        className="h-12 px-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900"
                      />
                    </View>

                    <View>
                      <Text className="text-xs font-bold text-slate-600 mb-1.5">
                        {dict.auth.emailLabel}
                      </Text>
                      <TextInput
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        placeholder="parent@example.com"
                        placeholderTextColor="#94a3b8"
                        className="h-12 px-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900"
                      />
                    </View>

                    <View>
                      <Text className="text-xs font-bold text-slate-600 mb-1.5">
                        {dict.auth.passwordLabel}
                      </Text>
                      <TextInput
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        placeholder="Kamida 6 ta belgi"
                        placeholderTextColor="#94a3b8"
                        className="h-12 px-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900"
                      />
                    </View>

                    <CountryPhoneInput
                      label={dict.auth.phoneOptional}
                      countryIso={countryIso}
                      localDigits={phoneLocalDigits}
                      onChangeCountry={setCountryIso}
                      onChangeLocalDigits={setPhoneLocalDigits}
                    />

                    <Pressable
                      onPress={handleRegisterParent}
                      disabled={submitting}
                      className="h-12 rounded-2xl bg-emerald-600 flex-row items-center justify-center gap-2"
                    >
                      {submitting ? (
                        <NotiqVoiceWaveLoader variant="inline" accent="emerald" />
                      ) : (
                        <>
                          <UserPlus size={17} color="#ffffff" />
                          <Text className="text-sm font-extrabold text-white">
                            {dict.register}
                          </Text>
                        </>
                      )}
                    </Pressable>
                  </View>
                ) : null}

                {/* 4. PASSWORD RESET */}
                {mode === 'reset' ? (
                  <View className="gap-3">
                    <View>
                      <Text className="text-xs font-bold text-slate-600 mb-1.5">
                        {dict.auth.emailLabel}
                      </Text>
                      <TextInput
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        placeholder="email@example.com"
                        placeholderTextColor="#94a3b8"
                        className="h-12 px-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900"
                      />
                    </View>

                    <Pressable
                      onPress={handleRequestPasswordReset}
                      disabled={submitting}
                      className="h-11 rounded-2xl bg-amber-100 border border-amber-300 flex-row items-center justify-center gap-2"
                    >
                      <Mail size={16} color="#b45309" />
                      <Text className="text-xs font-extrabold text-amber-900">
                        {dict.auth.sendCodeBtn}
                      </Text>
                    </Pressable>

                    {resetSentInfo?.previewCode ? (
                      <View className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3 flex-row items-center justify-between">
                        <Text className="text-xs font-bold text-indigo-800">
                          {dict.auth.previewCodeLabel}:
                        </Text>
                        <Text
                          className="text-base font-extrabold text-indigo-900"
                          style={{ fontVariant: ['tabular-nums'] }}
                        >
                          {resetSentInfo.previewCode}
                        </Text>
                      </View>
                    ) : null}

                    <View>
                      <Text className="text-xs font-bold text-slate-600 mb-1.5">
                        {dict.auth.otpCodeLabel}
                      </Text>
                      <TextInput
                        value={otpCode}
                        onChangeText={(t) => setOtpCode(t.replace(/\D/g, '').slice(0, 6))}
                        keyboardType="number-pad"
                        placeholder="123456"
                        placeholderTextColor="#94a3b8"
                        className="h-12 px-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-base font-extrabold text-slate-900 tracking-widest"
                      />
                    </View>

                    <View>
                      <Text className="text-xs font-bold text-slate-600 mb-1.5">
                        {dict.auth.newPasswordLabel}
                      </Text>
                      <TextInput
                        value={newPassword}
                        onChangeText={setNewPassword}
                        secureTextEntry
                        placeholder="Kamida 6 ta belgi"
                        placeholderTextColor="#94a3b8"
                        className="h-12 px-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900"
                      />
                    </View>

                    <Pressable
                      onPress={handleConfirmPasswordReset}
                      disabled={submitting}
                      className="h-12 rounded-2xl bg-orange-600 items-center justify-center"
                    >
                      {submitting ? (
                        <NotiqVoiceWaveLoader variant="inline" accent="brand" />
                      ) : (
                        <Text className="text-sm font-extrabold text-white">
                          {dict.auth.resetPasswordBtn}
                        </Text>
                      )}
                    </Pressable>
                  </View>
                ) : null}

                {/* 5. FIND EMAIL BY PHONE */}
                {mode === 'find_email' ? (
                  <View className="gap-3">
                    <CountryPhoneInput
                      label={dict.auth.phoneRequired}
                      countryIso={countryIso}
                      localDigits={phoneLocalDigits}
                      onChangeCountry={setCountryIso}
                      onChangeLocalDigits={setPhoneLocalDigits}
                    />

                    <Pressable
                      onPress={handleFindEmail}
                      disabled={submitting}
                      className="h-12 rounded-2xl bg-orange-600 flex-row items-center justify-center gap-2"
                    >
                      {submitting ? (
                        <NotiqVoiceWaveLoader variant="inline" accent="brand" />
                      ) : (
                        <>
                          <Phone size={16} color="#ffffff" />
                          <Text className="text-sm font-extrabold text-white">
                            {dict.auth.findEmailBtn}
                          </Text>
                        </>
                      )}
                    </Pressable>

                    {foundAccount?.found ? (
                      <View className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 gap-1">
                        <Text className="text-xs font-extrabold text-emerald-900">
                          {foundAccount.name} ({foundAccount.role})
                        </Text>
                        <Text className="text-sm font-extrabold text-emerald-700">
                          {foundAccount.maskedEmail}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                ) : null}
              </View>
            )}
          </View>
        )}

        {/* Guest continue */}
        {onContinueAsGuest ? (
          <Pressable
            onPress={onContinueAsGuest}
            className="mt-4 h-12 rounded-2xl bg-white border border-slate-200 items-center justify-center"
          >
            <Text className="text-xs font-extrabold text-slate-700">
              {dict.auth.backToGuest}
            </Text>
          </Pressable>
        ) : null}

        {/* Server URL Settings Accordion */}
        <View className="mt-4">
          <Pressable
            onPress={() => setShowServerBox((v) => !v)}
            className="h-11 px-3.5 rounded-2xl bg-slate-100/90 flex-row items-center justify-between"
          >
            <View className="flex-row items-center gap-2">
              <Server size={15} color="#475569" />
              <Text className="text-xs font-bold text-slate-600">
                {dict.auth.serverSettings}
              </Text>
            </View>
            <Text className="text-[11px] font-bold text-slate-500">
              {showServerBox ? '▲' : '▼'}
            </Text>
          </Pressable>

          {showServerBox ? (
            <View className="mt-2 bg-white border border-slate-200 rounded-2xl p-3.5 gap-2.5">
              <TextInput
                value={serverUrlInput}
                onChangeText={setServerUrlInput}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="https://..."
                placeholderTextColor="#94a3b8"
                className="h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
              />
              <View className="flex-row gap-2">
                <Pressable
                  onPress={handleSaveServerUrl}
                  className="flex-1 h-10 rounded-xl bg-slate-900 items-center justify-center"
                >
                  <Text className="text-xs font-extrabold text-white">{dict.save}</Text>
                </Pressable>
                <Pressable
                  onPress={handleResetServerUrl}
                  className="h-10 px-3.5 rounded-xl bg-slate-100 border border-slate-200 flex-row items-center gap-1.5"
                >
                  <RotateCcw size={14} color="#334155" />
                  <Text className="text-xs font-bold text-slate-700">Reset</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};
