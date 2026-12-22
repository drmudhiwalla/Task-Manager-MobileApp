import React, { useCallback, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api, errMsg, Task } from '../../api';
import NotesSection from '../../NotesSection';
import { colors, s } from '../../ui';

export default function StaffNotes({ navigation }: any) {
  const [scope, setScope] = useState<'general' | 'all'>('all');
  const [refreshKey, setRefreshKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setRefreshKey((k) => k + 1);
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    setRefreshKey((k) => k + 1);
    setTimeout(() => setRefreshing(false), 300);
  };

  const openTask = async (taskId: number) => {
    try {
      const [attRes, tasksRes] = await Promise.all([
        api.get('/attendance/today'),
        api.get('/tasks/today'),
      ]);
      const task = (tasksRes.data as Task[]).find((t) => t.id === taskId);
      if (!task) {
        return Alert.alert('Task not in today list', 'This task is not currently active in your today list.');
      }
      const canEdit = Boolean(attRes.data && !attRes.data.checkOutAt);
      navigation.navigate('StaffTask', { task, canEdit });
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <ScrollView
        style={s.screen}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={{ flexDirection: 'row', marginBottom: 10 }}>
          {[
            { label: 'All notes (incl. tasks)', value: 'all' as const },
            { label: 'Direct only', value: 'general' as const },
          ].map((tab) => {
            const active = scope === tab.value;
            return (
              <TouchableOpacity
                key={tab.value}
                onPress={() => setScope(tab.value)}
                activeOpacity={0.75}
                style={[s.chip, active && { backgroundColor: colors.primary, borderColor: colors.primary }]}
              >
                <Text style={{ color: active ? '#fff' : colors.text, fontWeight: active ? '600' : '400', fontSize: 13 }}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <NotesSection
          scope={scope}
          title="Notes with your manager"
          subtitle="Send a quick note to your manager or view replies on your tasks."
          placeholder="Write a note for your manager..."
          emptyText="No notes yet. Send your manager a quick update above."
          showTaskTag={scope === 'all'}
          onPressTask={openTask}
          refreshKey={refreshKey}
        />

        <View style={{ height: 30 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
