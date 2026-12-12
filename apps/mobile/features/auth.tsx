import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  KeyRound,
  Leaf,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
  UserRound,
} from 'lucide-react-native';
import { api, home, remember, roleFor, useIdentity } from '../services/session';
import type { Session } from '../types';

export const authIds = [
  '001',
  '002',
  '003',
  '004',
  '005',
  '006',
  '007',
  '046',
  '047',
  'U49',
  'S046',
  'S046F',
  'S046R',
  'A076',
  'A077',
  'A077A',
];

type AuthProps = {
  id: string;
  go: (next: string) => void;
  back: () => void;
};

type RecoveryState = {
  email: string;
  ticket: string;
  demoCode: string;
  otp: string;
  stationCode: string;
};

const recoveryStore: RecoveryState = {
  email: '',
  ticket: '',
  demoCode: '',
  otp: '',
  stationCode: 'DN-01',
};

const registrationStore = {
  phone: '',
  name: '',
};

import {palette as palette} from '../design-system/figma';
const C = {
  paper: '#FFFFFF',
  ink: '#102D26',
  green: palette.action,
  forest: palette.deep,
  muted: '#506C62',
  mint: '#DFF3E8',
  border: '#DDE9E2',
  errorBg: '#FFEDEA',
  errorInk: '#9F332C',
  warnBg: '#FFF4E0',
  warnInk: '#7A4D00',
};

const CITIES = ['Đà Nẵng', 'TP. Hồ Chí Minh', 'Hà Nội', 'Huế'];
const INTERESTS = ['Nhựa PET', 'Giấy & bìa', 'Lon kim loại', 'Thiết bị điện tử', 'Đổi quà xanh'];

function cleanPhone(raw: string): string {
  return raw.replace(/[\s.-]/g, '');
}

function Hero({ tag, title, sub }: { tag: string; title: string; sub?: string }) {
  return (
    <LinearGradient
      colors={[C.forest, C.green]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={s.hero}
    >
      <View style={s.disk} />
      <View style={[s.disk, { right: -28, top: 78, width: 124, height: 124 }]} />
      <Text style={s.heroTag}>{tag.toUpperCase()}</Text>
      <Text style={s.heroTitle}>{title}</Text>
      {!!sub && <Text style={s.heroSub}>{sub}</Text>}
    </LinearGradient>
  );
}

function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  secure = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  secure?: boolean;
  keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'number-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}) {
  return (
    <View style={s.field}>
      <Text style={s.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={C.muted}
        secureTextEntry={secure}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        style={s.input}
      />
    </View>
  );
}

function PrimaryBtn({
  title,
  onPress,
  disabled = false,
  secondary = false,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.btn,
        secondary && s.btnSecondary,
        (pressed || disabled) && { opacity: 0.55 },
      ]}
    >
      <Text style={[s.btnText, secondary && { color: C.green }]}>{title}</Text>
    </Pressable>
  );
}

function Notice({ children, tone = 'mint' }: { children: React.ReactNode; tone?: 'mint' | 'warn' | 'error' }) {
  const bg = tone === 'error' ? C.errorBg : tone === 'warn' ? C.warnBg : C.mint;
  const color = tone === 'error' ? C.errorInk : tone === 'warn' ? C.warnInk : '#215947';
  return (
    <View style={[s.notice, { backgroundColor: bg }]}>
      <Text style={[s.noticeText, { color }]}>{children}</Text>
    </View>
  );
}

function RoleRow({
  title,
  sub,
  icon,
  onPress,
}: {
  title: string;
  sub: string;
  icon: React.ReactNode;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [s.row, pressed && { opacity: 0.72 }]}
    >
      <View style={s.tile}>{icon}</View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={s.rowTitle}>{title}</Text>
        <Text style={s.rowSub}>{sub}</Text>
      </View>
      <ChevronRight size={19} color={C.green} />
    </Pressable>
  );
}

