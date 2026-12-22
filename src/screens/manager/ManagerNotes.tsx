import React, { useCallback, useEffect, useState } from 'react';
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
import { api, errMsg, Task, User } from '../../api';
import NotesSection from '../../NotesSection';
import { Card, EmptyState, colors, s } from '../../ui';

export default function ManagerNotes({ route, navigation }: any) {
  const [staff, setStaff] = useState<User[]>([]);
  const [staffLoaded, setStaffLoaded] = useState(false);
  const [staffId, setStaffId] = useState<number | null>(route.params?.staffId ?? null);
  const [scope, setScope] = useState<'all' | 'general'>('all');
  const [refreshKey, setRefreshKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (route.params?.staffId !== undefined) {
      setStaffId(route.params.staffId);
    }
  }, [route.params?.staffId]);

  const loadStaff = useCallback(async () => {
    try {
      const res = await api.get('/users');
      setStaff(res.data);
      setStaffLoaded(true);
    } catch (e) {
      setStaffLoaded(true);
      Alert.alert('Error', errMsg(e));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStaff();
      setRefreshKey((k) => k + 1);
    }, [loadStaff])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStaff();
    setRefreshKey((k) => k + 1);
    setRefreshing(false);
  };

  const openTask = async (taskId: number) => {
    try {
      const res = await api.get('/tasks');
      const task = (res.data as Task[]).find((t) => t.id === taskId);
      if (task) navigation.navigate('TaskForm', { task });
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    }
  };

  const selectedStaff = staff.find((u) => u.id === staffId);

  if (staffLoaded && staff.length === 0) {
    return (
      <View style={s.screen}>
        <EmptyState
          title="No team members yet"
          subtitle="Add a staff member first to send and receive notes."
          actionLabel="+ Add team member"
          onAction={() => navigation.navigate('Staff')}
        />
      </View>
    );
  }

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
        <Text style={s.label}>Team member</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
          {[{ id: 0, name: 'All team' }, ...staff].map((u) => {
            const active = (staffId ?? 0) === u.id;
            return (
              <TouchableOpacity
                key={u.id}
                onPress={() => setStaffId(u.id === 0 ? null : u.id)}
                activeOpacity={0.75}
                style={[s.chip, active && { backgroundColor: colors.primary, borderColor: colors.primary }]}
              >
                <Text style={{ color: active ? '#fff' : colors.text, fontWeight: active ? '600' : '400', fontSize: 13 }}>
                  {u.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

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
                style={[s.chip, active && { backgroundColor: colors.text, borderColor: colors.text }]}
              >
                <Text style={{ color: active ? '#fff' : colors.text, fontWeight: active ? '600' : '400', fontSize: 13 }}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {!staffId ? (
          <Card style={{ backgroundColor: colors.primarySoft, borderColor: '#bfdbfe' }}>
            <Text style={{ fontSize: 13, color: colors.primary, fontWeight: '600' }}>
              Select a team member above to send a direct note.
            </Text>
          </Card>
        ) : null}

        <NotesSection
          staffId={staffId}
          scope={scope}
          title={selectedStaff ? `Notes with ${selectedStaff.name}` : 'All team notes'}
          subtitle={
            selectedStaff
              ? 'Send a direct message or review task notes with this team member.'
              : 'Showing latest notes across your team (direct and task notes).'
          }
          placeholder={
            selectedStaff ? `Write a note to ${selectedStaff.name}...` : 'Select a team member first...'
          }
          emptyText={
            selectedStaff
              ? `No notes with ${selectedStaff.name} yet.`
              : 'No notes yet. Pick a team member above to send the first note.'
          }
          showStaffTag={!staffId}
          showTaskTag={scope === 'all'}
          canCompose={Boolean(staffId)}
          onPressTask={openTask}
          refreshKey={refreshKey}
        />

        <View style={{ height: 30 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
