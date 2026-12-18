import React, { useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Button } from './ui';

export default function CameraCapture({ onCapture, busy }: { onCapture: (uri: string) => void; busy?: boolean }) {
  const [perm, requestPerm] = useCameraPermissions();
  const ref = useRef<CameraView>(null);

  if (!perm) return <View />;
  if (!perm.granted) {
    return (
      <View style={{ padding: 20 }}>
        <Text style={{ marginBottom: 12 }}>Camera permission is needed to take the photo.</Text>
        <Button title="Allow camera" onPress={requestPerm} />
      </View>
    );
  }
  return (
    <View style={{ flex: 1 }}>
      <CameraView ref={ref} style={StyleSheet.absoluteFill} facing="front" />
      <View style={{ position: 'absolute', bottom: 30, left: 20, right: 20 }}>
        <Button
          title={busy ? 'Saving...' : 'Take photo'}
          disabled={busy}
          onPress={async () => {
            const p = await ref.current?.takePictureAsync({ quality: 0.5 });
            if (p?.uri) onCapture(p.uri);
          }}
        />
      </View>
    </View>
  );
}