export default function Auth({ id, go, back }: AuthProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session } = useIdentity();

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  // Login / Register fields
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(true);
  const [shipperTab, setShipperTab] = useState<'login' | 'register'>('login');
  const [stationCode, setStationCode] = useState(recoveryStore.stationCode);

  // OTP & Recovery
  const [otp, setOtp] = useState('');
  const [resendLeft, setResendLeft] = useState(30);

  // Onboarding (007)
  const [city, setCity] = useState(CITIES[0]);
  const [interests, setInterests] = useState<string[]>(['Nhựa PET', 'Đổi quà xanh']);

  useEffect(() => {
    setError('');
    setInfo('');
    if (id === '005') {
      setOtp('');
      setResendLeft(30);
    }
    if (id === '046' || id === 'S046R' || id === 'A077A') {
      setOtp(recoveryStore.demoCode || '');
      setPassword('');
      setConfirmPassword('');
    }
    if (id === '007') {
      setName(registrationStore.name || session?.name || '');
    }
  }, [id, session?.name]);

  useEffect(() => {
    if (id !== '005' || resendLeft <= 0) return;
    const timer = setTimeout(() => setResendLeft((n) => Math.max(0, n - 1)), 1000);
    return () => clearTimeout(timer);
  }, [id, resendLeft]);

  const replaceTo = (dest: string) => {
    router.replace(`/${roleFor(dest)}/${dest}`);
  };

  async function enterSession(nextSession: Session, isNewRegistration = false) {
    await remember(nextSession);
    if (nextSession.role === 'shipper') {
      if (isNewRegistration) {
        replaceTo('S047');
        return;
      }
      try {
        const me = await api('/me');
        if (!me?.approved) {
          replaceTo('S050');
          return;
        }
      } catch {
        replaceTo('S050');
        return;
      }
      replaceTo('S051');
      return;
    }
    if (nextSession.role === 'user' && isNewRegistration) {
      go('005');
      return;
    }
    replaceTo(nextSession.role==='user'?'U83':home(nextSession.role));
  }

  async function run(task: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError('');
    setInfo('');
    try {
      await task();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Thao tác chưa thành công. Vui lòng thử lại.');
    } finally {
      setBusy(false);
    }
  }

  async function handleLogin() {
    const trimmed = identifier.trim();
    if (!trimmed || !password) {
      setError('Vui lòng nhập email/số điện thoại và mật khẩu.');
      return;
    }
    await run(async () => {
      const nextSession: Session = await api('/auth/login', 'POST', {
        email: trimmed,
        password,
      });
      await enterSession(nextSession, false);
    });
  }

  async function handleRegister(partner: boolean) {
    const cleanedPhone = cleanPhone(phone);
    if (name.trim().length < 2) {
      setError('Họ tên cần tối thiểu 2 ký tự.');
      return;
    }
    if (!email.includes('@')) {
      setError('Vui lòng nhập email hợp lệ.');
      return;
    }
    if (!/^\+?\d{8,15}$/.test(cleanedPhone)) {
      setError('Số điện thoại cần gồm 8–15 chữ số.');
      return;
    }
    if (password.length < 8) {
      setError('Mật khẩu cần tối thiểu 8 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Xác nhận mật khẩu chưa khớp.');
      return;
    }
    if (!consent) {
      setError('Vui lòng đồng ý với điều khoản sử dụng EcoLoop.');
      return;
    }
    await run(async () => {
      const nextSession: Session = await api('/auth/register', 'POST', {
        name: name.trim(),
        email: email.trim(),
        phone: cleanedPhone,
        password,
        partner,
      });
      registrationStore.name = name.trim();
      registrationStore.phone = cleanedPhone;
      await enterSession(nextSession, true);
    });
  }

  async function handleRecoveryRequest(targetEmail: string, nextScreen: string) {
    const trimmed = targetEmail.trim();
    if (!trimmed.includes('@')) {
      setError('Vui lòng nhập email tài khoản demo hợp lệ.');
      return;
    }
    await run(async () => {
      const res = await api('/auth/recovery', 'POST', { email: trimmed });
      recoveryStore.email = trimmed;
      recoveryStore.ticket = String(res.ticket ?? '');
      recoveryStore.demoCode = String(res.demo_code ?? '');
      recoveryStore.otp = recoveryStore.demoCode;
      recoveryStore.stationCode = stationCode.trim() || 'DN-01';
      go(nextScreen);
    });
  }

  async function handlePasswordReset(code: string, loginScreen: string) {
    const cleanedOtp = code.trim();
    if (!recoveryStore.ticket) {
      setError('Phiên khôi phục chưa được khởi tạo. Vui lòng yêu cầu mã mới.');
      return;
    }
    if (cleanedOtp.length !== 6) {
      setError('Mã khôi phục cần đủ 6 chữ số.');
      return;
    }
    if (password.length < 8) {
      setError('Mật khẩu mới cần tối thiểu 8 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Xác nhận mật khẩu mới chưa khớp.');
      return;
    }
    await run(async () => {
      await api('/auth/reset', 'POST', {
        ticket: recoveryStore.ticket,
        otp: cleanedOtp,
        password,
      });
      recoveryStore.ticket = '';
      recoveryStore.demoCode = '';
      recoveryStore.otp = '';
      setIdentifier(recoveryStore.email);
      setPassword('');
      setConfirmPassword('');
      setInfo('Đã đặt lại mật khẩu thành công. Bạn có thể đăng nhập ngay.');
      replaceTo(loginScreen);
    });
  }

  async function handleSaveOnboarding() {
    await run(async () => {
      if (session) {
        if (name.trim().length >= 2) {
          await api('/me', 'PATCH', { name: name.trim() });
        }
        await api('/preferences', 'PUT', { city, interests });
        replaceTo(session.role==='user'?'U84':home(session.role));
      } else {
        replaceTo('003');
      }
    });
  }

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const isModal = id === 'A077A';
  const showBack = id !== '001';

  const headerMeta: Record<string, { group: string; title: string }> = {
    '001': { group: 'EcoLoop', title: 'EcoLoop' },
    '002': { group: 'Giới thiệu', title: 'Sống xanh, thật dễ' },
    '003': { group: 'Hộ gia đình', title: 'Chào mừng trở lại' },
    '004': { group: 'Hộ gia đình', title: 'Tạo tài khoản xanh' },
    '005': { group: 'Xác thực', title: 'Xác thực số điện thoại' },
    '006': { group: 'Khôi phục', title: 'Quên mật khẩu' },
    '007': { group: 'Bắt đầu', title: 'Làm quen một chút nhé' },
    '046': { group: 'Khôi phục', title: 'Nhập mã khôi phục' },
    '047': { group: 'Khôi phục', title: 'Tạo mật khẩu mới' },
    U49: { group: 'Vai trò', title: 'Chọn vai trò của bạn' },
    S046: { group: 'Đối tác Ve Ve', title: 'Đồng hành cùng Ve Ve' },
    S046F: { group: 'Đối tác Ve Ve', title: 'Khôi phục mật khẩu Ve Ve' },
    S046R: { group: 'Đối tác Ve Ve', title: 'Tạo mật khẩu mới' },
    A076: { group: 'Trạm tái chế', title: 'Cổng vận hành EcoLoop' },
    A077: { group: 'Trạm tái chế', title: 'Khôi phục truy cập trạm' },
    A077A: { group: 'Trạm tái chế', title: 'Đã gửi mã khôi phục' },
  };
  const meta = headerMeta[id] ?? { group: 'EcoLoop', title: 'Xác thực' };

  let content: React.ReactNode = null;

  switch (id) {
    case '001':
      content = (
        <>
          <Hero
            tag="Hệ sinh thái tái chế Đà Nẵng"
            title="EcoLoop"
            sub="Phân loại thông minh, đặt Ve Ve đến tận nhà và đổi Eco-Coins thành quà xanh mỗi ngày."
          />
          <RoleRow
            title="Bắt đầu hành trình xanh"
            sub="Tìm hiểu 3 bước thu gom & tích điểm cùng EcoLoop"
            icon={<Sparkles size={20} color={C.green} />}
            onPress={() => go('002')}
          />
          <RoleRow
            title="Đăng nhập tài khoản hộ gia đình"
            sub="Tiếp tục đơn thu gom, ví Eco-Coins và ưu đãi của bạn"
            icon={<UserRound size={20} color={C.green} />}
            onPress={() => go('003')}
          />
          <RoleRow
            title="Chọn vai trò khác"
            sub="Đối tác thu gom Ve Ve hoặc Quản trị trạm vận hành"
            icon={<ShieldCheck size={20} color={C.green} />}
            onPress={() => go('U49')}
          />
          <PrimaryBtn title="Tạo tài khoản mới" onPress={() => go('004')} />
          {!!session && (
            <PrimaryBtn
              title={`Tiếp tục với ${session.name}`}
              secondary
              onPress={() => replaceTo(home(session.role))}
            />
          )}
        </>
      );
      break;

    case '002':
      content = (
        <>
          <Hero
            tag="3 bước đơn giản"
            title="Sống xanh, thật dễ"
            sub="Biến rác tái chế tại nhà thành phần thưởng thiết thực chỉ trong vài phút."
          />
          <View style={s.card}>
            <Text style={s.stepNum}>BƯỚC 1</Text>
            <Text style={s.rowTitle}>Quét & phân loại vật liệu</Text>
            <Text style={s.rowSub}>
              Dùng camera nhận diện nhựa PET, giấy bìa, lon kim loại và thêm vào giỏ rác.
            </Text>
          </View>
          <View style={s.card}>
            <Text style={s.stepNum}>BƯỚC 2</Text>
            <Text style={s.rowTitle}>Đặt lịch Ve Ve đến tận nhà</Text>
            <Text style={s.rowSub}>
              Chọn khung giờ thuận tiện, theo dõi đối tác đến cân trực tiếp minh bạch.
            </Text>
          </View>
          <View style={s.card}>
            <Text style={s.stepNum}>BƯỚC 3</Text>
            <Text style={s.rowTitle}>Nhận Eco-Coins & đổi quà xanh</Text>
            <Text style={s.rowSub}>
              Điểm cộng tự động sau khi trạm đối soát, dùng đổi voucher hoặc sản phẩm bền vững.
            </Text>
          </View>
          <PrimaryBtn title="Tạo tài khoản xanh" onPress={() => go('004')} />
          <PrimaryBtn title="Đã có tài khoản? Đăng nhập" secondary onPress={() => go('003')} />
        </>
      );
      break;

    case '003':
      content = (
        <>
          <Hero
            tag="Hộ gia đình"
            title="Chào mừng trở lại"
            sub="Đăng nhập bằng email hoặc số điện thoại để quản lý thu gom và Eco-Coins."
          />
          <InputField
            label="Email hoặc số điện thoại"
            value={identifier}
            onChangeText={setIdentifier}
            placeholder="user@ecoloop.demo hoặc 0912345678"
            keyboardType="email-address"
          />
          <InputField
            label="Mật khẩu"
            value={password}
            onChangeText={setPassword}
            placeholder="Nhập mật khẩu"
            secure
          />
          <PrimaryBtn title={busy ? 'Đang đăng nhập...' : 'Đăng nhập'} onPress={handleLogin} disabled={busy} />
          <PrimaryBtn title="Quên mật khẩu?" secondary onPress={() => go('006')} />
          <View style={s.dividerRow}>
            <Pressable accessibilityRole="button" onPress={() => go('004')}>
              <Text style={s.link}>Tạo tài khoản mới</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => go('U49')}>
              <Text style={s.link}>Đổi vai trò</Text>
            </Pressable>
          </View>
        </>
      );
      break;

    case '004':
      content = (
        <>
          <Hero
            tag="Đăng ký hộ gia đình"
            title="Tạo tài khoản xanh"
            sub="Đăng ký trực tiếp bằng email và số điện thoại. Mật khẩu tối thiểu 8 ký tự."
          />
          <InputField
            label="Họ và tên"
            value={name}
            onChangeText={setName}
            placeholder="Nguyễn Minh An"
            autoCapitalize="words"
          />
          <InputField
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="an.nguyen@example.com"
            keyboardType="email-address"
          />
          <InputField
            label="Số điện thoại"
            value={phone}
            onChangeText={setPhone}
            placeholder="0912345678"
            keyboardType="phone-pad"
          />
          <InputField
            label="Mật khẩu (tối thiểu 8 ký tự)"
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            secure
          />
          <InputField
            label="Xác nhận mật khẩu"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Nhập lại mật khẩu"
            secure
          />
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: consent }}
            onPress={() => setConsent((v) => !v)}
            style={s.checkRow}
          >
            <View style={[s.checkbox, consent && { backgroundColor: C.green, borderColor: C.green }]}>
              {consent && <Check size={14} color="white" />}
            </View>
            <Text style={s.rowSub}>
              Tôi đồng ý với Điều khoản sử dụng và Chính sách bảo mật của EcoLoop.
            </Text>
          </Pressable>
          <PrimaryBtn
            title={busy ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
            onPress={() => handleRegister(false)}
            disabled={busy}
          />
          <PrimaryBtn title="Đã có tài khoản? Đăng nhập" secondary onPress={() => go('003')} />
        </>
      );
      break;

    case '005':
      content = (
        <>
          <Hero
            tag="Mô phỏng xác thực OTP"
            title="Xác thực số điện thoại"
            sub={`Tài khoản của bạn đã được tạo. Nhập mã mô phỏng 6 số gửi tới ${registrationStore.phone || 'số điện thoại đã đăng ký'}.`}
          />
          <Notice tone="warn">
            Đây là bước mô phỏng xác thực số điện thoại trong bản trình diễn (tách biệt với đăng ký tài khoản và khôi phục mật khẩu). Nhập 6 chữ số bất kỳ (ví dụ 123456) để tiếp tục.
          </Notice>
          <InputField
            label="Mã OTP (6 chữ số)"
            value={otp}
            onChangeText={(v) => setOtp(v.replace(/\D/g, '').slice(0, 6))}
            placeholder="123456"
            keyboardType="number-pad"
          />
          <PrimaryBtn
            title="Xác nhận & thiết lập hồ sơ"
            onPress={() => {
              if (otp.length !== 6) {
                setError('Vui lòng nhập đủ 6 chữ số mã mô phỏng.');
                return;
              }
              go('007');
            }}
          />
          <PrimaryBtn
            title={resendLeft > 0 ? `Gửi lại mã sau ${resendLeft}s` : 'Gửi lại mã mô phỏng'}
            secondary
            disabled={resendLeft > 0}
            onPress={() => {
              setOtp('123456');
              setResendLeft(30);
              setInfo('Đã điền mã mô phỏng 123456.');
            }}
          />
        </>
      );
      break;

    case '006':
      content = (
        <>
          <Hero
            tag="Khôi phục mật khẩu"
            title="Quên mật khẩu"
            sub="Khôi phục mật khẩu qua OTP mô phỏng áp dụng cho tài khoản trình diễn EcoLoop trong môi trường phát triển."
          />
          <Notice>
            1. Nhập email tài khoản demo (ví dụ user@ecoloop.demo) · 2. Nhận mã OTP 6 số có hiệu lực 5 phút · 3. Đặt mật khẩu mới.
          </Notice>
          <InputField
            label="Email tài khoản demo"
            value={email}
            onChangeText={setEmail}
            placeholder="user@ecoloop.demo"
            keyboardType="email-address"
          />
          <PrimaryBtn
            title={busy ? 'Đang tạo mã...' : 'Gửi mã khôi phục'}
            onPress={() => handleRecoveryRequest(email, '046')}
            disabled={busy}
          />
          <PrimaryBtn title="Quay lại đăng nhập" secondary onPress={() => go('003')} />
        </>
      );
      break;

    case '046':
      content = (
        <>
          <Hero
            tag="Bước 2/3 · Khôi phục"
            title="Nhập mã khôi phục"
            sub={`Nhập mã OTP 6 số dành cho ${recoveryStore.email || 'tài khoản demo'}.`}
          />
          {!!recoveryStore.demoCode && (
            <Notice tone="warn">
              Mã OTP mô phỏng (môi trường phát triển): {recoveryStore.demoCode}
            </Notice>
          )}
          <InputField
            label="Mã khôi phục (6 chữ số)"
            value={otp}
            onChangeText={(v) => setOtp(v.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            keyboardType="number-pad"
          />
          <PrimaryBtn
            title="Tiếp tục đặt mật khẩu mới"
            onPress={() => {
              if (otp.length !== 6) {
                setError('Mã khôi phục cần đủ 6 chữ số.');
                return;
              }
              recoveryStore.otp = otp;
              go('047');
            }}
          />
          <PrimaryBtn
            title="Gửi lại mã mới"
            secondary
            disabled={busy}
            onPress={() => handleRecoveryRequest(recoveryStore.email || email, '046')}
          />
        </>
      );
      break;

    case '047':
      content = (
        <>
          <Hero
            tag="Bước 3/3 · Khôi phục"
            title="Tạo mật khẩu mới"
            sub="Chọn mật khẩu mạnh từ 8 ký tự trở lên cho tài khoản của bạn."
          />
          <InputField
            label="Mật khẩu mới"
            value={password}
            onChangeText={setPassword}
            placeholder="Tối thiểu 8 ký tự"
            secure
          />
          <InputField
            label="Xác nhận mật khẩu mới"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Nhập lại mật khẩu mới"
            secure
          />
          <PrimaryBtn
            title={busy ? 'Đang cập nhật...' : 'Lưu mật khẩu mới'}
            disabled={busy}
            onPress={() => handlePasswordReset(recoveryStore.otp || otp, '003')}
          />
          <PrimaryBtn title="Quay lại đăng nhập" secondary onPress={() => go('003')} />
        </>
      );
      break;

    case '007':
      content = (
        <>
          <Hero
            tag="Cá nhân hóa"
            title="Làm quen một chút nhé"
            sub="Chọn khu vực và nhóm vật liệu bạn quan tâm để EcoLoop gợi ý ưu đãi phù hợp."
          />
          <InputField
            label="Tên hiển thị"
            value={name}
            onChangeText={setName}
            placeholder="Nguyễn Minh An"
            autoCapitalize="words"
          />
          <View style={s.card}>
            <Text style={s.rowTitle}>Thành phố của bạn</Text>
            <View style={s.chipWrap}>
              {CITIES.map((item) => (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityState={{ selected: city === item }}
                  onPress={() => setCity(item)}
                  style={[s.chip, city === item && { backgroundColor: C.green }]}
                >
                  <Text style={[s.chipText, city === item && { color: 'white' }]}>{item}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          <View style={s.card}>
            <Text style={s.rowTitle}>Vật liệu & ưu đãi quan tâm</Text>
            <View style={s.chipWrap}>
              {INTERESTS.map((item) => {
                const active = interests.includes(item);
                return (
                  <Pressable
                    key={item}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => toggleInterest(item)}
                    style={[s.chip, active && { backgroundColor: C.green }]}
                  >
                    <Text style={[s.chipText, active && { color: 'white' }]}>{item}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <PrimaryBtn
            title={busy ? 'Đang lưu...' : 'Vào trang chủ EcoLoop'}
            disabled={busy}
            onPress={handleSaveOnboarding}
          />
        </>
      );
      break;

    case 'U49':
      content = (
        <>
          <Hero
            tag="Cổng vai trò EcoLoop"
            title="Chọn vai trò của bạn"
            sub="Mỗi vai trò có không gian làm việc và phân quyền riêng biệt."
          />
          <RoleRow
            title="Hộ gia đình"
            sub="Quét rác, đặt Ve Ve đến thu gom, tích Eco-Coins và đổi quà xanh"
            icon={<Leaf size={20} color={C.green} />}
            onPress={() => go('003')}
          />
          <RoleRow
            title="Đối tác thu gom Ve Ve"
            sub="Nhận đơn quanh bạn, cân thực tế, bàn giao trạm và rút thu nhập"
            icon={<Truck size={20} color={C.green} />}
            onPress={() => go('S046')}
          />
          <RoleRow
            title="Quản trị vận hành trạm"
            sub="Giám sát điểm thu, đối soát nhập kho, duyệt đối tác và ưu đãi"
            icon={<ShieldCheck size={20} color={C.green} />}
            onPress={() => go('A076')}
          />
        </>
      );
      break;

    case 'S046':
      content = (
        <>
          <Hero
            tag="Đối tác Ve Ve"
            title="Đồng hành cùng Ve Ve"
            sub="Thu gom chủ động, thu nhập minh bạch và cùng giữ thành phố sạch đẹp."
          />
          <View style={s.segment}>
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: shipperTab === 'login' }}
              onPress={() => {
                setShipperTab('login');
                setError('');
              }}
              style={[s.segBtn, shipperTab === 'login' && s.segActive]}
            >
              <Text style={[s.segText, shipperTab === 'login' && { color: 'white' }]}>
                Đăng nhập
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: shipperTab === 'register' }}
              onPress={() => {
                setShipperTab('register');
                setError('');
              }}
              style={[s.segBtn, shipperTab === 'register' && s.segActive]}
            >
              <Text style={[s.segText, shipperTab === 'register' && { color: 'white' }]}>
                Đăng ký đối tác
              </Text>
            </Pressable>
          </View>

          {shipperTab === 'login' ? (
            <>
              <InputField
                label="Email hoặc số điện thoại đối tác"
                value={identifier}
                onChangeText={setIdentifier}
                placeholder="shipper@ecoloop.demo hoặc 0912345679"
                keyboardType="email-address"
              />
              <InputField
                label="Mật khẩu"
                value={password}
                onChangeText={setPassword}
                placeholder="Nhập mật khẩu"
                secure
              />
              <PrimaryBtn
                title={busy ? 'Đang đăng nhập...' : 'Đăng nhập Ve Ve'}
                disabled={busy}
                onPress={handleLogin}
              />
              <PrimaryBtn title="Quên mật khẩu Ve Ve?" secondary onPress={() => go('S046F')} />
            </>
          ) : (
            <>
              <Notice>
                Sau khi tạo tài khoản, đối tác mới sẽ hoàn thiện hồ sơ xác minh danh tính (S047–S050) trước khi nhận đơn.
              </Notice>
              <InputField
                label="Họ và tên đối tác"
                value={name}
                onChangeText={setName}
                placeholder="Trần Minh Hải"
                autoCapitalize="words"
              />
              <InputField
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="veve.moi@example.com"
                keyboardType="email-address"
              />
              <InputField
                label="Số điện thoại"
                value={phone}
                onChangeText={setPhone}
                placeholder="0912345699"
                keyboardType="phone-pad"
              />
              <InputField
                label="Mật khẩu (tối thiểu 8 ký tự)"
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                secure
              />
              <InputField
                label="Xác nhận mật khẩu"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Nhập lại mật khẩu"
                secure
              />
              <PrimaryBtn
                title={busy ? 'Đang đăng ký...' : 'Đăng ký & xác minh hồ sơ'}
                disabled={busy}
                onPress={() => handleRegister(true)}
              />
            </>
          )}
          <View style={s.dividerRow}>
            <Pressable accessibilityRole="button" onPress={() => go('U49')}>
              <Text style={s.link}>Chọn vai trò khác</Text>
            </Pressable>
          </View>
        </>
      );
      break;

    case 'S046F':
      content = (
        <>
          <Hero
            tag="Khôi phục Ve Ve"
            title="Khôi phục mật khẩu Ve Ve"
            sub="Nhập email tài khoản đối tác demo để nhận mã OTP 6 chữ số."
          />
          <Notice>
            Khôi phục OTP mô phỏng chỉ hoạt động với tài khoản trình diễn (ví dụ shipper@ecoloop.demo) trong môi trường phát triển.
          </Notice>
          <InputField
            label="Email tài khoản Ve Ve"
            value={email}
            onChangeText={setEmail}
            placeholder="shipper@ecoloop.demo"
            keyboardType="email-address"
          />
          <PrimaryBtn
            title={busy ? 'Đang gửi mã...' : 'Gửi mã khôi phục'}
            disabled={busy}
            onPress={() => handleRecoveryRequest(email, 'S046R')}
          />
          <PrimaryBtn title="Quay lại đăng nhập Ve Ve" secondary onPress={() => go('S046')} />
        </>
      );
      break;

    case 'S046R':
      content = (
        <>
          <Hero
            tag="Đặt lại mật khẩu Ve Ve"
            title="Tạo mật khẩu mới"
            sub={`Nhập mã OTP cho ${recoveryStore.email || 'tài khoản Ve Ve'} và mật khẩu mới.`}
          />
          {!!recoveryStore.demoCode && (
            <Notice tone="warn">
              Mã OTP mô phỏng (môi trường phát triển): {recoveryStore.demoCode}
            </Notice>
          )}
          <InputField
            label="Mã OTP (6 chữ số)"
            value={otp}
            onChangeText={(v) => setOtp(v.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            keyboardType="number-pad"
          />
          <InputField
            label="Mật khẩu mới"
            value={password}
            onChangeText={setPassword}
            placeholder="Tối thiểu 8 ký tự"
            secure
          />
          <InputField
            label="Xác nhận mật khẩu mới"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Nhập lại mật khẩu mới"
            secure
          />
          <PrimaryBtn
            title={busy ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
            disabled={busy}
            onPress={() => handlePasswordReset(otp, 'S046')}
          />
          <PrimaryBtn title="Quay lại đăng nhập Ve Ve" secondary onPress={() => go('S046')} />
        </>
      );
      break;

    case 'A076':
      content = (
        <>
          <Hero
            tag="Cổng quản trị trạm"
            title="Cổng vận hành EcoLoop"
            sub="Đăng nhập tài khoản quản trị viên để giám sát trạm, đối soát kho và duyệt đối tác."
          />
          <InputField
            label="Mã trạm vận hành"
            value={stationCode}
            onChangeText={setStationCode}
            placeholder="DN-01"
            autoCapitalize="characters"
          />
          <InputField
            label="Email công việc"
            value={identifier}
            onChangeText={setIdentifier}
            placeholder="admin@ecoloop.demo"
            keyboardType="email-address"
          />
          <InputField
            label="Mật khẩu"
            value={password}
            onChangeText={setPassword}
            placeholder="Nhập mật khẩu"
            secure
          />
          <PrimaryBtn
            title={busy ? 'Đang xác thực...' : 'Đăng nhập cổng vận hành'}
            disabled={busy}
            onPress={handleLogin}
          />
          <PrimaryBtn title="Quên mật khẩu truy cập trạm?" secondary onPress={() => go('A077')} />
          <View style={s.dividerRow}>
            <Pressable accessibilityRole="button" onPress={() => go('U49')}>
              <Text style={s.link}>Chọn vai trò khác</Text>
            </Pressable>
          </View>
        </>
      );
      break;

    case 'A077':
      content = (
        <>
          <Hero
            tag="Khôi phục quyền trạm"
            title="Khôi phục truy cập trạm"
            sub="Nhập email quản trị demo và mã trạm để nhận mã khôi phục có hiệu lực 5 phút."
          />
          <InputField
            label="Mã trạm"
            value={stationCode}
            onChangeText={setStationCode}
            placeholder="DN-01"
            autoCapitalize="characters"
          />
          <InputField
            label="Email quản trị"
            value={email}
            onChangeText={setEmail}
            placeholder="admin@ecoloop.demo"
            keyboardType="email-address"
          />
          <PrimaryBtn
            title={busy ? 'Đang gửi yêu cầu...' : 'Gửi mã khôi phục'}
            disabled={busy}
            onPress={() => handleRecoveryRequest(email, 'A077A')}
          />
          <PrimaryBtn title="Quay lại cổng vận hành" secondary onPress={() => go('A076')} />
        </>
      );
      break;

    case 'A077A':
      content = (
        <>
          <Hero
            tag="Yêu cầu đã tiếp nhận"
            title="Đã gửi mã khôi phục"
            sub={`Mã khôi phục cho trạm ${recoveryStore.stationCode} đã được tạo cho ${recoveryStore.email || 'tài khoản quản trị'} (hiệu lực 5 phút).`}
          />
          {!!recoveryStore.demoCode && (
            <Notice tone="warn">
              Mã OTP mô phỏng (môi trường phát triển): {recoveryStore.demoCode}
            </Notice>
          )}
          <InputField
            label="Mã OTP (6 chữ số)"
            value={otp}
            onChangeText={(v) => setOtp(v.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            keyboardType="number-pad"
          />
          <InputField
            label="Mật khẩu mới"
            value={password}
            onChangeText={setPassword}
            placeholder="Tối thiểu 8 ký tự"
            secure
          />
          <InputField
            label="Xác nhận mật khẩu mới"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Nhập lại mật khẩu mới"
            secure
          />
          <PrimaryBtn
            title={busy ? 'Đang đặt lại...' : 'Đặt lại mật khẩu quản trị'}
            disabled={busy}
            onPress={() => handlePasswordReset(otp, 'A076')}
          />
          <PrimaryBtn title="Quay lại đăng nhập" secondary onPress={() => go('A076')} />
        </>
      );
      break;

    default:
      content = (
        <>
          <Notice tone="error">Không tìm thấy màn xác thực {id}.</Notice>
          <PrimaryBtn title="Về màn hình chính" onPress={() => go('001')} />
        </>
      );
  }

  const inner = (
    <>
      <View style={s.head}>
        {showBack && (
          <Pressable accessibilityLabel="Quay lại" accessibilityRole="button" onPress={back} style={s.iconBtn}>
            <ArrowLeft size={20} color={C.green} />
          </Pressable>
        )}
        <View style={{ flex: 1 }}>
          <Text style={s.eyebrow}>{meta.group.toUpperCase()}</Text>
          <Text accessibilityRole="header" style={s.heading}>
            {meta.title}
          </Text>
        </View>
        {id !== 'U49' && (
          <Pressable
            accessibilityLabel="Chọn vai trò"
            accessibilityRole="button"
            onPress={() => go('U49')}
            style={s.iconBtn}
          >
            {id.startsWith('A') ? (
              <KeyRound size={18} color={C.green} />
            ) : id.startsWith('S') ? (
              <Truck size={18} color={C.green} />
            ) : (
              <Lock size={18} color={C.green} />
            )}
          </Pressable>
        )}
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ gap: 12, paddingHorizontal: 20, paddingBottom: 32 }}
      >
        {busy && <ActivityIndicator color={C.green} />}
        {!!error && (
          <Notice tone="error">{error}</Notice>
        )}
        {!!info && <Notice tone="mint">{info}</Notice>}
        {content}
      </ScrollView>
    </>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[
        s.outer,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          backgroundColor: isModal ? '#CEDBD5' : C.paper,
        },
      ]}
    >
      <View style={[s.page, isModal && s.dialog]}>{inner}</View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  outer: {
    flex: 1,
    justifyContent: 'center',
  },
  page: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    flex: 1,
    backgroundColor: C.paper,
  },
  dialog: {
    maxWidth: 460,
    maxHeight: '88%',
    borderRadius: 22,
    width: '94%',
    flexGrow: 0,
    flexShrink: 1,
    flexBasis: 'auto',
    overflow: 'hidden',
  },
  head: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBtn: {
    borderWidth: 1,
    borderColor: C.border,
    padding: 8,
    borderRadius: 12,
    backgroundColor: C.paper,
  },
  eyebrow: {
    color: C.green,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  heading: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
    color: C.ink,
  },
  hero: {
    padding: 20,
    borderRadius: 22,
    gap: 8,
    overflow: 'hidden',
    minHeight: 120,
    justifyContent: 'center',
  },
  disk: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 110,
    backgroundColor: '#8ADD85',
    opacity: 0.2,
    right: -56,
    top: -62,
  },
  heroTag: {
    color: '#D5ED9B',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
  },
  heroSub: {
    color: '#D8EFE5',
    fontSize: 14,
    lineHeight: 20,
  },
  field: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 15,
    backgroundColor: C.paper,
  },
  fieldLabel: {
    fontSize: 12,
    color: C.muted,
    marginBottom: 2,
  },
  input: {
    fontSize: 16,
    color: C.ink,
    paddingVertical: 4,
    minHeight: 30,
  },
  btn: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 15,
    backgroundColor: C.green,
  },
  btnSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: C.border,
  },
  btnText: {
    fontWeight: '700',
    fontSize: 15,
    color: '#FFFFFF',
  },
  notice: {
    padding: 13,
    borderRadius: 14,
  },
  noticeText: {
    fontSize: 13,
    lineHeight: 19,
  },
  row: {
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 16,
    backgroundColor: C.paper,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
  },
  tile: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.mint,
  },
  rowTitle: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '700',
    color: C.ink,
  },
  rowSub: {
    fontSize: 13,
    lineHeight: 18,
    color: C.muted,
    flexShrink: 1,
  },
  card: {
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 18,
    gap: 8,
    backgroundColor: C.paper,
  },
  stepNum: {
    fontSize: 11,
    fontWeight: '800',
    color: C.green,
  },
  dividerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  link: {
    color: C.green,
    fontWeight: '700',
    fontSize: 14,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 8,
    backgroundColor: C.mint,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
    color: C.green,
  },
  segment: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
    backgroundColor: C.mint,
    gap: 4,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 11,
    alignItems: 'center',
  },
  segActive: {
    backgroundColor: C.green,
  },
  segText: {
    fontWeight: '700',
    fontSize: 14,
    color: C.green,
  },
});
