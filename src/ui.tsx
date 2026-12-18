import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput, TextInputProps, ActivityIndicator } from 'react-native';

export const colors = { primary: '#2563eb', bg: '#f3f4f6', card: '#fff', text: '#111827', muted: '#6b7280', red: '#dc2626', green: '#16a34a', amber: '#d97706' };

export function Button({ title, onPress, variant = 'primary', disabled }: { title: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'danger'; disabled?: boolean }) {
  const bg = variant === 'primary' ? colors.primary : variant === 'danger' ? colors.red : '#e5e7eb';
  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} style={[s.btn, { backgroundColor: bg, opacity: disabled ? 0.5 : 1 }]}>
      <Text style={{ color: variant === 'secondary' ? colors.text : '#fff', fontWeight: '600' }}>{title}</Text>
    </TouchableOpacity>
  );
}

export function Input(props: TextInputProps & { label?: string }) {
  return (
    <View style={{ marginBottom: 12 }}>
      {props.label ? <Text style={s.label}>{props.label}</Text> : null}
      <TextInput placeholderTextColor="#9ca3af" {...props} style={[s.input, props.multiline && { height: 80, textAlignVertical: 'top' }, props.style]} />
    </View>
  );
}

export function Chips<T extends string | number>({ options, value, onChange, label }: { options: { label: string; value: T }[]; value: T | null; onChange: (v: T) => void; label?: string }) {
  return (
    <View style={{ marginBottom: 12 }}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {options.map((o) => (
          <TouchableOpacity key={String(o.value)} onPress={() => onChange(o.value)} style={[s.chip, value === o.value && { backgroundColor: colors.primary }]}>
            <Text style={{ color: value === o.value ? '#fff' : colors.text }}>{o.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

export const Card = ({ children, onPress }: { children: React.ReactNode; onPress?: () => void }) =>
  onPress ? (
    <TouchableOpacity onPress={onPress} style={s.card}>{children}</TouchableOpacity>
  ) : (
    <View style={s.card}>{children}</View>
  );

export const Badge = ({ text, color = colors.muted }: { text: string; color?: string }) => (
  <Text style={[s.badge, { backgroundColor: color }]}>{text}</Text>
);

export const Loading = () => <ActivityIndicator style={{ marginTop: 40 }} size="large" color={colors.primary} />;

export const priorityColor = (p: string) => (p === 'high' ? colors.red : p === 'medium' ? colors.amber : colors.green);
export const fmtTime = (d?: string | null) => (d ? new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-');

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: 16 },
  btn: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 8, alignItems: 'center', marginVertical: 4 },
  label: { fontSize: 13, color: colors.muted, marginBottom: 4 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 10, fontSize: 15, color: colors.text },
  chip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, backgroundColor: '#e5e7eb', marginRight: 8, marginBottom: 8 },
  card: { backgroundColor: colors.card, borderRadius: 10, padding: 14, marginBottom: 10 },
  title: { fontSize: 16, fontWeight: '600', color: colors.text },
  muted: { color: colors.muted, fontSize: 13, marginTop: 2 },
  h2: { fontSize: 18, fontWeight: '700', marginVertical: 8, color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  badge: { color: '#fff', fontSize: 11, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, marginRight: 6, overflow: 'hidden' },
});
