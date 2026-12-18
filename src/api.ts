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
