import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { api, errMsg, fmtNoteTime, NoteItem } from './api';
import { useAuth } from './auth';
import { Badge, Button, Card, colors, s } from './ui';

interface NotesSectionProps {
  taskId?: number;
  staffId?: number | null;
  scope?: 'general' | 'all';
  title?: string;
  subtitle?: string;
  placeholder?: string;
  emptyText?: string;
  showStaffTag?: boolean;
  showTaskTag?: boolean;
  canCompose?: boolean;
  onPressTask?: (taskId: number) => void;
  refreshKey?: number;
  onChanged?: (notes: NoteItem[]) => void;
}

export default function NotesSection({
  taskId,
  staffId,
  scope = 'all',
  title = 'Notes',
  subtitle,
  placeholder = 'Write a short note...',
  emptyText = 'No notes yet.',
  showStaffTag = false,
  showTaskTag = false,
  canCompose = true,
  onPressTask,
  refreshKey = 0,
  onChanged,
}: NotesSectionProps) {
  const { user } = useAuth();
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = {};
      if (taskId) {
        params.taskId = taskId;
      } else {
        if (staffId) params.staffId = staffId;
        if (scope === 'general') params.scope = 'general';
      }
      const res = await api.get('/notes', { params });
      setNotes(res.data);
      onChanged?.(res.data);
    } catch (e) {
      Alert.alert('Could not load notes', errMsg(e));
    } finally {
      setLoading(false);
    }
  }, [taskId, staffId, scope, onChanged]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const send = async () => {
    const text = message.trim();
    if (!text) return;
    setSending(true);
    try {
      const payload: Record<string, string | number> = { message: text };
      if (taskId) payload.taskId = taskId;
      else if (user?.role === 'manager' && staffId) payload.staffId = staffId;

      await api.post('/notes', payload);
      setMessage('');
      await load();
    } catch (e) {
      Alert.alert('Could not send note', errMsg(e));
    } finally {
      setSending(false);
    }
  };

  const confirmDelete = (note: NoteItem) => {
    Alert.alert('Delete note?', 'This note will be removed for everyone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/notes/${note.id}`);
            await load();
          } catch (e) {
            Alert.alert('Error', errMsg(e));
          }
        },
      },
    ]);
  };

  const composerAllowed =
    canCompose && (Boolean(taskId) || user?.role === 'staff' || Boolean(staffId));

  return (
    <Card>
      <View style={[s.row, { justifyContent: 'space-between', marginBottom: subtitle ? 2 : 8 }]}>
        <Text style={s.title}>{title}</Text>
        <Text style={{ fontSize: 12, color: colors.muted }}>{notes.length}</Text>
      </View>
      {subtitle ? <Text style={[s.muted, { marginBottom: 10 }]}>{subtitle}</Text> : null}

      {composerAllowed ? (
        <View style={{ marginBottom: 12 }}>
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder={placeholder}
            placeholderTextColor="#9ca3af"
            multiline
            maxLength={500}
            style={[s.input, { minHeight: 62, textAlignVertical: 'top', marginBottom: 6 }]}
          />
          <Button
            title={sending ? 'Sending...' : 'Send note'}
            compact
            disabled={sending || !message.trim()}
            onPress={send}
          />
        </View>
      ) : null}

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginVertical: 12 }} />
      ) : notes.length === 0 ? (
        <Text style={[s.muted, { textAlign: 'center', paddingVertical: 8 }]}>{emptyText}</Text>
      ) : (
        notes.map((n) => {
          const isManagerAuthor = n.author?.role === 'manager';
          const canDelete = user?.role === 'manager' || n.authorId === user?.id;
          return (
            <View
              key={n.id}
              style={{
                backgroundColor: isManagerAuthor ? colors.primarySoft : '#f9fafb',
                borderWidth: 1,
                borderColor: isManagerAuthor ? '#bfdbfe' : colors.border,
                borderRadius: 10,
                padding: 10,
                marginBottom: 8,
              }}
            >
              <View style={[s.row, { justifyContent: 'space-between', marginBottom: 4 }]}>
                <View style={s.row}>
                  <Text style={{ fontWeight: '700', fontSize: 13, color: colors.text, marginRight: 6 }}>
                    {n.author?.id === user?.id ? 'You' : n.author?.name || 'User'}
                  </Text>
                  <Badge
                    text={isManagerAuthor ? 'Manager' : 'Staff'}
                    color={isManagerAuthor ? colors.primary : '#4b5563'}
                  />
                  {showStaffTag && n.staff?.name ? (
                    <Badge text={`To/From: ${n.staff.name}`} color="#0f766e" />
                  ) : null}
                </View>
                {canDelete ? (
                  <TouchableOpacity onPress={() => confirmDelete(n)} hitSlop={8}>
                    <Text style={{ fontSize: 12, color: colors.red, fontWeight: '600' }}>Delete</Text>
                  </TouchableOpacity>
                ) : null}
              </View>

              <Text style={{ fontSize: 14, color: colors.text, lineHeight: 20 }}>{n.message}</Text>

              <View style={[s.row, { justifyContent: 'space-between', marginTop: 6 }]}>
                <Text style={{ fontSize: 11, color: colors.muted }}>{fmtNoteTime(n.createdAt)}</Text>
                {showTaskTag ? (
                  n.task ? (
                    <TouchableOpacity
                      disabled={!onPressTask}
                      onPress={() => onPressTask?.(n.task!.id)}
                      hitSlop={6}
                    >
                      <Text
                        style={{
                          fontSize: 11,
                          color: onPressTask ? colors.primary : colors.muted,
                          fontWeight: '600',
                        }}
                        numberOfLines={1}
                      >
                        Task: {n.task.title}
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <Text style={{ fontSize: 11, color: colors.muted }}>Direct note</Text>
                  )
                ) : null}
              </View>
            </View>
          );
        })
      )}
    </Card>
  );
}
