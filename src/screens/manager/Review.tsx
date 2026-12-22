import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Image,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  api,
  Attendance,
  errMsg,
  fmtDateLabel,
  isValidDateStr,
  photoUrl,
  shiftDateStr,
  Task,
  todayStr,
  User,
} from '../../api';
import NotesSection from '../../NotesSection';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Loading,
  ProgressBar,
  StatTile,
  colors,
  fmtTime,
  priorityColor,
  s,
} from '../../ui';

interface ReviewData {
  attendance: Attendance | null;
  tasks: Task[];
  carryNotes: { id: number; taskId: number; note: string }[];
  points: { id: number; points: number; reason: string }[];
  pointsTotal: number;
}

const POINT_PRESETS = [10, 5, 2, -2, -5, -10];
const REASON_PRESETS = [
  'Great work',
  'All tasks completed',
  'On time & thorough',
  'Late update',
  'Incomplete work',
];

export default function Review({ route, navigation }: any) {
  const [staff, setStaff] = useState<User[]>([]);
  const [staffLoaded, setStaffLoaded] = useState(false);
  const [staffId, setStaffId] = useState<number | null>(route.params?.staffId ?? null);
  const [date, setDate] = useState(route.params?.date || todayStr());
  const [showDateInput, setShowDateInput] = useState(false);
  const [data, setData] = useState<ReviewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [points, setPoints] = useState('');
  const [reason, setReason] = useState('');
  const [savingPoints, setSavingPoints] = useState(false);

  const today = todayStr();
  const yesterday = shiftDateStr(today, -1);

  useEffect(() => {
    if (route.params?.staffId !== undefined) setStaffId(route.params.staffId);
    if (route.params?.date) setDate(route.params.date);
  }, [route.params?.staffId, route.params?.date]);

  const loadStaff = useCallback(async () => {
    try {
      const r = await api.get('/users');
      const list: User[] = r.data;
      setStaff(list);
      setStaffLoaded(true);
      setStaffId((curr) => {
        if (curr && list.some((u) => u.id === curr)) return curr;
        const firstActive = list.find((u) => u.isActive) || list[0];
        return firstActive ? firstActive.id : null;
      });
    } catch (e) {
      setStaffLoaded(true);
      Alert.alert('Error', errMsg(e));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStaff();
    }, [loadStaff])
  );

  const load = useCallback(
    async (isRefresh = false) => {
      if (!staffId || !isValidDateStr(date)) {
        setData(null);
        return;
      }
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        setData((await api.get(`/review/${staffId}/${date}`)).data);
      } catch (e) {
        Alert.alert('Error', errMsg(e));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [staffId, date]
  );

  useEffect(() => {
    load();
  }, [load]);

  const addPoints = async () => {
    const n = Number(points);
    if (!Number.isInteger(n) || n === 0) {
      return Alert.alert('Invalid points', 'Enter a non-zero whole number (e.g. 5 or -3).');
    }
    if (reason.trim().length < 3) {
      return Alert.alert('Reason required', 'Add a short reason (at least 3 characters).');
    }
    setSavingPoints(true);
    try {
      await api.post('/points', { staffId, date, points: n, reason: reason.trim() });
      setPoints('');
      setReason('');
      await load();
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    } finally {
      setSavingPoints(false);
    }
  };

  const selectedStaff = staff.find((u) => u.id === staffId);
  const a = data?.attendance;
  const doneTasks = data?.tasks.filter((t) => t.status === 'done').length || 0;
  const parsedPts = Number(points);
  const validPts = points !== '' && Number.isInteger(parsedPts) && parsedPts !== 0;

  if (staffLoaded && staff.length === 0) {
    return (
      <View style={s.screen}>
        <EmptyState
          title="No team members yet"
          subtitle="Add a staff member first to review attendance and award points."
          actionLabel="+ Add team member"
          onAction={() => navigation.navigate('Staff')}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={s.screen}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <Text style={s.label}>Team member</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
        {staff.map((u) => {
          const active = staffId === u.id;
          return (
            <TouchableOpacity
              key={u.id}
              onPress={() => setStaffId(u.id)}
              activeOpacity={0.75}
              style={[s.chip, active && { backgroundColor: colors.primary, borderColor: colors.primary }]}
            >
              <Text style={{ color: active ? '#fff' : colors.text, fontWeight: active ? '600' : '400', fontSize: 13 }}>
                {u.name}
                {!u.isActive ? ' (off)' : ''}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <Text style={s.label}>Day</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <TouchableOpacity
          onPress={() => isValidDateStr(date) && setDate(shiftDateStr(date, -1))}
          style={[s.card, { paddingVertical: 10, paddingHorizontal: 14, marginBottom: 0 }]}
        >
          <Text style={{ fontSize: 18, color: colors.text, fontWeight: '600' }}>‹</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setShowDateInput(!showDateInput)}
          style={[s.card, { flex: 1, paddingVertical: 10, alignItems: 'center', marginBottom: 0 }]}
        >
          <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text }}>
            {fmtDateLabel(date)} · {date}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => isValidDateStr(date) && date < today && setDate(shiftDateStr(date, 1))}
          disabled={!isValidDateStr(date) || date >= today}
          style={[
            s.card,
            {
              paddingVertical: 10,
              paddingHorizontal: 14,
              marginBottom: 0,
              opacity: !isValidDateStr(date) || date >= today ? 0.35 : 1,
            },
          ]}
        >
          <Text style={{ fontSize: 18, color: colors.text, fontWeight: '600' }}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={{ flexDirection: 'row', marginBottom: 8 }}>
        {[
          { label: 'Today', value: today },
          { label: 'Yesterday', value: yesterday },
        ].map((opt) => {
          const active = date === opt.value;
          return (
            <TouchableOpacity
              key={opt.label}
              onPress={() => {
                setDate(opt.value);
                setShowDateInput(false);
              }}
              style={[s.chip, active && { backgroundColor: colors.text, borderColor: colors.text }]}
            >
              <Text style={{ color: active ? '#fff' : colors.text, fontWeight: active ? '600' : '400', fontSize: 13 }}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
        <TouchableOpacity
          onPress={() => setShowDateInput(!showDateInput)}
          style={[s.chip, showDateInput && { backgroundColor: colors.primarySoft, borderColor: colors.primary }]}
        >
          <Text style={{ color: showDateInput ? colors.primary : colors.text, fontSize: 13 }}>
            {showDateInput ? 'Hide date box' : 'Pick date'}
          </Text>
        </TouchableOpacity>
      </View>

      {showDateInput ? (
        <Input
          label="Custom date (YYYY-MM-DD)"
          value={date}
          onChangeText={setDate}
          autoCapitalize="none"
          placeholder="2026-12-22"
        />
      ) : null}

      {loading ? <Loading /> : null}

      {!loading && data ? (
        <>
          <View style={{ flexDirection: 'row', gap: 10, marginVertical: 10 }}>
            <StatTile
              label="Attendance"
              value={!a ? 'Absent' : a.checkOutAt ? 'Done' : 'Active'}
              accent={!a ? colors.red : a.checkOutAt ? colors.green : colors.primary}
              bg={!a ? colors.redSoft : a.checkOutAt ? colors.greenSoft : colors.primarySoft}
            />
            <StatTile
              label="Tasks done"
              value={`${doneTasks}/${data.tasks.length}`}
              accent={colors.text}
            />
            <StatTile
              label="Points"
              value={data.pointsTotal > 0 ? `+${data.pointsTotal}` : `${data.pointsTotal}`}
              accent={
                data.pointsTotal > 0 ? colors.green : data.pointsTotal < 0 ? colors.red : colors.text
              }
            />
          </View>

          <Card>
            <Text style={s.title}>Attendance & photos</Text>
            {!a ? (
              <Text style={s.muted}>{selectedStaff?.name || 'Staff member'} did not check in on this date.</Text>
            ) : (
              <>
                <Text style={[s.muted, { marginTop: 4 }]}>
                  Check-in: {fmtTime(a.checkInAt)}   ·   Check-out:{' '}
                  {a.checkOutAt ? fmtTime(a.checkOutAt) : 'Not checked out yet'}
                </Text>
                <View style={{ flexDirection: 'row', gap: 12, marginTop: 10 }}>
                  <View style={{ alignItems: 'center' }}>
                    <Image
                      source={{ uri: photoUrl(a.checkInPhoto) }}
                      style={{ width: 120, height: 120, borderRadius: 10, backgroundColor: '#e5e7eb' }}
                    />
                    <Text style={[s.muted, { marginTop: 4 }]}>In · {fmtTime(a.checkInAt)}</Text>
                  </View>
                  {a.checkOutPhoto ? (
                    <View style={{ alignItems: 'center' }}>
                      <Image
                        source={{ uri: photoUrl(a.checkOutPhoto) }}
                        style={{ width: 120, height: 120, borderRadius: 10, backgroundColor: '#e5e7eb' }}
                      />
                      <Text style={[s.muted, { marginTop: 4 }]}>Out · {fmtTime(a.checkOutAt)}</Text>
                    </View>
                  ) : null}
                </View>
              </>
            )}
          </Card>

          <Text style={s.h2}>Award points</Text>
          {a?.checkOutAt ? (
            <Card>
              <Text style={s.label}>Quick points</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 }}>
                {POINT_PRESETS.map((val) => {
                  const active = points === String(val);
                  const chipColor = val > 0 ? colors.green : colors.red;
                  return (
                    <TouchableOpacity
                      key={val}
                      onPress={() => setPoints(String(val))}
                      activeOpacity={0.75}
                      style={[
                        s.chip,
                        active && { backgroundColor: chipColor, borderColor: chipColor },
                      ]}
                    >
                      <Text
                        style={{
                          color: active ? '#fff' : chipColor,
                          fontWeight: '700',
                          fontSize: 13,
                        }}
                      >
                        {val > 0 ? `+${val}` : val}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Input
                label="Points (custom + or -)"
                value={points}
                onChangeText={setPoints}
                placeholder="e.g. 5 or -3"
                keyboardType="numbers-and-punctuation"
              />

              <Text style={s.label}>Quick reason</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 }}>
                {REASON_PRESETS.map((r) => (
                  <TouchableOpacity
                    key={r}
                    onPress={() => setReason(r)}
                    activeOpacity={0.75}
                    style={[
                      s.chip,
                      reason === r && { backgroundColor: colors.primarySoft, borderColor: colors.primary },
                    ]}
                  >
                    <Text
                      style={{
                        color: reason === r ? colors.primary : colors.text,
                        fontWeight: reason === r ? '600' : '400',
                        fontSize: 12,
                      }}
                    >
                      {r}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Input
                label="Reason *"
                value={reason}
                onChangeText={setReason}
                placeholder="Short reason for the points"
                maxLength={300}
              />

              <Button
                title={
                  savingPoints
                    ? 'Saving...'
                    : validPts
                      ? parsedPts > 0
                        ? `Give +${parsedPts} points`
                        : `Deduct ${Math.abs(parsedPts)} points`
                      : 'Add points'
                }
                variant={validPts && parsedPts < 0 ? 'danger' : 'primary'}
                onPress={addPoints}
                disabled={savingPoints || !validPts || reason.trim().length < 3}
              />
            </Card>
          ) : (
            <Card style={{ backgroundColor: colors.amberSoft, borderColor: '#fde68a' }}>
              <Text style={{ color: colors.amber, fontWeight: '600', fontSize: 13 }}>
                Points locked until check-out
              </Text>
              <Text style={[s.muted, { marginTop: 2 }]}>
                Points can be given once {selectedStaff?.name || 'the staff member'} checks out for {date}.
              </Text>
            </Card>
          )}

          {data.points.length > 0 ? (
            <View style={{ marginBottom: 6 }}>
              <Text style={s.label}>
                Points given on {date} (total {data.pointsTotal > 0 ? `+${data.pointsTotal}` : data.pointsTotal})
              </Text>
              {data.points.map((p) => (
                <Card key={p.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={[s.muted, { flex: 1, marginRight: 10, color: colors.text }]}>{p.reason}</Text>
                  <Text
                    style={{
                      fontSize: 17,
                      fontWeight: '700',
                      color: p.points > 0 ? colors.green : colors.red,
                    }}
                  >
                    {p.points > 0 ? `+${p.points}` : p.points}
                  </Text>
                </Card>
              ))}
            </View>
          ) : null}

          <Text style={s.h2}>Tasks ({data.tasks.length})</Text>
          {data.tasks.length === 0 ? (
            <Text style={s.muted}>No tasks linked to this day.</Text>
          ) : (
            data.tasks.map((t) => {
              const note = data.carryNotes.find((n) => n.taskId === t.id);
              return (
                <Card key={t.id} onPress={() => navigation.navigate('TaskForm', { task: t })}>
                  <View style={[s.row, { justifyContent: 'space-between', flexWrap: 'nowrap' }]}>
                    <Text style={[s.title, { flex: 1, marginRight: 8 }]}>{t.title}</Text>
                    <Text style={{ color: colors.muted, fontSize: 13, fontWeight: '600' }}>{t.progress}%</Text>
                  </View>
                  <View style={[s.row, { marginTop: 6 }]}>
                    <Badge text={t.priority} color={priorityColor(t.priority)} />
                    <Badge
                      text={
                        t.status === 'done'
                          ? t.reviewStatus === 'approved'
                            ? 'approved'
                            : 'needs review'
                          : t.reviewStatus === 'rework'
                            ? 'rework'
                            : t.status.replace('_', ' ')
                      }
                      color={
                        t.status === 'done'
                          ? t.reviewStatus === 'approved'
                            ? colors.green
                            : colors.amber
                          : t.reviewStatus === 'rework'
                            ? colors.red
                            : colors.primary
                      }
                    />
                  </View>
                  <View style={{ marginTop: 8, flexDirection: 'row', alignItems: 'center' }}>
                    <ProgressBar value={t.progress} />
                  </View>
                  {note ? (
                    <Text style={[s.muted, { color: colors.amber, marginTop: 6 }]}>
                      Carry-forward: {note.note}
                    </Text>
                  ) : null}
                </Card>
              );
            })
          )}
        </>
      ) : null}

      {staffId ? (
        <View style={{ marginTop: 6 }}>
          <NotesSection
            staffId={staffId}
            scope="general"
            title={`Direct notes with ${selectedStaff?.name || 'staff'}`}
            subtitle="Leave a general note or feedback for this team member."
            placeholder={`Write a note to ${selectedStaff?.name || 'staff'}...`}
            emptyText="No direct notes yet."
          />
        </View>
      ) : null}

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}
