import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useIsFocused} from '@react-navigation/native';
import {palette as palette,type as typography} from '../design-system/figma';
import {pickPhoto} from '../services/device';
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { BlurView } from "expo-blur";

import {
  ArrowLeft,
  Bell,
  Camera,
  Check,
  Clock,
  Coins,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Shield,
  Truck,
  Trophy,
  User,
  Wallet,
} from "lucide-react-native";
import { create } from "zustand";
import type { ScreenProps } from "../types";
import {
  c,
  s,
  Chips,
  Field,
  Note,
  Row,
  Box,
  Fact,
  Btn,
  MapCard,
  Hero,
  money,
  when,
} from "./veve/controls";
import { titles } from "./veve/titles";

type Item = { material_id: number; name: string; weight: string | number };
type Job = {
  id: number;
  status: string;
  address: string;
  scheduled_at: string;
  weight: number;
  shipper_id: number;
  user_name: string;
  items: Item[];
};
type Station = {
  id: number;
  name: string;
  address: string;
  fill_level: number;
  battery: number;
  temperature: number;
};
type Entry = {
  id: number;
  order_id?: number;
  amount: number;
  status?: string;
  created_at: string;
};
type Notice = { id: number; title: string; body?: string; read?: boolean };
type Data = {
  me: {
    id?: number;
    name?: string;
    online?: boolean;
    approved?: boolean;
    balance?: number;
  };
  orders: Job[];
  stations: Station[];
  earnings: Entry[];
  withdrawals: Entry[];
  preferences: Record<string, any>;
  notifications: Notice[];
};
const empty: Data = {
  me: {},
  orders: [],
  stations: [],
  earnings: [],
  withdrawals: [],
  preferences: {},
  notifications: [],
};
type Draft = {
  account: number;
  order: number;
  station: number;
  transaction: number;
  withdrawal: number;
  weights: Record<string, string>;
  evidence: string;
  amount: string;
  contact: string;
  district: string;
  recipient: string;
  provider: string;
  sound: string;
  doc: string;
};
const initial: Draft = {
  account: 0,
  order: 0,
  station: 0,
  transaction: 0,
  withdrawal: 0,
  weights: {},
  evidence: "",
  amount: "",
  contact: "",
  district: "Hải Châu",
  recipient: "",
  provider: "Vietcombank",
  sound: "Bật",
  doc: "",
};
const useDraft = create<Draft & { update: (v: Partial<Draft>) => void }>(
  (set) => ({ ...initial, update: (v) => set(v) }),
);
const status: Record<string, string> = {
  PENDING: "Đang chờ",
  ACCEPTED: "Đã nhận",
  IN_PROGRESS: "Đang thu gom",
  COLLECTED: "Đã gom",
  HANDED_OVER: "Chờ xác nhận",
  VERIFIED: "Đã kiểm tra",
  COMPLETED: "Đã đối soát",
  CANCELLED: "Đã hủy",
  APPROVED: "Đã duyệt",
  REJECTED: "Từ chối",
};
const tabs = [
  { id: "S051", name: "Nhận đơn", icon: Truck },
  { id: "S064", name: "Thu nhập", icon: Coins },
  { id: "S073", name: "Chuyến xe", icon: Package },
  { id: "S075", name: "Cá nhân", icon: User },
];
const dialogs = new Set(
  "S047P S050 S054C S057 S057B S059 S059C S061P S063A S066A S066E S067A S072A S075L S075N".split(
    " ",
  ),
);
const idLabel = (id?: number) =>
  id ? "#ECO-" + String(id).padStart(4, "0") : "Chưa chọn đơn";
const kg = (n: number) =>
  n.toLocaleString("vi-VN", { maximumFractionDigits: 2 }) + " kg";
const sum = (rows: Entry[]) =>
  rows.reduce((total, row) => total + Number(row.amount), 0);
const weight = (o?: Job) =>
  o?.items?.reduce((n, i) => n + Number(i.weight), 0) || Number(o?.weight || 0);
const err = (e: unknown) =>
  e instanceof Error ? e.message : "Không thể kết nối. Vui lòng thử lại.";
