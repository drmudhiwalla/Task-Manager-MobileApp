import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  TextInputProps,
  ActivityIndicator,
  StyleProp,
  ViewStyle,
} from 'react-native';

export const colors = {
  primary: '#2563eb',
  primarySoft: '#eff6ff',
  bg: '#f3f4f6',
  card: '#ffffff',
  border: '#e5e7eb',
  text: '#111827',
  muted: '#6b7280',
  red: '#dc2626',
  redSoft: '#fef2f2',
  green: '#16a34a',
  greenSoft: '#f0fdf4',
  amber: '#d97706',
  amberSoft: '#fffbeb',
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  compact,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'ghost';
  disabled?: boolean;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const bg =
    variant === 'primary'
      ? colors.primary
      : variant === 'danger'
        ? colors.red
        : variant === 'success'
          ? colors.green
          : variant === 'ghost'
            ? colors.primarySoft
            : '#e5e7eb';
  const textColor =
    variant === 'secondary' ? colors.text : variant === 'ghost' ? colors.primary : '#fff';

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.75}
      style={[
        s.btn,
        compact && s.btnCompact,
        { backgroundColor: bg, opacity: disabled ? 0.45 : 1 },
        style,
      ]}
    >
      <Text style={[compact ? s.btnTextCompact : s.btnText, { color: textColor }]} numberOfLines={1}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

function EyeIcon({ open, color = colors.muted }: { open: boolean; color?: string }) {
  return (
    <View style={{ width: 22, height: 18, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: 20,
          height: 12,
          borderRadius: 10,
          borderWidth: 1.8,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color }} />
      </View>
      {!open ? (
        <View
          style={{
            position: 'absolute',
            width: 22,
            height: 1.8,
            backgroundColor: color,
            borderRadius: 1,
            transform: [{ rotate: '-35deg' }],
          }}
        />
      ) : null}
    </View>
  );
}

