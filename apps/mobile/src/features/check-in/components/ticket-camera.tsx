import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Radius, Spacing } from '@/constants/theme';

export function TicketCamera({ onScan }: { onScan: (code: string) => void }) {
  const { t } = useTranslation();
  const [permission, requestPermission] = useCameraPermissions();
  const scanned = useRef(false);

  if (!permission) return null;
  if (!permission.granted) {
    return (
      <Card>
        <AppText>{permission.canAskAgain ? t('scan.cameraNeeded') : t('scan.cameraBlocked')}</AppText>
        {permission.canAskAgain ? (
          <Button label={t('scan.allowCamera')} onPress={() => void requestPermission()} />
        ) : null}
      </Card>
    );
  }
  return (
    <View style={styles.stack}>
      <View style={styles.frame}>
        <CameraView
          style={styles.camera}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={({ data }) => {
            if (scanned.current) return;
            scanned.current = true;
            onScan(data);
          }}
        />
      </View>
      <AppText color="textMuted" align="center">
        {t('scan.aim')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: Spacing.sm },
  frame: { aspectRatio: 1, borderRadius: Radius.lg, overflow: 'hidden' },
  camera: { flex: 1 },
});