export default function Shipper({
  id,
  go,
  back,
  api,
  session,
  logout,
}: ScreenProps) {
  const d = useDraft();
  const [data, setData] = useState<Data>(empty);
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState(""),
    [input, setInput] = useState(""),
    [accepted, setAccepted] = useState(false),
    [stars, setStars] = useState(5);
  const [refresh, setRefresh] = useState(0);
  const insets=useSafeAreaInsets(),focused=useIsFocused();
  const request = useRef(api);
  request.current = api;
  useEffect(() => {
    if (d.account !== session.id) d.update({ ...initial, account: session.id });
  }, [session.id]);
  useEffect(() => {
    setInput("");
    setAccepted(false);
    setFilter("");
    setError("");
  }, [id]);
  useEffect(() => {
    if(!focused)return;
    let live = true;
    setLoading(true);
    const paths: Record<keyof Data, string> = {
      me: "/me",
      orders: "/orders",
      preferences: "/preferences",
      stations: "/stations",
      earnings: "/earnings",
      withdrawals: "/withdrawals",
      notifications: "/notifications",
    };
    const keys: (keyof Data)[] = ["me", "orders", "preferences"];
    if (
      [
        "S051",
        "S051O",
        "S053",
        "S062",
        "S064",
        "S065",
        "S065D",
        "S067",
        "S067A",
        "S067OTP",
        "S068",
        "S069",
        "S075",
      ].includes(id)
    )
      keys.push("earnings", "withdrawals");
    if (id.startsWith("S07") && id < "S075") keys.push("stations");
    if (id === "S068") keys.push("notifications");
    async function load(initialLoad: boolean) {
      try {
        const pairs = await Promise.all(
          keys.map(async (k) => [k, await request.current(paths[k])]),
        );
        if (live) {
          setData((v) => ({ ...v, ...Object.fromEntries(pairs) }));
          if (initialLoad) setError("");
        }
      } catch (e) {
        if (live) setError(err(e));
      } finally {
        if (live) setLoading(false);
      }
    }
    void load(true);
    const poll = ["S050", "S051", "S052", "S073"].includes(id)
      ? setInterval(() => void load(false), 15000)
      : undefined;
    return () => {
      live = false;
      clearInterval(poll);
    };
  }, [session.id, id, refresh, focused]);
  const running = useRef(false);
  async function act(work: () => Promise<unknown>, next?: string) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError("");
    try {
      await work();
      if (next) go(next);
      else setRefresh((n) => n + 1);
    } catch (e) {
      setError(err(e));
    } finally {
      running.current = false;
      setBusy(false);
    }
  }
  const navigate = (code: string) => () => go(code);
  const prefs = data.preferences || {};
  const mine = data.orders.filter(
    (o) => Number(o.shipper_id) === Number(session.id),
  );
  const available = data.orders.filter((o) => o.status === "PENDING");
  const job = data.orders.find((o) => Number(o.id) === d.order);
  const station =
    data.stations.find((p) => Number(p.id) === d.station) || data.stations[0];
  const balance = Math.max(
    0,
    sum(data.earnings) -
      sum(data.withdrawals.filter((w) => w.status !== "REJECTED")),
  );
  const withdrawal =
    data.withdrawals.find((w) => Number(w.id) === d.withdrawal) ||
    data.withdrawals[0];
  const earning =
    data.earnings.find((e) => Number(e.id) === d.transaction) ||
    data.earnings[0];
  const tag = status[job?.status || ""] || "";
  const savePref = (v: Record<string, unknown>) =>
    api("/preferences", "PUT", v);
  const nextStatus = (verb: string, body = {}, next?: string) =>
    act(async () => {
      if (!job) throw Error("Vui lòng chọn đơn.");
      await api("/orders/" + job.id + "/" + verb, "POST", body);
    }, next);
  const chooseJob = (j: Job, next: string) => {
    if (d.order !== Number(j.id)) d.update({ weights: {}, evidence: "" });
    d.update({ order: Number(j.id) });
    go(next);
  };
  const historyRoutes: Record<string, string> = {
    PENDING: "S055",
    ACCEPTED: "S058",
    IN_PROGRESS: "S059",
    COLLECTED: "S070",
    HANDED_OVER: "S072A",
    VERIFIED: "S072A",
    COMPLETED: "S074",
  };
  const chooseHistory = (j: Job) =>
    chooseJob(j, historyRoutes[j.status] || "S056");
  const orderRow = (j: Job, open: (j: Job) => void) => (
    <Row
      key={j.id}
      title={j.address}
      icon={Truck}
      sub={
        idLabel(j.id) +
        " · " +
        kg(weight(j)) +
        " · " +
        (status[j.status] || j.status)
      }
      press={() => open(j)}
    />
  );
  const btn = (
    text: string,
    press: () => void,
    disabled = false,
    alt = false,
  ) => (
    <Btn press={press} disabled={busy || disabled} alt={alt}>
      {text}
    </Btn>
  );
  const row = (title: string, next: string, sub?: string, icon = MapPin) => (
    <Row title={title} sub={sub} icon={icon} press={navigate(next)} />
  );
  const note = (msg: string) => <Note>{msg}</Note>;
  const hero = (label: string, title: string, sub?: string) => (
    <Hero {...{ label, title, sub }} />
  );
  const fact = (name: string, value: string) => <Fact {...{ name, value }} />;
  const chips = (
    items: string[],
    value: string,
    change: (v: string) => void,
  ) => <Chips {...{ items, value, change }} />;
  const field = (
    label: string,
    value: string,
    change: (v: string) => void,
    number = false,
  ) => <Field {...{ label, value, change, number }} />;
  const pick = async (target: "evidence" | "doc", camera=false) => {
    const uri=await pickPhoto(camera);
    if(uri)d.update({[target]:uri});
  };
  const capture = (target: "evidence" | "doc") => (
    <>
      {d[target] ? (
        <Image
          accessibilityLabel="Ảnh đã chọn"
          source={{ uri: d[target] }}
          style={{ height: 160, borderRadius: 14 }}
        />
      ) : (
        <Box>
          <Camera size={28} color={c.green} />
          {note("Chọn ảnh rõ nét để đối soát.")}
        </Box>
      )}
      {btn("Chụp ảnh", () => act(() => pick(target,true)))}
      {btn("Chọn ảnh từ thiết bị", () => act(() => pick(target)))}
    </>
  );
  const scopedIds = [
    "S055",
    "S055B",
    "S056",
    "S056B",
    "S057",
    "S057B",
    "S058",
    "S058B",
    "S059",
    "S059C",
    "S059M",
    "S060",
    "S061",
    "S061P",
    "S062",
    "S063",
    "S070",
    "S072",
    "S072A",
    "S074",
  ];
  function body(): React.ReactNode {
    if (scopedIds.includes(id) && !job)
      return (
        <>
          {note("Chọn một đơn để xem thông tin và tiếp tục.")}
          {btn("Xem danh sách đơn", navigate("S073"))}
          {btn("Tìm đơn quanh đây", navigate("S052"), false, true)}
        </>
      );
    switch (id) {
      case "S047":
        return (
          <>
            {note(
              "BẢO MẬT THÔNG TIN · Bản demo chỉ dùng ảnh giả lập. Đừng tải giấy tờ cá nhân thật.",
            )}
            {fact("Họ tên đối tác", data.me.name || session.name)}
            {row(
              "Ảnh xác thực",
              "S047P",
              d.doc ? "Đã chọn ảnh" : "Thêm ảnh hồ sơ minh họa",
              Camera,
            )}
            {btn(
              "Lưu thông tin xác thực",
              () => act(() => api("/partner-verification","PUT",{photo:d.doc}), "S048"),
              !d.doc,
            )}
          </>
        );
      case "S047P":
        return (
          <>
            {capture("doc")}
            {btn("Sử dụng ảnh", navigate("S047"), !d.doc)}
          </>
        );
      case "S048":
        return (
          <>
            {note("HỒ SƠ ĐỐI TÁC · 2/3")}
            {fact("Thành phố", "Đà Nẵng")}
            <MapCard />
            {chips(["Hải Châu", "Thanh Khê", "Sơn Trà"], d.district, (v) =>
              d.update({ district: v }),
            )}
            <Box title="Khu vực chính">
              {fact("Phạm vi", d.district + " · Bán kính 3 km")}
              {fact("Phương tiện", "Xe máy · Tối đa 40 kg")}
            </Box>
            {btn("Lưu khu vực hoạt động", () =>
              act(() => savePref({ district: d.district }), "S049"),
            )}
          </>
        );
      case "S049":
        return (
          <>
            {hero(
              "Hồ sơ đối tác · 3/3",
              "Vững tay mỗi chuyến.",
              "4 điều cần nhớ để bắt đầu cùng Ve Ve.",
            )}
            {[
              "Bật trạng thái sẵn sàng",
              "Theo lộ trình đề xuất",
              "Cân và chụp xác nhận",
              "Bàn giao đúng trạm",
            ].map((t, i) => (
              <Row key={t} title={"0" + (i + 1) + " · " + t} icon={Check} />
            ))}
            {note("Luôn dừng xe an toàn trước khi thao tác.")}
            {btn(
              "Tôi đã hiểu, tiếp tục",
              navigate(data.me.approved ? "S051" : "S050"),
            )}
          </>
        );
      case "S050":
        return (
          <>
            {hero(
              "Hồ sơ đối tác",
              data.me.approved
                ? "Hồ sơ đã được duyệt"
                : "Đã nhận hồ sơ của bạn",
              "EcoLoop sẽ thông báo khi kết thúc xét duyệt.",
            )}
            {note(
              data.me.approved
                ? "Bạn có thể nhận đơn thu gom."
                : "Chưa thể nhận đơn trong thời gian chờ duyệt.",
            )}
            {btn(
              data.me.approved ? "Tiếp tục" : "Kiểm tra trạng thái",
              data.me.approved
                ? navigate("S051")
                : () => setRefresh((n) => n + 1),
            )}
            {row("Liên hệ hỗ trợ", "S054", undefined, Phone)}
          </>
        );
      case "S051":
      case "S051O": {
        if (!data.me.approved)
          return (
            <>
              {hero("Hồ sơ Ve Ve", "Đối tác đang chờ xét duyệt")}
              {btn("Xem hồ sơ", navigate("S050"))}
              {btn("Hoàn thiện hồ sơ", navigate("S047"), false, true)}
            </>
          );
        const today = new Date().toDateString();
        const todayJobs = mine.filter(
          (o) => new Date(o.scheduled_at).toDateString() === today,
        );
        const ready = data.me.online;
        return (
          <>
            {ready ? (
              <>
                <Row
                  title="Đang nhận đơn"
                  sub={(prefs.district || "Hải Châu") + " · GPS mô phỏng"}
                  icon={Truck}
                  press={() =>
                    act(
                      () => api("/availability", "PATCH", { online: false }),
                      "S051O",
                    )
                  }
                />
                <MapCard />
                <Pressable accessibilityRole="button" onPress={navigate('S052')} style={{borderRadius:18,backgroundColor:palette.deep,padding:12,flexDirection:'row',alignItems:'center',gap:12}}>
                  <View style={{backgroundColor:palette.leaf,padding:10,borderRadius:14}}><MapPin color={palette.deep} size={18}/></View>
                  <View style={{flex:1}}>
                    <Text style={{...typography.Row,color:'white'}}>Xem {available.length} đơn gần bạn</Text>
                    <Text style={{...typography.Small,color:palette.onDark}}>Khoảng cách mô phỏng · Xem danh sách</Text>
                  </View>
                </Pressable>
                <View style={layout.stat}>
                 {[
                   ['Đơn hôm nay',String(todayJobs.length).padStart(2,'0'),todayJobs.filter(o=>o.status==='COMPLETED').length+' hoàn thành'],
                   ['Thu nhập',money(sum(data.earnings.filter(e=>new Date(e.created_at).toDateString()===today))),'Đã đối soát']
                 ].map(([label,value,detail])=><View key={label} style={{flex:1,gap:5,backgroundColor:palette.wash,padding:14,borderRadius:18}}>
                   <Text style={{...typography.Label,color:palette.body}}>{label}</Text>
                   <Text numberOfLines={1} adjustsFontSizeToFit style={{...typography.Title,color:palette.ink}}>{value}</Text>
                   <Text style={{...typography.Detail,color:palette.forest}}>{detail}</Text>
                 </View>)}
                </View>
              </>
            ) : (
              <>
                {hero(
                  "Ngoại tuyến",
                  "Nghỉ ngơi một chút",
                  "Bạn sẽ không nhận đơn mới trong thời gian tạm nghỉ.",
                )}
                {btn("Bật nhận đơn", () =>
                  act(
                    () => api("/availability", "PATCH", { online: true }),
                    "S051",
                  ),
                )}
              </>
            )}
            {mine
              .filter((o) =>
                ["ACCEPTED", "IN_PROGRESS", "COLLECTED"].includes(o.status),
              )
              .map((o) => orderRow(o, chooseHistory))}
            {row(
              "Mục tiêu hôm nay",
              "S053",
              "Theo dõi tiến độ thu nhập",
              Trophy,
            )}
            {row("Hỗ trợ khẩn cấp", "S054", "An toàn khi thu gom", Shield)}
            {row(data.me.name||session.name,"S075","Ve Ve · Hồ sơ đối tác", User)}
          </>
        );
      }
      case "S052": {
        const chip = filter || "Gần nhất";
        const distance = (j: Job) => 1 + (Number(j.id) % 8) * 0.68;
        const list = available
          .filter((j) =>
            chip === "Trong 3 km"
              ? distance(j) <= 3
              : chip === "5–10 km"
                ? distance(j) >= 5
                : true,
          )
          .sort((a, b) => distance(a) - distance(b));
        return (
          <>
            {chips(["Trong 3 km", "5–10 km", "Gần nhất"], chip, setFilter)}
            <MapCard />
            <Text style={s.strong}>
              {list.length} đơn phù hợp trong khu vực
            </Text>
            {list.map((j) =>
              orderRow(j, (x) =>
                chooseJob(x, list.indexOf(x) % 2 ? "S055B" : "S055"),
              ),
            )}
            {!list.length && note("Chưa có đơn phù hợp với khoảng cách này.")}
            {note("Khoảng cách minh họa. Danh sách được cập nhật tự động.")}
          </>
        );
      }
      case "S053": {
        const today = sum(
          data.earnings.filter(
            (e) =>
              new Date(e.created_at).toDateString() ===
              new Date().toDateString(),
          ),
        );
        return (
          <>
            {hero("Thu nhập hôm nay", money(today))}
            <Box title="Mục tiêu 400.000đ">
              <View style={layout.track}>
                <View
                  style={[
                    layout.fill,
                    { width: (Math.min(100, today / 4000) + "%") as any },
                  ]}
                />
              </View>
              {fact("Còn lại", money(Math.max(0, 400000 - today)))}
            </Box>
            <Box>
              {fact(
                "Đã gom",
                kg(
                  mine
                    .filter((o) =>
                      ["COLLECTED", "HANDED_OVER", "COMPLETED"].includes(
                        o.status,
                      ),
                    )
                    .reduce((n, o) => n + weight(o), 0),
                ),
              )}
              {fact(
                "Đơn hoàn tất",
                String(mine.filter((o) => o.status === "COMPLETED").length),
              )}
            </Box>
            {row(
              "Khung giờ nhiều đơn",
              "S052",
              "09:00–11:00 · 16:00–18:00",
              Clock,
            )}
          </>
        );
      }
      case "S054":
        return (
          <>
            {hero(
              "An toàn là trên hết",
              "Dừng xe ở nơi an toàn",
              "Nếu có nguy hiểm tức thời, liên hệ cơ quan khẩn cấp.",
            )}
            <Box>
              {fact("Vị trí", prefs.district || "Hải Châu, Đà Nẵng")}
              {fact("Đơn đang xem", idLabel(job?.id))}
            </Box>
            {["Cấp cứu y tế · 115", "Công an · 113", "Đội hỗ trợ EcoLoop"].map(
              (t) => (
                <Row
                  key={t}
                  title={t}
                  sub="Xem liên hệ"
                  icon={Phone}
                  press={() => {
                    d.update({ contact: t });
                    go("S054C");
                  }}
                />
              ),
            )}
          </>
        );
      case "S054C":
        return (
          <>
            {hero(
              "Liên hệ · demo",
              d.contact || "Kết nối hỗ trợ",
              "Cuộc gọi được mô phỏng trong ứng dụng.",
            )}
            <Box title="Thông tin gửi hỗ trợ">
              {fact("Vị trí", prefs.district || "Hải Châu, Đà Nẵng")}
              {fact("Đơn", idLabel(job?.id))}
            </Box>
            {btn("Quay lại", back)}
          </>
        );
      case "S055":
      case "S055B":
        return (
          <>
            <MapCard label={job!.address} />
            {hero("Đơn mới", kg(weight(job)), job!.address)}
            <Box title="Thông tin đơn">
              {fact("Địa chỉ", job!.address)}
              {fact("Khung giờ", when(job!.scheduled_at))}
            </Box>
            {btn("Xem & nhận", navigate(id === "S055" ? "S056" : "S056B"))}
            {btn("Bỏ qua", () => nextStatus("reject", {}, "S052"), false, true)}
          </>
        );
      case "S056":
      case "S056B":
        return (
          <>
            <MapCard label={job!.address} />
            <Box title="Thông tin thu gom">
              {fact("Người gửi", job!.user_name)}
              {fact("Địa chỉ", job!.address)}
              {fact("Khối lượng dự kiến", kg(weight(job)))}
              {fact("Khung giờ", when(job!.scheduled_at))}
            </Box>
            {row("Liên hệ khách", "S059C", "Cuộc gọi minh họa", Phone)}
            {btn(
              "Tiếp tục nhận đơn",
              navigate(id === "S056" ? "S057" : "S057B"),
              job!.status !== "PENDING" || !data.me.online,
            )}
          </>
        );
      case "S057":
      case "S057B":
        return (
          <>
            {hero(
              idLabel(job!.id),
              "Nhận chuyến xanh này?",
              kg(weight(job)) + " · " + job!.address,
            )}
            {note(
              "✓ Xe còn tải trọng phù hợp\n✓ Có thể đến đúng khung giờ\n✓ Đã xem địa chỉ thu gom",
            )}
            {btn(
              "Chấp nhận đơn",
              () => nextStatus("accept", {}, id === "S057" ? "S058" : "S058B"),
              job!.status !== "PENDING" || !data.me.online,
            )}
            {btn(
              "Từ chối đơn",
              () => nextStatus("reject", {}, "S052"),
              false,
              true,
            )}
          </>
        );
      case "S058":
      case "S058B":
        return (
          <>
            {hero("200 m nữa · Rẽ phải", job!.address, "Lộ trình mô phỏng")}
            <MapCard route label={job!.address} />
            <Box title="Dự kiến đến">
              {fact("Thời gian", "Còn 8 phút · mô phỏng")}
              {fact("Điểm đến", job!.address)}
            </Box>
            {note("Không thao tác khi đang lái xe.")}
            {btn(
              "Tôi đã đến nơi",
              () => nextStatus("start", {}, "S059"),
              job!.status !== "ACCEPTED",
            )}
          </>
        );
      case "S059":
        return (
          <>
            {hero(
              idLabel(job!.id),
              "Bạn đã đến nơi",
              "Kiểm tra địa chỉ và liên hệ trước khi cân.",
            )}
            <Row title={job!.user_name} sub={job!.address} icon={User} />
            {row("Gọi khách", "S059C", "Liên hệ theo mã đơn", Phone)}
            {row("Nhắn tin", "S059M", "Gửi thông báo đến khách", MessageCircle)}
            {btn("Bắt đầu cân rác", navigate("S060"))}
            {btn("Khách chưa có mặt? Báo sự cố", navigate("S063"), false, true)}
          </>
        );
      case "S059C":
        return (
          <>
            {hero("Liên hệ", job!.user_name, idLabel(job!.id))}
            {note("Mô phỏng cuộc gọi theo đơn. Cuộc gọi này không tính cước.")}
            {btn("Quay lại đơn", back)}
          </>
        );
      case "S059M":
        return (
          <>
            <Row title={job!.user_name} sub={idLabel(job!.id)} icon={User} />
            {note("Ve Ve đã tới điểm thu gom. Anh/chị vui lòng ra nhận nhé!")}
            {field("Tin nhắn", input, setInput)}
            {btn(
              "Gửi tin nhắn",
              () => nextStatus("messages", { message: input.trim() }, "S059"),
              !input.trim(),
            )}
          </>
        );
      case "S060": {
        const items = job!.items || [];
        const values = items.map((i) => ({
          material_id: i.material_id,
          weight: Number(
            (d.weights[i.material_id] ?? String(i.weight)).replace(",", "."),
          ),
        }));
        const total = values.reduce((n, i) => n + i.weight, 0);
        return (
          <>
            {note(
              idLabel(job!.id) +
                " · ĐANG THU GOM. Cân riêng từng loại và xác nhận cùng khách.",
            )}
            {items.map((i) => (
              <Field
                key={i.material_id}
                label={i.name + " (kg)"}
                number
                value={d.weights[i.material_id] ?? String(i.weight)}
                change={(v) =>
                  d.update({ weights: { ...d.weights, [i.material_id]: v } })
                }
              />
            ))}
            <Box title={"Tổng thực tế · " + kg(total)}>
              {fact("Ước tính ban đầu", kg(weight(job)))}
            </Box>
            <Row
              title={
                accepted ? "☑ Khách đã đồng ý số cân" : "☐ Xác nhận cùng khách"
              }
              icon={Check}
              press={() => setAccepted((v) => !v)}
            />
            {btn(
              "Xác nhận " + kg(total),
              navigate("S061"),
              !accepted ||
                !items.length ||
                values.some((i) => !Number.isFinite(i.weight) || i.weight <= 0),
            )}
          </>
        );
      }
      case "S061":
        return (
          <>
            {d.evidence ? (
              <Image
                source={{ uri: d.evidence }}
                style={{ height: 145, borderRadius: 14 }}
              />
            ) : (
              <Box>
                <Camera color={c.green} />
                {fact("Ảnh xác nhận", "Chưa có ảnh")}
              </Box>
            )}
            <Box title="Bằng chứng bàn giao">
              {fact("Mã đơn", idLabel(job!.id))}
              {fact("Vị trí", job!.address)}
            </Box>
            {row(
              d.evidence ? "Đổi ảnh" : "Thêm ảnh bằng chứng",
              "S061P",
              "Ảnh rõ rác và số cân",
              Camera,
            )}
            {note("Tránh chụp khuôn mặt và giấy tờ của khách.")}
            {btn(
              "Gửi ảnh & hoàn thành",
              () =>
                nextStatus(
                  "collect",
                  {
                    items: job!.items.map((i) => ({
                      material_id: i.material_id,
                      weight: Number(
                        (d.weights[i.material_id] ?? String(i.weight)).replace(
                          ",",
                          ".",
                        ),
                      ),
                    })),
                    evidence: d.evidence,
                  },
                  "S062",
                ),
              !d.evidence || job!.status !== "IN_PROGRESS",
            )}
          </>
        );
      case "S061P":
        return (
          <>
            {capture("evidence")}
            {btn("Sử dụng ảnh", navigate("S061"), !d.evidence)}
          </>
        );
      case "S062":
        return (
          <>
            {hero(
              "Thu gom thành công",
              "Thêm một chuyến xanh",
              kg(weight(job)) + " · " + idLabel(job!.id),
            )}
            <Box>
              {fact("Trạng thái", tag)}
              {fact("Địa chỉ", job!.address)}
            </Box>
            {note("Thu nhập sẽ được ghi nhận khi trạm xác minh bàn giao.")}
            {row(
              "Tạo chuyến bàn giao",
              "S070",
              "Đến trạm tái chế gần nhất",
              Package,
            )}
            {btn("Tiếp tục nhận đơn", navigate("S051"))}
          </>
        );
      case "S063":
        return (
          <>
            {note(
              idLabel(job!.id) + " · Hãy liên hệ khách trước khi báo sự cố.",
            )}
            <Box title="Điểm hẹn">{fact("Địa chỉ", job!.address)}</Box>
            {field("Mô tả tình huống", input, setInput)}
            {btn(
              "Gửi báo cáo sự cố",
              () =>
                act(
                  () =>
                    api("/incidents", "POST", {
                      message: input.trim(),
                      order_id: job!.id,
                    }),
                  "S063A",
                ),
              !input.trim(),
            )}
            {btn("Quay lại", back, false, true)}
          </>
        );
      case "S063A":
        return (
          <>
            {hero(
              "Đã tiếp nhận",
              "Báo cáo đã gửi",
              "Đội hỗ trợ sẽ kiểm tra và liên hệ khách.",
            )}
            {note("Không ghi nhận đơn đã thu gom.")}
            {btn("Về radar", navigate("S051"))}
          </>
        );
      case "S064": {
        const period = filter || "Tuần này";
        const days = period === "Tuần này" ? 7 : 30;
        const end = new Date();
        end.setHours(23, 59, 59, 999);
        const periodRows = data.earnings.filter(
          (e) =>
            new Date(e.created_at).getTime() > end.getTime() - days * 86400000,
        );
        const buckets = Array.from({ length: days === 7 ? 7 : 6 }, (_, i) =>
          sum(
            periodRows.filter(
              (e) =>
                Math.min(
                  days === 7 ? 6 : 5,
                  Math.floor(
                    (end.getTime() - new Date(e.created_at).getTime()) /
                      86400000 /
                      (days === 7 ? 1 : 5),
                  ),
                ) === i,
            ),
          ),
        ).reverse();
        const max = Math.max(1, ...buckets);
        return (
          <>
            {hero(
              "Số dư có thể rút",
              money(balance),
              "Đã đối soát · Không gồm giao dịch chờ",
            )}
            {chips(["Tuần này", "Tháng này"], period, setFilter)}
            <Box title="Thu nhập trong kỳ">
              <Text style={s.small}>Thu nhập theo ngày · nghìn đồng</Text>
              <View style={layout.chart}>
                {buckets.map((v, i) => (
                  <View
                    key={i}
                    style={{
                      flex: 1,
                      alignItems: "center",
                      justifyContent: "flex-end",
                    }}
                  >
                    <Text style={s.small}>{Math.round(v / 1000)}</Text>
                    <View
                      style={{
                        width: "76%",
                        height: Math.max(2, (v / max) * 68),
                        borderRadius: 4,
                        backgroundColor: c.green,
                      }}
                    />
                  </View>
                ))}
              </View>
            </Box>
            <Box>
              {fact("Tổng thu", money(sum(periodRows)))}
              {fact("Đơn đã đối soát", String(periodRows.length))}
            </Box>
            {row("Rút tiền về ngân hàng", "S067", "Số dư khả dụng", Coins)}
            {row("Lịch sử rút tiền", "S065", "Đối soát giao dịch", Clock)}
            {row("Thông báo ví", "S068", undefined, Bell)}
          </>
        );
      }
      case "S065": {
        const f = filter || "Tất cả";
        const rows = data.withdrawals.filter(
          (e) =>
            f === "Tất cả" ||
            e.status === (f === "Đang xử lý" ? "PENDING" : "APPROVED"),
        );
        return (
          <>
            {chips(["Tất cả", "Đang xử lý", "Thành công"], f, setFilter)}
            {rows.map((w) => (
              <Row
                key={w.id}
                title={
                  money(w.amount) + " · " + (status[w.status || ""] || w.status)
                }
                sub={when(w.created_at)}
                icon={Coins}
                press={() => {
                  d.update({ withdrawal: Number(w.id) });
                  go("S065D");
                }}
              />
            ))}
            {!rows.length && note("Chưa có yêu cầu rút tiền phù hợp.")}
            {note("Yêu cầu hợp lệ thường được xử lý trong 1–2 ngày làm việc.")}
          </>
        );
      }
      case "S065D":
        return withdrawal ? (
          <>
            {hero(
              status[withdrawal.status || ""] || "Giao dịch",
              money(withdrawal.amount),
              "RT-" + withdrawal.id,
            )}
            <Box title="Giao dịch">
              {fact("Thời gian", when(withdrawal.created_at))}
              {fact("Tài khoản", prefs.payoutLabel || "Tài khoản minh họa")}
            </Box>
            {btn("Về lịch sử", navigate("S065"))}
          </>
        ) : (
          note("Chưa có giao dịch rút tiền.")
        );
      case "S066":
      case "S066E": {
        const wallet = id === "S066E";
        const providers = wallet
          ? ["MoMo", "ZaloPay"]
          : ["Vietcombank", "BIDV", "Techcombank"];
        const provider = providers.includes(d.provider)
          ? d.provider
          : providers[0];
        return (
          <>
            {chips(
              ["Ngân hàng", "Ví điện tử"],
              wallet ? "Ví điện tử" : "Ngân hàng",
              (v) => go(v === "Ngân hàng" ? "S066" : "S066E"),
            )}
            {note("Dùng số tài khoản minh họa cho giao dịch thử nghiệm.")}
            {chips(providers, provider, (v) => d.update({ provider: v }))}
            {field(
              wallet ? "Số điện thoại ví demo" : "Số tài khoản demo",
              d.recipient,
              (v) => d.update({ recipient: v }),
              true,
            )}
            <Box>{fact("Tên chủ tài khoản", session.name)}</Box>
            {btn(
              "Xác thực & liên kết",
              () =>
                act(
                  () =>
                    savePref({
                      payoutLabel: provider + " •• " + d.recipient.slice(-4),
                    }),
                  "S066A",
                ),
              !/^\d{6,18}$/.test(d.recipient),
            )}
          </>
        );
      }
      case "S066A":
        return (
          <>
            {hero("Thành công", "Tài khoản đã liên kết", prefs.payoutLabel)}
            {btn("Về ví", navigate("S064"))}
          </>
        );
      case "S067":
        return (
          <>
            {hero(
              "Số dư khả dụng",
              money(balance),
              "Mức rút tối thiểu 100.000đ",
            )}
            {field(
              "Số tiền muốn rút",
              d.amount,
              (v) => d.update({ amount: v.replace(/\D/g, "") }),
              true,
            )}
            {chips(["200.000đ", "500.000đ", "Tất cả"], "", (v) =>
              d.update({
                amount: String(
                  v === "Tất cả" ? balance : v === "200.000đ" ? 200000 : 500000,
                ),
              }),
            )}
            {row(
              prefs.payoutLabel || "Liên kết tài khoản nhận tiền",
              "S066",
              "Chuyển tiền minh họa",
              Wallet,
            )}
            {note("Kiểm tra tài khoản trước khi xác nhận.")}
            {btn(
              "Xác nhận rút " + money(d.amount || 0),
              navigate("S067OTP"),
              !prefs.payoutLabel ||
                Number(d.amount) < 100000 ||
                Number(d.amount) > balance,
            )}
          </>
        );
      case "S067OTP":
        return (
          <>
            {hero("Xác nhận OTP", money(d.amount), prefs.payoutLabel)}
            {field("Mã OTP minh họa", input, setInput, true)}
            {note(
              "Mã tương tác demo 286410. Giao dịch sẽ chờ quản trị viên duyệt.",
            )}
            {btn(
              "Xác nhận OTP",
              () =>
                act(async () => {
                  const result = await api("/withdrawals", "POST", {
                    amount: Number(d.amount),
                  });
                  d.update({ withdrawal: Number(result.id) });
                }, "S067A"),
              input !== "286410",
            )}
          </>
        );
      case "S067A":
        return (
          <>
            {hero(
              "Đang xử lý",
              money(withdrawal?.amount || d.amount),
              "Yêu cầu đã gửi · 1–2 ngày làm việc",
            )}
            {btn("Xem lịch sử rút tiền", navigate("S065"))}
            {btn("Về ví", navigate("S064"), false, true)}
          </>
        );
      case "S068": {
        const f = filter || "Tất cả";
        return (
          <>
            {chips(["Tất cả", "Chưa đọc"], f, setFilter)}
            {data.notifications
              .filter((n) => f === "Tất cả" || !n.read)
              .map((n) => (
                <Row
                  key={"n" + n.id}
                  title={n.title}
                  sub={(n.read ? "Đã đọc · " : "Mới · ") + (n.body || "")}
                  icon={Bell}
                  press={
                    n.read
                      ? undefined
                      : () => act(() => api("/notifications/" + n.id, "PATCH"))
                  }
                />
              ))}
            {f === "Tất cả" &&
              data.earnings.map((e) => (
                <Row
                  key={e.id}
                  title={"+" + money(e.amount) + " vào ví Ve Ve"}
                  sub={when(e.created_at)}
                  icon={Coins}
                  press={() => {
                    d.update({ transaction: Number(e.id) });
                    go("S069");
                  }}
                />
              ))}
            {f === "Tất cả" &&
              row(
                "Lịch sử rút tiền",
                "S065",
                "Theo dõi tình trạng yêu cầu",
                Clock,
              )}
            {note("Thông báo và giao dịch được lưu trong tài khoản của bạn.")}
          </>
        );
      }
      case "S069":
        return earning ? (
          <>
            {hero(
              "Giao dịch thành công",
              "+" + money(earning.amount),
              "Thu nhập đã cộng vào số dư khả dụng",
            )}
            <Box title={"GD-" + earning.id}>
              {fact("Mã đơn", idLabel(earning.order_id))}
              {fact("Thời gian", when(earning.created_at))}
              {fact("Tổng nhận", money(earning.amount))}
            </Box>
            {row("Cần đối soát?", "S054", "Liên hệ hỗ trợ", Phone)}
            {btn("Xác nhận", navigate("S068"))}
          </>
        ) : (
          note("Chưa có khoản thu nhập đã đối soát.")
        );
      case "S070":
        return (
          <>
            {hero(
              "Tải trọng đang chở",
              kg(weight(job)) + " / 40 kg",
              "Sẵn sàng bàn giao",
            )}
            <Box title="Vật liệu đã gom">
              {job!.items?.map((i) => (
                <Fact
                  key={i.material_id}
                  name={i.name}
                  value={kg(Number(i.weight))}
                />
              ))}
            </Box>
            {field("Ghi chú bàn giao", input, setInput)}
            {note("Khối lượng sẽ được cân và đối soát tại trạm.")}
            {btn(
              "Chọn trạm tiếp nhận",
              () => act(() => savePref({ handoverNote: input }), "S071"),
              job!.status !== "COLLECTED",
            )}
          </>
        );
      case "S071": {
        const f = filter || "Gần nhất";
        const rows = data.stations.filter(
          (p) =>
            f === "Gần nhất" ||
            Number(p.fill_level) < (f === "Đang mở" ? 100 : 85),
        );
        return (
          <>
            <MapCard route label={station?.name} />
            {chips(["Gần nhất", "Đang mở", "Còn sức chứa"], f, setFilter)}
            {rows.map((p) => (
              <Row
                key={p.id}
                title={p.name}
                sub={p.address + " · Đã đầy " + p.fill_level + "%"}
                icon={MapPin}
                press={() => {
                  d.update({ station: Number(p.id) });
                  go("S071B");
                }}
              />
            ))}
            {!rows.length && note("Hiện chưa có trạm phù hợp.")}
          </>
        );
      }
      case "S071B":
        return station ? (
          <>
            <Box title={station.name}>
              {fact("Địa chỉ", station.address)}
              {fact("Mức đầy", station.fill_level + "%")}
              {fact("Giờ mở cửa", "07:00–18:00 · minh họa")}
            </Box>
            {btn(
              "Đến trạm tiếp nhận",
              navigate("S072"),
              Number(station.fill_level) >= 100,
            )}
            {btn("Chọn lại trạm", navigate("S071"), false, true)}
          </>
        ) : (
          note("Chưa có trạm tiếp nhận.")
        );
      case "S072":
        return (
          <>
            {note(idLabel(job!.id) + " · " + (station?.name || ""))}
            <Box title="Đưa mã QR vào khung">
              <View style={layout.qr}>
                <Text style={{ fontSize: 25, color: c.green }}>▦</Text>
              </View>
              {fact("Mã bàn giao", "TRAM-" + station?.id + "-" + job!.id)}
              {fact("Hướng dẫn", "Quét mã minh họa để gửi yêu cầu đối soát.")}
            </Box>
            {btn(
              "Quét mã bàn giao",
              () =>
                nextStatus("handover", { station_id: station?.id }, "S072A"),
              !station || job!.status !== "COLLECTED",
            )}
          </>
        );
      case "S072A":
        return (
          <>
            {hero(
              "Bàn giao tại trạm",
              tag,
              idLabel(job!.id) + " · " + kg(weight(job)),
            )}
            {note("Trạm cân và đối soát trước khi hoàn tất.")}
            {btn("Xem chuyến đã gửi", navigate("S073"))}
          </>
        );
      case "S073": {
        const f = filter || "Tất cả";
        const list = mine.filter(
          (o) =>
            f === "Tất cả" ||
            (f === "Đã đối soát"
              ? o.status === "COMPLETED"
              : ["HANDED_OVER", "VERIFIED"].includes(o.status)),
        );
        return (
          <>
            <View style={layout.stat}>
              <Box>{fact("Chuyến đã đi", String(mine.length))}</Box>
              <Box>
                {fact(
                  "Đã bàn giao",
                  kg(
                    mine
                      .filter((o) =>
                        ["HANDED_OVER", "VERIFIED", "COMPLETED"].includes(
                          o.status,
                        ),
                      )
                      .reduce((n, o) => n + weight(o), 0),
                  ),
                )}
              </Box>
            </View>
            {chips(["Tất cả", "Đã đối soát", "Chờ xác nhận"], f, setFilter)}
            {list.map((j) => orderRow(j, chooseHistory))}
            {!list.length && note("Chưa có chuyến xe trong danh sách này.")}
          </>
        );
      }
      case "S074":
        return (
          <>
            <Box title={"Chuyến " + idLabel(job!.id)}>
              {fact("Trạng thái", tag)}
              {fact("Bàn giao", kg(weight(job)))}
            </Box>
            <Text
              style={{ alignSelf: "center", color: "#B87A0E", fontSize: 28 }}
            >
              {"★".repeat(stars) + "☆".repeat(5 - stars)}
            </Text>
            {chips(["1", "2", "3", "4", "5"], String(stars), (v) =>
              setStars(Number(v)),
            )}
            {chips(["Cân minh bạch", "Nhanh", "Thân thiện"], filter, setFilter)}
            {field("Nhận xét", input, setInput)}
            {btn("Gửi đánh giá", () =>
              act(
                () =>
                  api("/feedback", "POST", {
                    message:
                      idLabel(job!.id) +
                      " · Đánh giá trạm " +
                      stars +
                      "/5 · " +
                      filter +
                      " · " +
                      input,
                  }),
                "S073",
              ),
            )}
            {btn("Để sau", navigate("S073"), false, true)}
          </>
        );
      case "S075":
        return (
          <>
            {hero(
              data.me.approved ? "Đã xác thực" : "Chờ xác thực",
              session.name,
              "Ve Ve · " + mine.length + " chuyến",
            )}
            {row(
              "Giấy tờ & phương tiện",
              "S047",
              "Thông tin hồ sơ đối tác",
              Shield,
            )}
            {row(
              "Khu vực hoạt động",
              "S048",
              prefs.district || "Hải Châu, Đà Nẵng",
            )}
            {row(
              "Tài khoản nhận tiền",
              "S066",
              prefs.payoutLabel || "Liên kết tài khoản",
              Coins,
            )}
            {row("An toàn & hỗ trợ", "S054", "Trung tâm trợ giúp", Shield)}
            {row(
              "Âm báo đơn mới",
              "S075N",
              prefs.sound === "Tắt" ? "Đang tắt âm thanh" : "Đang bật âm thanh",
              Bell,
            )}
            {btn("Đăng xuất tài khoản", navigate("S075L"), false, true)}
          </>
        );
      case "S075L":
        return (
          <>
            {hero(
              "Tài khoản",
              "Đăng xuất?",
              "Bạn sẽ ngừng nhận đơn cho tới khi đăng nhập lại.",
            )}
            {btn("Đăng xuất", () =>
              act(async () => {
                if (data.me.online)
                  await api("/availability", "PATCH", { online: false });
                d.update(initial);
                await logout();
              }),
            )}
            {btn("Hủy", back, false, true)}
          </>
        );
      case "S075N":
        return (
          <>
            {note("Âm báo giúp nhận biết đơn mới khi đang trực tuyến.")}
            {chips(["Bật", "Tắt"], filter || prefs.sound || "Bật", setFilter)}
            {btn("Lưu cài đặt", () =>
              act(
                () => savePref({ sound: filter || prefs.sound || "Bật" }),
                "S075",
              ),
            )}
          </>
        );
      default:
        return (
          <>
            {note("Mở màn hình từ hồ sơ đối tác hoặc radar.")}
            {btn("Về radar", navigate("S051"))}
          </>
        );
    }
  }
  const showTabs = [
    "S051",
    "S051O",
    "S052",
    "S053",
    "S064",
    "S065",
    "S073",
    "S075",
  ].includes(id);
  const dialog = dialogs.has(id);
  const num = Number(id.slice(1, 4));
  const section =
    num < 51
      ? "TÀI KHOẢN"
      : num < 64
        ? "NHẬN ĐƠN & THU GOM"
        : num < 70
          ? "VÍ & THU NHẬP"
          : "BÀN GIAO & CÁ NHÂN";
  const title =
    id === "S051"
      ? "Chào " + session.name + "!"
      : id === "S056" || id === "S056B"
        ? "Chi tiết đơn " + idLabel(job?.id)
        : titles[id] || "Ve Ve";
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={[layout.root, {paddingTop:insets.top},dialog && layout.scrim]}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          layout.scroll,
          dialog && { flexGrow: 1, justifyContent: "center" },
          showTabs && { paddingBottom: 100 },
        ]}
      >
        <View style={[layout.content, dialog && layout.dialog]}>
          <View style={layout.head}>
            {!tabs.some((t) => t.id === id) && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Quay lại"
                style={layout.back}
                onPress={back}
              >
                <ArrowLeft size={19} color={c.green} />
              </Pressable>
            )}
            <View style={{ flex: 1 }}>
              <Text style={layout.brow}>VE VE  /  {id==='S051'?(prefs.district||'Hải Châu').toUpperCase():section}</Text>
              <Text accessibilityRole="header" style={[layout.title,id==='S051'&&typography.Hero]}>
                {title}
              </Text>
            </View>
          </View>
          {!!error && (
            <>
              <Note warn>{error}</Note>
              {btn("Thử lại", () => setRefresh((n) => n + 1), false, true)}
            </>
          )}
          {loading ? <ActivityIndicator color={c.green} /> : body()}
          {busy && <ActivityIndicator color={c.green} />}
        </View>
      </ScrollView>
      {showTabs && (
        <BlurView intensity={85} tint="light" style={[layout.tabs,{bottom:insets.bottom+10}]}>
          {tabs.map((t) => {
            const active =
              (num <= 52
                ? "S051"
                : num === 53 || (num >= 64 && num <= 69)
                  ? "S064"
                  : num === 73
                    ? "S073"
                    : "S075") === t.id;
            return (
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={navigate(t.id)}
                style={layout.tab}
                key={t.id}
              >
                <View
                  style={[
                    layout.tabIcon,
                    active && { backgroundColor: c.mint },
                  ]}
                >
                  <t.icon size={20} color={c.green} />
                </View>
                <Text
                  style={[
                    s.small,
                    active && { color: c.green, fontWeight: "700" },
                  ]}
                >
                  {t.name}
                </Text>
              </Pressable>
            );
          })}
        </BlurView>
      )}
    </KeyboardAvoidingView>
  );
}
const layout = StyleSheet.create({
  root: { backgroundColor: "white", flex: 1 },
  scrim: { backgroundColor: "#CFDAD5" },
  scroll: { paddingHorizontal: 24, paddingVertical: 18 },
  content: { width: "100%", maxWidth: 620, alignSelf: "center", gap: 12 },
  dialog: {
    padding: 18,
    borderRadius: 24,
    backgroundColor: "white",
    maxWidth: 460,
    shadowColor: "#204C3C",
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 8,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 15,
  },
  back: {
    width: 37,
    height: 37,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
  },
  brow: { fontSize: 10, color: c.green, fontWeight: "700", letterSpacing: 0.4 },
  title: { ...typography.Title, color: c.ink },
  stat: { flexDirection: "row", gap: 10, flexWrap: "wrap" },
  track: {
    height: 8,
    backgroundColor: c.mint,
    borderRadius: 5,
    overflow: "hidden",
  },
  fill: { height: 8, backgroundColor: c.green },
  chart: { flexDirection: "row", gap: 5, height: 92, alignItems: "flex-end" },
  qr: {
    alignItems: "center",
    justifyContent: "center",
    height: 100,
    backgroundColor: c.mint,
    borderRadius: 12,
  },
  tabs: {
    position: "absolute",
    bottom: 10,
    alignSelf: "center",
    width: "94%",
    maxWidth: 580,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: "rgba(255,255,255,.92)",
    flexDirection: "row",
    overflow: "hidden",
    padding: 5,
    elevation: 5,
  },
  tab: { flex: 1, alignItems: "center", gap: 2 },
  tabIcon: {
    width: 43,
    height: 29,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
});
