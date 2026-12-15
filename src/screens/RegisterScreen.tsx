import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { CheckSquare, Square, UserPlus } from 'lucide-react-native';
import { SafeScreen } from '../components/ui';
import { useTheme } from '../theme/ThemeContext';

export interface RegisterScreenProps {
  onRegister: (input: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
  }) => Promise<void>;
  onNavigateLogin: () => void;
}

export function RegisterScreen({ onRegister, onNavigateLogin }: RegisterScreenProps) {
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  // Explicit opt-in consent checkboxes (never pre-checked per RA 10173)
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [alertsOptIn, setAlertsOptIn] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);

    if (!name.trim() || !email.trim() || !password) {
      setError('Please complete all required fields.');
      return;
    }

    if (password !== passwordConfirmation) {
      setError('Passwords do not match.');
      return;
    }

    if (!privacyAccepted) {
      setError('You must explicitly accept the Privacy Policy (RA 10173) and Terms of Service.');
      return;
    }

    setSubmitting(true);
    try {
      await onRegister({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        password_confirmation: passwordConfirmation,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeScreen scrollable contentContainerStyle={styles.container}>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
        ]}
      >
        <Text style={[styles.title, { color: colors.textPrimary }]}>Create Driver Account</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Track verified pump prices, net detour savings, and personal refuel logs.
        </Text>

        {error ? (
          <View style={[styles.errorBox, { borderColor: colors.statusDanger }]}>
            <Text style={[styles.errorText, { color: colors.statusDanger }]}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.textPrimary }]}>Full Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Juan Dela Cruz"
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

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.textPrimary }]}>Email Address</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="juan@ikarga.ph"
            placeholderTextColor={colors.textSecondary}
            autoCapitalize="none"
            keyboardType="email-address"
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

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.textPrimary }]}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Min 8 chars, mixed case + number"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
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

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.textPrimary }]}>Confirm Password</Text>
          <TextInput
            value={passwordConfirmation}
            onChangeText={setPasswordConfirmation}
            placeholder="Re-enter password"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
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

        <Pressable
          onPress={() => setPrivacyAccepted((prev) => !prev)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: privacyAccepted }}
          style={styles.checkboxRow}
        >
          {privacyAccepted ? (
            <CheckSquare size={20} color={colors.brandPrimary} />
          ) : (
            <Square size={20} color={colors.textSecondary} />
          )}
          <Text style={[styles.checkboxLabel, { color: colors.textSecondary }]}>
            I explicitly agree to the iKarga Terms of Service and Data Privacy Notice (RA 10173).
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setAlertsOptIn((prev) => !prev)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: alertsOptIn }}
          style={styles.checkboxRow}
        >
          {alertsOptIn ? (
            <CheckSquare size={20} color={colors.brandPrimary} />
          ) : (
            <Square size={20} color={colors.textSecondary} />
          )}
          <Text style={[styles.checkboxLabel, { color: colors.textSecondary }]}>
            Optional: Send me weekly Tuesday oil price hike and rollback advisories.
          </Text>
        </Pressable>

        <Pressable
          onPress={handleSubmit}
          disabled={submitting}
          accessibilityRole="button"
          style={[
            styles.primaryButton,
            { backgroundColor: colors.brandPrimary, opacity: submitting ? 0.65 : 1 },
          ]}
        >
          <UserPlus size={18} color="#FFFFFF" />
          <Text style={styles.primaryButtonText}>
            {submitting ? 'Creating Account...' : 'Create Account'}
          </Text>
        </Pressable>

        <Pressable
          onPress={onNavigateLogin}
          accessibilityRole="button"
          style={styles.linkButton}
        >
          <Text style={[styles.linkText, { color: colors.brandPrimary }]}>
            Already have an account? Sign In
          </Text>
        </Pressable>
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    marginBottom: 18,
  },
  errorBox: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '500',
  },
  field: {
    marginBottom: 12,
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
    paddingHorizontal: 14,
    fontSize: 15,
  },
  checkboxRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 4,
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  primaryButton: {
    marginTop: 12,
    minHeight: 48,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  linkButton: {
    marginTop: 12,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
