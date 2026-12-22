import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:4000';
export const photoUrl = (p?: string | null) => (p ? `${API_URL}/${p}` : undefined);

export const api = axios.create({ baseURL: `${API_URL}/api`, timeout: 20000 });

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const errMsg = (e: any): string => e?.response?.data?.error || e?.message || 'Something went wrong';

export const todayStr = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export const shiftDateStr = (dateStr: string, days: number) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`;
};

export const isValidDateStr = (v: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const [y, m, d] = v.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
};

export const fmtDateLabel = (dateStr: string) => {
  const today = todayStr();
  if (dateStr === today) return 'Today';
  if (dateStr === shiftDateStr(today, -1)) return 'Yesterday';
  if (dateStr === shiftDateStr(today, 1)) return 'Tomorrow';
  if (!isValidDateStr(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
};

export const fmtNoteTime = (iso: string) => {
  const dt = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  const dStr = `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`;
  const time = dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const day = fmtDateLabel(dStr);
  return `${day}, ${time}`;
};

export function photoForm(uri: string, extra?: Record<string, string>) {
  const f = new FormData();
  f.append('photo', { uri, name: 'photo.jpg', type: 'image/jpeg' } as any);
  Object.entries(extra || {}).forEach(([k, v]) => f.append(k, v));
  return f;
}

export interface User { id: number; name: string; username: string; role: 'manager' | 'staff'; isActive: boolean }
export interface Task {
  id: number; title: string; description: string | null; priority: 'low' | 'medium' | 'high';
  dueDate: string | null; status: 'todo' | 'in_progress' | 'done'; progress: number;
  completedAt: string | null; reviewStatus: 'none' | 'pending' | 'approved' | 'rework';
  carriedOver: boolean; carryNote: string | null; assignedTo: number; assignee?: { id: number; name: string };
}
export interface Attendance {
  id: number; userId: number; date: string; checkInAt: string; checkInPhoto: string;
  checkOutAt: string | null; checkOutPhoto: string | null; user?: { id: number; name: string };
}
export interface NoteItem {
  id: number;
  message: string;
  authorId: number;
  staffId: number;
  taskId: number | null;
  createdAt: string;
  author?: { id: number; name: string; role: 'manager' | 'staff' };
  staff?: { id: number; name: string };
  task?: { id: number; title: string } | null;
}
