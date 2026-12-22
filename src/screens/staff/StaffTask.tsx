import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { api, errMsg, Task } from '../../api';
import NotesSection from '../../NotesSection';
import { Badge, Button, Card, Chips, colors, priorityColor, s } from '../../ui';

export default function StaffTask({ route, navigation }: any) {
  const task: Task = route.params.task;
  const canEdit: boolean = route.params.canEdit;
  const [progress, setProgress] = useState<number>(task.progress);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      await api.patch(`/tasks/${task.id}/progress`, { progress });
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <ScrollView style={s.screen} keyboardShouldPersistTaps="handled">
        <Card>
          <Text style={s.h2}>{task.title}</Text>
          <View style={s.row}>
            <Badge text={task.priority} color={priorityColor(task.priority)} />
            {task.reviewStatus === 'approved' ? <Badge text="approved" color={colors.green} /> : null}
            {task.reviewStatus === 'pending' ? <Badge text="pending review" color={colors.amber} /> : null}
            {task.reviewStatus === 'rework' ? <Badge text="rework" color={colors.red} /> : null}
            <Text style={s.muted}>{task.dueDate ? `Due ${task.dueDate}` : 'No due date'}</Text>
          </View>
          {task.description ? <Text style={{ marginVertical: 12, color: colors.text }}>{task.description}</Text> : null}
          {task.carryNote ? (
            <Text style={[s.muted, { color: colors.amber, marginTop: 4 }]}>
              Carry-forward note: {task.carryNote}
            </Text>
          ) : null}
          <View style={{ height: 14 }} />
          <Chips
            label={`Progress: ${progress}%`}
            options={[0, 25, 50, 75, 100].map((n) => ({ label: `${n}%`, value: n }))}
            value={progress}
            onChange={
              canEdit
                ? setProgress
                : () =>
                    Alert.alert(
                      'Check in first',
                      'You must be checked in (and not checked out) to update tasks.'
                    )
            }
          />
          {canEdit ? (
            <Button
              title={busy ? 'Saving...' : 'Save progress'}
              onPress={save}
              disabled={busy || progress === task.progress}
            />
          ) : null}
        </Card>

        <NotesSection
          taskId={task.id}
          title="Notes on this task"
          subtitle="Leave an update or ask your manager a question about this task."
          placeholder="Write a note about this task..."
          emptyText="No notes on this task yet."
        />

        <View style={{ height: 30 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
