import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Fuel, LogIn } from 'lucide-react-native';
import { SafeScreen } from '../components/ui';
import { useTheme } from '../theme/ThemeContext';

export interface LoginScreenProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onNavigateRegister: () => void;
}

export function LoginScreen({ onLogin, onNavigateRegister }: LoginScreenProps) {
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      await onLogin(email.trim().toLowerCase(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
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
        <View style={[styles.brandBadge, { backgroundColor: colors.brandNavy }]}>
          <Fuel size={24} color="#FFFFFF" />
        </View>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Sign in to iKarga</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Powered by USIntellix — Real-Time Fuel Price Intelligence
        </Text>

        {error ? (
          <View style={[styles.errorBox, { borderColor: colors.statusDanger }]}>
            <Text style={[styles.errorText, { color: colors.statusDanger }]}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.textPrimary }]}>Email Address</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="driver@ikarga.ph"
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
            placeholder="Enter password"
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
          onPress={handleSubmit}
          disabled={submitting}
          accessibilityRole="button"
          style={[
            styles.primaryButton,
            { backgroundColor: colors.brandPrimary, opacity: submitting ? 0.65 : 1 },
          ]}
        >
          <LogIn size={18} color="#FFFFFF" />
          <Text style={styles.primaryButtonText}>
            {submitting ? 'Signing in...' : 'Sign In'}
          </Text>
        </Pressable>

        <Pressable
          onPress={onNavigateRegister}
          accessibilityRole="button"
          style={styles.linkButton}
        >
          <Text style={[styles.linkText, { color: colors.brandPrimary }]}>
            New to iKarga? Create a Driver Account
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
  brandBadge: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    marginBottom: 20,
  },
  errorBox: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '500',
  },
  field: {
    marginBottom: 14,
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
  primaryButton: {
    marginTop: 8,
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
    marginTop: 14,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
