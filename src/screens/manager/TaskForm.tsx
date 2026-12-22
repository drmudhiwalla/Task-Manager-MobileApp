import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { api, errMsg, isValidDateStr, shiftDateStr, Task, todayStr, User } from '../../api';
import NotesSection from '../../NotesSection';
import { Badge, Button, Card, Chips, Input, ProgressBar, colors, s } from '../../ui';

// Create & assign a task, or view status, edit details, reassign, and review completion.
export default function TaskForm({ route, navigation }: any) {
  const initialTask: Task | undefined = route.params?.task;
  const [task, setTask] = useState<Task | undefined>(initialTask);
  const [staff, setStaff] = useState<User[]>([]);
  const [staffLoaded, setStaffLoaded] = useState(false);
  const [title, setTitle] = useState(initialTask?.title || '');
  const [description, setDescription] = useState(initialTask?.description || '');
  const [priority, setPriority] = useState<Task['priority']>(initialTask?.priority || 'medium');
  const [dueDate, setDueDate] = useState(initialTask?.dueDate || '');
  const [assignedTo, setAssignedTo] = useState<number | null>(
    initialTask?.assignedTo ?? route.params?.assignedTo ?? null
  );
  const [busy, setBusy] = useState(false);

  const today = todayStr();
  const tomorrow = shiftDateStr(today, 1);

  useEffect(() => {
    navigation.setOptions({ title: task ? 'Task Details' : 'New Task' });
  }, [navigation, task]);

  useEffect(() => {
    api
      .get('/users')
      .then((r) => {
        setStaff(r.data);
        setStaffLoaded(true);
      })
      .catch((e) => {
        setStaffLoaded(true);
        Alert.alert('Error', errMsg(e));
      });
  }, []);

  const selectableStaff = staff.filter((u) => u.isActive || u.id === task?.assignedTo);
  const activeCount = staff.filter((u) => u.isActive).length;

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    if (!title.trim()) return Alert.alert('Title is required', 'Give the task a short, clear title.');
    if (dueDate.trim() && !isValidDateStr(dueDate.trim())) {
      return Alert.alert('Invalid due date', 'Use a valid date in YYYY-MM-DD format (or tap Today / Tomorrow).');
    }
    if (!assignedTo) return Alert.alert('Assign to someone', 'Select a team member for this task.');

    const cleanDate = dueDate.trim();
    run(async () => {
      if (!task) {
        await api.post('/tasks', {
          title: title.trim(),
          description: description.trim() || undefined,
          priority,
          dueDate: cleanDate || undefined,
          assignedTo,
        });
      } else {
        const updated = await api.patch(`/tasks/${task.id}`, {
          title: title.trim(),
          description: description.trim() || null,
          priority,
          dueDate: cleanDate || null,
        });
        setTask(updated.data);
        if (assignedTo !== task.assignedTo) {
          await api.patch(`/tasks/${task.id}/reassign`, { assignedTo });
        }
      }
    });
  };

  const review = (decision: 'approved' | 'rework') =>
    run(async () => {
      await api.patch(`/tasks/${task!.id}/review`, { decision });
    });

  const duePreset = (value: string) => setDueDate(value);

  const statusLabel =
    task?.status === 'done'
      ? task.reviewStatus === 'approved'
        ? 'Approved'
        : task.reviewStatus === 'pending'
          ? 'Waiting for review'
          : 'Done'
      : task?.reviewStatus === 'rework'
        ? 'Rework requested'
        : task?.status === 'in_progress'
          ? 'In progress'
          : 'To do';

  const statusColor =
    task?.status === 'done'
      ? task.reviewStatus === 'approved'
        ? colors.green
        : colors.amber
      : task?.reviewStatus === 'rework'
        ? colors.red
        : colors.primary;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
    <ScrollView style={s.screen} keyboardShouldPersistTaps="handled">
      {task ? (
        <Card>
          <View style={[s.row, { justifyContent: 'space-between' }]}>
            <Badge text={statusLabel} color={statusColor} />
            <Text style={{ fontWeight: '700', color: colors.text }}>{task.progress}% complete</Text>
          </View>
          <View style={{ marginTop: 10, flexDirection: 'row', alignItems: 'center' }}>
            <ProgressBar value={task.progress} />
          </View>
          {task.carryNote && task.status !== 'done' ? (
            <View
              style={{
                marginTop: 10,
                backgroundColor: colors.amberSoft,
                padding: 10,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: '#fde68a',
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: '600', color: colors.amber }}>Carry-forward note</Text>
              <Text style={{ fontSize: 13, color: colors.text, marginTop: 2 }}>{task.carryNote}</Text>
            </View>
          ) : null}
        </Card>
      ) : null}

      {task?.status === 'done' && task.reviewStatus === 'pending' ? (
        <Card style={{ backgroundColor: colors.amberSoft, borderColor: '#fde68a' }}>
          <Text style={[s.title, { marginBottom: 4 }]}>Review completion</Text>
          <Text style={[s.muted, { marginBottom: 10 }]}>
            {task.assignee?.name || 'Staff'} marked this task as done. Approve it or send it back for rework (75%).
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button
              title="Approve"
              variant="success"
              onPress={() => review('approved')}
              disabled={busy}
              style={{ flex: 1 }}
            />
            <Button
              title="Send for rework"
              variant="danger"
              onPress={() => review('rework')}
              disabled={busy}
              style={{ flex: 1 }}
            />
          </View>
        </Card>
      ) : null}

      <Card>
        <Input
          label="Task title *"
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Call follow-up patients"
        />

        <Text style={s.label}>Assign to *</Text>
        {staffLoaded && activeCount === 0 && !task ? (
          <View style={{ marginBottom: 12 }}>
            <Text style={[s.muted, { marginBottom: 6 }]}>No active team members yet.</Text>
            <Button
              title="+ Add team member"
              variant="ghost"
              compact
              onPress={() => navigation.navigate('Staff')}
            />
          </View>
        ) : (
          <Chips
            value={assignedTo}
            onChange={setAssignedTo}
            options={selectableStaff.map((u) => ({
              label: u.isActive ? u.name : `${u.name} (inactive)`,
              value: u.id,
            }))}
          />
        )}

        <Chips
          label="Priority"
          value={priority}
          onChange={setPriority}
          options={[
            { label: 'Low', value: 'low', color: colors.green },
            { label: 'Medium', value: 'medium', color: colors.amber },
            { label: 'High', value: 'high', color: colors.red },
          ]}
        />

        <Text style={s.label}>Due date</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 }}>
          {[
            { label: 'Today', value: today },
            { label: 'Tomorrow', value: tomorrow },
            { label: 'No due date', value: '' },
          ].map((opt) => {
            const active = dueDate.trim() === opt.value;
            return (
              <TouchableOpacity
                key={opt.label}
                onPress={() => duePreset(opt.value)}
                activeOpacity={0.75}
                style={[s.chip, active && { backgroundColor: colors.primary, borderColor: colors.primary }]}
              >
                <Text style={{ color: active ? '#fff' : colors.text, fontWeight: active ? '600' : '400', fontSize: 13 }}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <Input
          value={dueDate}
          onChangeText={setDueDate}
          placeholder="YYYY-MM-DD (optional)"
          autoCapitalize="none"
        />

        <Input
          label="Details / instructions (optional)"
          value={description}
          onChangeText={setDescription}
          placeholder="Add any extra details for the staff member"
          multiline
        />

        <Button
          title={busy ? 'Saving...' : task ? 'Save changes' : 'Create & assign task'}
          onPress={save}
          disabled={busy}
        />
      </Card>

      {task ? (
        <NotesSection
          taskId={task.id}
          title="Task notes"
          subtitle="Communicate updates or instructions with the assigned staff member."
          placeholder="Add a note on this task..."
          emptyText="No notes on this task yet."
        />
      ) : null}

      <View style={{ height: 30 }} />
    </ScrollView>
    </KeyboardAvoidingView>
  );
}
