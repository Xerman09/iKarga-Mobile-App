import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Fuel, Moon, Sun } from 'lucide-react-native';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';

function BootstrapHome() {
  const { colors, isDark, toggleTheme } = useTheme();

  return (
    <SafeAreaView
      edges={['top', 'right', 'bottom', 'left']}
      style={[styles.safeArea, { backgroundColor: colors.bgCanvas }]}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={styles.container}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
          ]}
        >
          <View style={[styles.iconBadge, { backgroundColor: colors.brandTint }]}>
            <Fuel size={28} color={colors.brandPrimary} />
          </View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>iKarga</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Powered by USIntellix — Real-Time Fuel Price Intelligence
          </Text>

          <Pressable
            onPress={toggleTheme}
            accessibilityRole="button"
            accessibilityLabel="Toggle color theme"
            style={[styles.button, { backgroundColor: colors.brandPrimary }]}
          >
            {isDark ? <Sun size={18} color="#FFFFFF" /> : <Moon size={18} color="#FFFFFF" />}
            <Text style={styles.buttonText}>
              {isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <BootstrapHome />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
  },
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  button: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
