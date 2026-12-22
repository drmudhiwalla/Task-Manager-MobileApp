import React, { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { api, errMsg, Task } from '../../api';
import { Badge, Button, Card, Chips, colors, s } from '../../ui';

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
    <ScrollView style={s.screen}>
      <Card>
        <Text style={s.h2}>{task.title}</Text>
        <View style={[s.row, { marginBottom: 6 }]}>
          <Badge
            text={task.status === 'done' ? 'done' : task.status === 'in_progress' ? 'in progress' : 'to do'}
            color={task.status === 'done' ? colors.green : task.status === 'in_progress' ? colors.primary : colors.muted}
          />
        </View>
        {task.description ? <Text style={{ marginVertical: 10, color: colors.text }}>{task.description}</Text> : null}
        {task.carryNote && task.status !== 'done' ? (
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
    </ScrollView>
  );
}