export function Input(props: TextInputProps & { label?: string; helper?: string }) {
  const { label, helper, style, secureTextEntry, ...rest } = props;
  const [hidden, setHidden] = useState(true);
  const isPassword = Boolean(secureTextEntry);

  return (
    <View style={{ marginBottom: 12 }}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <View style={{ justifyContent: 'center' }}>
        <TextInput
          placeholderTextColor="#9ca3af"
          {...rest}
          secureTextEntry={isPassword ? hidden : false}
          style={[
            s.input,
            isPassword && { paddingRight: 44 },
            rest.multiline && { minHeight: 80, textAlignVertical: 'top' },
            style,
          ]}
        />
        {isPassword ? (
          <TouchableOpacity
            onPress={() => setHidden((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            hitSlop={10}
            activeOpacity={0.7}
            style={s.eyeBtn}
          >
            <EyeIcon open={!hidden} />
          </TouchableOpacity>
        ) : null}
      </View>
      {helper ? <Text style={s.helper}>{helper}</Text> : null}
    </View>
  );
}

export function Chips<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: {
  options: { label: string; value: T; color?: string }[];
  value: T | null;
  onChange: (v: T) => void;
  label?: string;
}) {
  return (
    <View style={{ marginBottom: 12 }}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {options.map((o) => {
          const active = value === o.value;
          const activeBg = o.color || colors.primary;
          return (
            <TouchableOpacity
              key={String(o.value)}
              onPress={() => onChange(o.value)}
              activeOpacity={0.75}
              style={[s.chip, active && { backgroundColor: activeBg, borderColor: activeBg }]}
            >
              <Text style={{ color: active ? '#fff' : colors.text, fontWeight: active ? '600' : '400', fontSize: 13 }}>
                {o.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export const Card = ({
  children,
  onPress,
  style,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) =>
  onPress ? (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={[s.card, style]}>
      {children}
    </TouchableOpacity>
  ) : (
    <View style={[s.card, style]}>{children}</View>
  );

export const Badge = ({ text, color = colors.muted }: { text: string; color?: string }) => (
  <View style={[s.badgeWrap, { backgroundColor: color }]}>
    <Text style={s.badgeText}>{text}</Text>
  </View>
);

export const ProgressBar = ({ value, color = colors.primary }: { value: number; color?: string }) => {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <View style={s.progressTrack}>
      <View style={[s.progressFill, { width: `${clamped}%`, backgroundColor: clamped === 100 ? colors.green : color }]} />
    </View>
  );
};

export function StatTile({
  label,
  value,
  accent = colors.text,
  bg = colors.card,
  onPress,
}: {
  label: string;
  value: string | number;
  accent?: string;
  bg?: string;
  onPress?: () => void;
}) {
  const content = (
    <>
      <Text style={[s.statValue, { color: accent }]}>{value}</Text>
      <Text style={s.statLabel} numberOfLines={1}>
        {label}
      </Text>
    </>
  );
  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.75} style={[s.statTile, { backgroundColor: bg }]}>
        {content}
      </TouchableOpacity>
    );
  }
  return <View style={[s.statTile, { backgroundColor: bg }]}>{content}</View>;
}

export function MenuTile({
  title,
  subtitle,
  badgeText,
  badgeColor = colors.amber,
  accentColor,
  bgColor,
  borderColor,
  onPress,
}: {
  title: string;
  subtitle: string;
  badgeText?: string;
  badgeColor?: string;
  accentColor?: string;
  bgColor?: string;
  borderColor?: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.78}
      style={[
        s.card,
        s.menuTile,
        bgColor ? { backgroundColor: bgColor } : null,
        borderColor ? { borderColor } : null,
        accentColor ? { borderLeftWidth: 4, borderLeftColor: accentColor } : null,
      ]}
    >
      <View style={{ flex: 1, paddingRight: 10 }}>
        <View style={s.row}>
          <Text style={[s.title, accentColor ? { color: accentColor } : null]}>{title}</Text>
          {badgeText ? (
            <View style={{ marginLeft: 8 }}>
              <Badge text={badgeText} color={badgeColor} />
            </View>
          ) : null}
        </View>
        <Text style={s.muted}>{subtitle}</Text>
      </View>
      <Text style={[s.chevron, accentColor ? { color: accentColor } : null]}>›</Text>
    </TouchableOpacity>
  );
}

export function SectionHeader({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={s.sectionHeader}>
      <Text style={s.h2}>{title}</Text>
      {actionLabel && onAction ? (
        <TouchableOpacity onPress={onAction} hitSlop={8}>
          <Text style={s.sectionAction}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function EmptyState({
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={s.empty}>
      <Text style={s.title}>{title}</Text>
      {subtitle ? <Text style={[s.muted, { textAlign: 'center', marginTop: 4 }]}>{subtitle}</Text> : null}
      {actionLabel && onAction ? (
        <Button title={actionLabel} onPress={onAction} compact style={{ marginTop: 12, paddingHorizontal: 18 }} />
      ) : null}
    </View>
  );
}

export const Loading = () => <ActivityIndicator style={{ marginTop: 40 }} size="large" color={colors.primary} />;

export const fmtTime = (d?: string | null) =>
  d ? new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-';

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: 16 },
  btn: { paddingVertical: 13, paddingHorizontal: 16, borderRadius: 10, alignItems: 'center', marginVertical: 4 },
  btnCompact: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, marginVertical: 0 },
  btnText: { fontSize: 15, fontWeight: '600' },
  btnTextCompact: { fontSize: 13, fontWeight: '600' },
  label: { fontSize: 13, fontWeight: '500', color: colors.muted, marginBottom: 5 },
  helper: { fontSize: 12, color: colors.muted, marginTop: 4 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    padding: 11,
    fontSize: 15,
    color: colors.text,
  },
  eyeBtn: {
    position: 'absolute',
    right: 12,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chip: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    marginRight: 8,
    marginBottom: 8,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { fontSize: 16, fontWeight: '600', color: colors.text },
  muted: { color: colors.muted, fontSize: 13, marginTop: 2 },
  h2: { fontSize: 17, fontWeight: '700', marginVertical: 8, color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  badgeWrap: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, marginRight: 6, marginBottom: 2 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  progressTrack: { height: 6, borderRadius: 999, backgroundColor: '#e5e7eb', overflow: 'hidden', flex: 1 },
  progressFill: { height: 6, borderRadius: 999 },
  statTile: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: { fontSize: 22, fontWeight: '700' },
  statLabel: { fontSize: 12, color: colors.muted, marginTop: 2, fontWeight: '500' },
  menuTile: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16 },
  chevron: { fontSize: 24, color: '#9ca3af', fontWeight: '300' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, marginBottom: 2 },
  sectionAction: { color: colors.primary, fontSize: 14, fontWeight: '600' },
  empty: { alignItems: 'center', paddingVertical: 28, paddingHorizontal: 16 },
});
