import React, { useCallback, useState } from 'react';
import { Alert, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api, errMsg, User } from '../../api';
import { Badge, Button, Card, EmptyState, Input, Loading, colors, s } from '../../ui';

export default function Staff({ navigation }: any) {
  const [staff, setStaff] = useState<User[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Add form
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [creating, setCreating] = useState(false);

  // Inline edit form (name / reset password / active toggle)
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [savingId, setSavingId] = useState<number | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      setStaff((await api.get('/users')).data);
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const add = async () => {
    setCreating(true);
    try {
      await api.post('/users', { name: name.trim(), username: username.trim(), password });
      setName('');
      setUsername('');
      setPassword('');
      setShowForm(false);
      await load();
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (u: User) => {
    if (editingId === u.id) {
      setEditingId(null);
      return;
    }
    setEditingId(u.id);
    setEditName(u.name);
    setEditPassword('');
  };

  const saveEdit = async (u: User) => {
    if (!editName.trim()) return Alert.alert('Name is required');
    if (editPassword && editPassword.length < 6) {
      return Alert.alert('Password too short', 'New password must be at least 6 characters.');
    }
    setSavingId(u.id);
    try {
      const payload: any = { name: editName.trim() };
      if (editPassword) payload.password = editPassword;
      await api.patch(`/users/${u.id}`, payload);
      setEditingId(null);
      setEditPassword('');
      await load();
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    } finally {
      setSavingId(null);
    }
  };

  const toggle = async (u: User) => {
    setSavingId(u.id);
    try {
      await api.patch(`/users/${u.id}`, { isActive: !u.isActive });
      await load();
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    } finally {
      setSavingId(null);
    }
  };

  const activeCount = staff?.filter((u) => u.isActive).length || 0;
  const inactiveCount = (staff?.length || 0) - activeCount;

  return (
    <ScrollView
      style={s.screen}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <Button
        title={showForm ? 'Cancel' : '+ Add team member'}
        variant={showForm ? 'secondary' : 'primary'}
        onPress={() => setShowForm(!showForm)}
      />

      {showForm ? (
        <Card style={{ marginTop: 8 }}>
          <Text style={[s.title, { marginBottom: 10 }]}>New staff account</Text>
          <Input label="Full name *" value={name} onChangeText={setName} placeholder="e.g. Priya Sharma" />
          <Input
            label="Username *"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            placeholder="e.g. priya"
            helper="Used to log in (min 3 characters, saved in lowercase)"
          />
          <Input
            label="Password *"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Minimum 6 characters"
          />
          <Button
            title={creating ? 'Creating...' : 'Create account'}
            onPress={add}
            disabled={creating || !name.trim() || username.trim().length < 3 || password.length < 6}
          />
        </Card>
      ) : null}

      {!staff ? (
        <Loading />
      ) : staff.length === 0 ? (
        <EmptyState
          title="No team members yet"
          subtitle="Add your staff here so you can assign tasks and track daily attendance."
          actionLabel={showForm ? undefined : '+ Add first member'}
          onAction={showForm ? undefined : () => setShowForm(true)}
        />
      ) : (
        <>
          <Text style={[s.muted, { marginTop: 10, marginBottom: 8 }]}>
            {activeCount} active{inactiveCount > 0 ? ` · ${inactiveCount} inactive` : ''}
          </Text>
          {staff.map((u) => {
            const isEditing = editingId === u.id;
            const isBusy = savingId === u.id;
            return (
              <Card key={u.id}>
                <View style={[s.row, { justifyContent: 'space-between', flexWrap: 'nowrap' }]}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={s.title}>{u.name}</Text>
                    <Text style={s.muted}>@{u.username}</Text>
                  </View>
                  <Badge text={u.isActive ? 'active' : 'inactive'} color={u.isActive ? colors.green : colors.muted} />
                </View>

                <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                  {u.isActive ? (
                    <Button
                      title="+ Task"
                      variant="ghost"
                      compact
                      onPress={() => navigation.navigate('TaskForm', { assignedTo: u.id })}
                      style={{ flex: 1 }}
                    />
                  ) : null}
                  <Button
                    title="Note"
                    variant="secondary"
                    compact
                    onPress={() => navigation.navigate('Notes', { staffId: u.id })}
                    style={{ flex: 1 }}
                  />
                  <Button
                    title="Review"
                    variant="secondary"
                    compact
                    onPress={() => navigation.navigate('Review', { staffId: u.id })}
                    style={{ flex: 1 }}
                  />
                  <Button
                    title={isEditing ? 'Close' : 'Edit'}
                    variant="secondary"
                    compact
                    onPress={() => startEdit(u)}
                    style={{ paddingHorizontal: 12 }}
                  />
                </View>

                {isEditing ? (
                  <View
                    style={{
                      marginTop: 12,
                      paddingTop: 12,
                      borderTopWidth: 1,
                      borderTopColor: colors.border,
                    }}
                  >
                    <Input label="Name" value={editName} onChangeText={setEditName} />
                    <Input
                      label="Reset password (optional)"
                      value={editPassword}
                      onChangeText={setEditPassword}
                      secureTextEntry
                      placeholder="Leave blank to keep current password"
                    />
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <Button
                        title={isBusy ? 'Saving...' : 'Save'}
                        compact
                        disabled={isBusy}
                        onPress={() => saveEdit(u)}
                        style={{ flex: 1 }}
                      />
                      <Button
                        title={u.isActive ? 'Deactivate' : 'Activate'}
                        variant={u.isActive ? 'danger' : 'success'}
                        compact
                        disabled={isBusy}
                        onPress={() => toggle(u)}
                        style={{ flex: 1 }}
                      />
                    </View>
                  </View>
                ) : null}
              </Card>
            );
          })}
        </>
      )}

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}
