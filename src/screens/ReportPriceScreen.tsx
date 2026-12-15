import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ArrowLeft, Camera, CheckCircle2, Image as ImageIcon, Send } from 'lucide-react-native';
import { SafeScreen, SearchablePicker } from '../components/ui';
import { useTheme } from '../theme/ThemeContext';
import { FuelGrade, PriceReportInput, StationDetail } from '../types/api';

const FUEL_GRADE_OPTIONS = [
  { label: 'Diesel', value: 'diesel' },
  { label: 'Unleaded 91', value: 'unleaded_91' },
  { label: 'Premium 95', value: 'premium_95' },
  { label: 'Premium 97', value: 'premium_97' },
  { label: 'Kerosene', value: 'kerosene' },
];

export function generateReportIdempotencyKey(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `ikarga-report-${Date.now()}-${rand}`;
}

export interface ReportPriceScreenProps {
  station: StationDetail;
  onBack: () => void;
  onSubmitReport: (
    payload: PriceReportInput
  ) => Promise<{ queuedOffline: boolean; status: string; pointsAwarded: number }>;
}

export function ReportPriceScreen({
  station,
  onBack,
  onSubmitReport,
}: ReportPriceScreenProps) {
  const { colors } = useTheme();
  const [mode, setMode] = useState<'photo' | 'manual'>('photo');
  const [fuelType, setFuelType] = useState<FuelGrade>('diesel');
  const [manualPrice, setManualPrice] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoMimeType, setPhotoMimeType] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const captureFromCamera = async () => {
    setErrorMessage(null);
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      setErrorMessage('Camera permission denied. Choose a gallery photo or enter prices manually.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.75,
      allowsEditing: false,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
      setPhotoMimeType(result.assets[0].mimeType ?? 'image/jpeg');
    }
  };

  const pickFromGallery = async () => {
    setErrorMessage(null);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.75,
      allowsEditing: false,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
      setPhotoMimeType(result.assets[0].mimeType ?? 'image/jpeg');
    }
  };

  const handleSubmit = async () => {
    setErrorMessage(null);
    setStatusMessage(null);

    if (mode === 'photo' && !photoUri) {
      setErrorMessage('Snap a photo of the price pylon/receipt or switch to Manual Entry.');
      return;
    }

    const parsedPrice = Number(manualPrice);
    if (mode === 'manual' && (!parsedPrice || parsedPrice <= 0)) {
      setErrorMessage('Enter a valid price per liter.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await onSubmitReport({
        station_id: station.id,
        station_name: station.name,
        mode,
        fuel_type: mode === 'manual' ? fuelType : undefined,
        reported_price: mode === 'manual' ? Number(parsedPrice.toFixed(2)) : undefined,
        image_uri: mode === 'photo' ? photoUri : null,
        image_mime_type: mode === 'photo' ? photoMimeType : null,
        idempotency_key: generateReportIdempotencyKey(),
        submitted_at_iso: new Date().toISOString(),
      });

      if (result.queuedOffline) {
        setStatusMessage('Saved offline. Your price report will upload automatically when connected.');
      } else if (result.status === 'quarantined') {
        setStatusMessage('Submitted for moderation review due to an unusual price spread.');
      } else {
        setStatusMessage(`Price report submitted (+${result.pointsAwarded} reward points).`);
      }

      setManualPrice('');
      setPhotoUri(null);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to submit price report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeScreen scrollable contentContainerStyle={styles.container}>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Back to station detail"
        style={styles.backButton}
      >
        <ArrowLeft size={18} color={colors.textPrimary} />
        <Text style={[styles.backText, { color: colors.textPrimary }]}>Back</Text>
      </Pressable>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
        ]}
      >
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          Report / Snap Price Board
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {station.name} • {station.city}
        </Text>

        <View
          style={[
            styles.modeSwitch,
            { backgroundColor: colors.bgCanvas, borderColor: colors.borderSubtle },
          ]}
        >
          <Pressable
            onPress={() => setMode('photo')}
            accessibilityRole="button"
            style={[
              styles.modeBtn,
              mode === 'photo' && { backgroundColor: colors.brandPrimary },
            ]}
          >
            <Camera size={16} color={mode === 'photo' ? '#FFFFFF' : colors.textSecondary} />
            <Text
              style={[
                styles.modeBtnText,
                { color: mode === 'photo' ? '#FFFFFF' : colors.textSecondary },
              ]}
            >
              Snap Photo (AI OCR)
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setMode('manual')}
            accessibilityRole="button"
            style={[
              styles.modeBtn,
              mode === 'manual' && { backgroundColor: colors.brandPrimary },
            ]}
          >
            <Text
              style={[
                styles.modeBtnText,
                { color: mode === 'manual' ? '#FFFFFF' : colors.textSecondary },
              ]}
            >
              Manual Entry
            </Text>
          </Pressable>
        </View>

        {statusMessage ? (
          <View style={[styles.banner, { borderColor: colors.statusSavings }]}>
            <CheckCircle2 size={16} color={colors.statusSavings} />
            <Text style={[styles.bannerText, { color: colors.textPrimary }]}>{statusMessage}</Text>
          </View>
        ) : null}

        {errorMessage ? (
          <View style={[styles.banner, { borderColor: colors.statusDanger }]}>
            <Text style={[styles.bannerText, { color: colors.statusDanger }]}>{errorMessage}</Text>
          </View>
        ) : null}

        {mode === 'photo' ? (
          <View style={styles.photoSection}>
            <View style={styles.photoActions}>
              <Pressable
                onPress={captureFromCamera}
                accessibilityRole="button"
                style={[styles.photoBtn, { backgroundColor: colors.brandTint }]}
              >
                <Camera size={18} color={colors.brandPrimary} />
                <Text style={[styles.photoBtnText, { color: colors.brandPrimary }]}>
                  Take Photo
                </Text>
              </Pressable>

              <Pressable
                onPress={pickFromGallery}
                accessibilityRole="button"
                style={[
                  styles.photoBtn,
                  { backgroundColor: colors.bgCanvas, borderColor: colors.borderSubtle, borderWidth: 1 },
                ]}
              >
                <ImageIcon size={18} color={colors.textPrimary} />
                <Text style={[styles.photoBtnText, { color: colors.textPrimary }]}>
                  Gallery
                </Text>
              </Pressable>
            </View>

            {photoUri ? (
              <Image
                source={{ uri: photoUri }}
                accessibilityLabel="Captured fuel price board preview"
                style={styles.previewImage}
              />
            ) : (
              <Text style={[styles.hint, { color: colors.textSecondary }]}>
                Capture a clear photo of the station price pylon or fuel receipt. EXIF GPS metadata is stripped automatically on upload.
              </Text>
            )}
          </View>
        ) : (
          <View style={styles.manualSection}>
            <SearchablePicker
              label="Fuel Grade"
              searchPlaceholder="Search fuel grades..."
              options={FUEL_GRADE_OPTIONS}
              selectedValue={fuelType}
              onSelect={(val) => setFuelType(val as FuelGrade)}
            />

            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>
                Observed Pump Price / Liter (PHP)
              </Text>
              <TextInput
                value={manualPrice}
                onChangeText={setManualPrice}
                keyboardType="decimal-pad"
                placeholder="e.g. 56.40"
                placeholderTextColor={colors.textSecondary}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.bgCanvas,
                    borderColor: colors.borderSubtle,
                    color: colors.textPrimary,
                  },
                ]}
              />
            </View>
          </View>
        )}

        <Pressable
          onPress={handleSubmit}
          disabled={submitting}
          accessibilityRole="button"
          style={[
            styles.submitBtn,
            { backgroundColor: colors.brandPrimary, opacity: submitting ? 0.65 : 1 },
          ]}
        >
          <Send size={16} color="#FFFFFF" />
          <Text style={styles.submitText}>
            {submitting ? 'Submitting...' : 'Submit Price Report'}
          </Text>
        </Pressable>
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  backButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 15,
    fontWeight: '600',
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    gap: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 13,
  },
  modeSwitch: {
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: 1,
    padding: 4,
    gap: 6,
  },
  modeBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  modeBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  banner: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  photoSection: {
    gap: 12,
  },
  photoActions: {
    flexDirection: 'row',
    gap: 10,
  },
  photoBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  photoBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    resizeMode: 'cover',
  },
  hint: {
    fontSize: 12,
    lineHeight: 18,
  },
  manualSection: {
    gap: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  submitBtn: {
    minHeight: 48,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
