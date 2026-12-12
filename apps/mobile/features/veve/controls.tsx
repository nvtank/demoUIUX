import React, { ReactNode } from "react";
import { Pressable, Text, TextInput, View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Rect, Circle, Path, Text as Label } from "react-native-svg";
import { ChevronRight, Leaf, type LucideIcon } from "lucide-react-native";
import {palette as p} from '../../design-system/figma';
export const c={ink:p.ink,muted:p.body,green:p.action,mint:p.mint,line:p.line};
export const money = (n: number | string = 0) =>
  Number(n).toLocaleString("vi-VN") + "đ";
export const when = (d?: string) =>
  d
    ? new Date(d).toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";
export function Hero({
  label,
  title,
  sub,
}: {
  label: string;
  title: string;
  sub?: string;
}) {
  return (
    <LinearGradient
      colors={["#10392D", "#078259"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={s.hero}
    >
      <Text style={s.kicker}>{label.toUpperCase()}</Text>
      <Text style={s.h1}>{title}</Text>
      {!!sub && <Text style={s.light}>{sub}</Text>}
    </LinearGradient>
  );
}
export function Row({
  title,
  sub,
  icon: Icon = Leaf,
  press,
}: {
  title: string;
  sub?: string;
  icon?: LucideIcon;
  press?: () => void;
}) {
  const inside = (
    <>
      <View style={s.icon}>
        <Icon color={c.green} size={20} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={s.strong}>{title}</Text>
        {!!sub && <Text style={s.small}>{sub}</Text>}
      </View>
      {press && <ChevronRight size={16} color={c.green} />}
    </>
  );
  return press ? (
    <Pressable
      accessibilityRole="button"
      onPress={press}
      style={({ pressed }) => [s.row, pressed && { backgroundColor: c.mint }]}
    >
      {inside}
    </Pressable>
  ) : (
    <View style={s.row}>{inside}</View>
  );
}
export function Box({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <View style={s.box}>
      {!!title && <Text style={s.strong}>{title}</Text>}
      {children}
    </View>
  );
}
export function Fact({ name, value }: { name: string; value: ReactNode }) {
  return (
    <View>
      <Text style={s.small}>{name}</Text>
      <Text style={s.value}>{value}</Text>
    </View>
  );
}
export function Note({
  children,
  warn = false,
}: {
  children: ReactNode;
  warn?: boolean;
}) {
  return (
    <Text
      accessibilityLiveRegion="polite"
      style={[s.note, warn && { backgroundColor: "#FFF2DD" }]}
    >
      {children}
    </Text>
  );
}
export function Btn({
  children,
  press,
  alt,
  disabled,
}: {
  children: ReactNode;
  press: () => void;
  alt?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      accessibilityState={{ disabled: !!disabled }}
      onPress={press}
      style={({ pressed }) => [
        s.button,
        alt && { backgroundColor: "transparent" },
        (pressed || disabled) && { opacity: 0.46 },
      ]}
    >
      <Text style={[s.bt, alt && { color: c.green }]}>{children}</Text>
    </Pressable>
  );
}
export function Field({
  label,
  value,
  change,
  number = false,
}: {
  label: string;
  value: string;
  change: (v: string) => void;
  number?: boolean;
}) {
  return (
    <View style={s.field}>
      <Text style={s.small}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        keyboardType={number ? "decimal-pad" : "default"}
        value={value}
        onChangeText={change}
        style={s.input}
      />
    </View>
  );
}
export function Chips({
  items,
  value,
  change,
}: {
  items: string[];
  value: string;
  change: (v: string) => void;
}) {
  return (
    <View style={s.chips}>
      {items.map((t) => (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: t === value }}
          key={t}
          onPress={() => change(t)}
          style={[s.chip, t === value && { backgroundColor: c.green }]}
        >
          <Text style={[s.chipText, t === value && { color: "white" }]}>
            {t}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
export function MapCard({
  route = false,
  label = "Nguyễn Thị Minh Khai",
}: {
  route?: boolean;
  label?: string;
}) {
  return (
    <View accessibilityLabel={"Bản đồ minh họa " + label} style={s.map}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 360 158"
        preserveAspectRatio="none"
      >
        <Rect width="360" height="158" fill="#E4EFE6" />
        {[
          [0, 3, 84, 64],
          [95, 0, 101, 70],
          [215, 0, 145, 63],
          [8, 82, 79, 68],
          [98, 82, 97, 76],
          [214, 84, 137, 70],
        ].map(([x, y, w, h], i) => (
          <Rect
            key={i}
            x={x}
            y={y}
            width={w}
            height={h}
            rx="6"
            fill={i % 2 ? "#D0E5D7" : "#DCECDD"}
          />
        ))}
        <Path
          d="M90 0V158M202 0V158M0 72H360"
          stroke="white"
          strokeWidth="12"
        />
        <Circle cx="200" cy="64" r="62" fill="#87C9A7" opacity=".26" />
        {route && (
          <Path
            d="M90 74H200V32"
            stroke={c.green}
            strokeWidth="5"
            fill="none"
          />
        )}
        <Circle
          cx="90"
          cy="74"
          r="8"
          fill="#159C7D"
          stroke="white"
          strokeWidth="3"
        />
        <Circle
          cx="200"
          cy="32"
          r="8"
          fill={c.green}
          stroke="white"
          strokeWidth="3"
        />
        <Label x="105" y="95" fontSize="9" fill={c.ink}>
          {label.slice(0, 35)}
        </Label>
        <Label x="12" y="149" fontSize="9" fill={c.muted}>
          ĐÀ NẴNG · 200 m · Minh họa
        </Label>
      </Svg>
    </View>
  );
}
export const s = StyleSheet.create({
  hero: { padding: 20, borderRadius: 20, gap: 7 },
  kicker: { fontSize: 10, fontWeight: "700", color: "#D3F6BC" },
  h1: { fontSize: 27, lineHeight: 33, fontWeight: "800", color: "white" },
  light: { fontSize: 13, color: "#D8EEE1" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 15,
    backgroundColor: "white",
  },
  icon: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.mint,
    borderRadius: 11,
  },
  strong: { fontSize: 15, fontWeight: "700", color: c.ink },
  small: { fontSize: 11, lineHeight: 17, color: c.muted },
  value: { fontSize: 14, fontWeight: "600", color: c.ink },
  box: {
    padding: 15,
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.line,
  },
  note: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: c.mint,
    color: "#275D48",
    fontSize: 13,
    lineHeight: 19,
  },
  button: {
    backgroundColor: c.green,
    borderRadius: 15,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    padding: 11,
  },
  bt: { color: "white", fontSize: 15, fontWeight: "700", textAlign: "center" },
  field: {
    borderColor: c.line,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  input: { color: c.ink, fontSize: 16, padding: 0, minHeight: 26 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: c.mint,
  },
  chipText: { fontSize: 12, color: c.ink, fontWeight: "600" },
  map: {
    height: 158,
    borderRadius: 17,
    overflow: "hidden",
    backgroundColor: c.mint,
  },
});
