// app/auth/register.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppDispatch';
import { registerUser, clearError } from '@/store/slices/authSlice';
import { StyledInput } from '@/components/ui/StyledInput';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { COLORS } from '@/constants';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RegisterScreen() {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((s) => s.auth);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({ name: '', email: '', password: '', confirm: '' });

  useEffect(() => {
    if (error) {
      Alert.alert('Registration Failed', error, [
        { text: 'OK', onPress: () => dispatch(clearError()) },
      ]);
    }
  }, [error]);

  const validate = (): boolean => {
    const newErrors = { name: '', email: '', password: '', confirm: '' };
    let valid = true;

    if (!name.trim() || name.trim().length < 2) {
      newErrors.name = 'Full name must be at least 2 characters';
      valid = false;
    }
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
      valid = false;
    }
    if (!password || password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
      valid = false;
    }
    if (password !== confirmPassword) {
      newErrors.confirm = 'Passwords do not match';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    const result = await dispatch(
      registerUser({ name: name.trim(), email: email.trim(), password })
    );
    if (registerUser.fulfilled.match(result)) {
      router.replace('/(tabs)/home');
    }
  };

  return (
    <LinearGradient colors={['#0F0F1A', '#1A1A2E']} style={styles.gradient}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.kav}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Back Button */}
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={22} color={COLORS.text} />
            </TouchableOpacity>

            <View style={styles.header}>
              <Text style={styles.title}>Create Account 🚀</Text>
              <Text style={styles.subtitle}>
                Join thousands of learners and start your journey today
              </Text>
            </View>

            <View style={styles.form}>
              <StyledInput
                label="Full Name"
                iconName="person-outline"
                value={name}
                onChangeText={setName}
                placeholder="John Doe"
                autoCapitalize="words"
                error={errors.name}
              />
              <StyledInput
                label="Email Address"
                iconName="mail-outline"
                value={email}
                onChangeText={setEmail}
                placeholder="john@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                error={errors.email}
              />
              <StyledInput
                label="Password"
                iconName="lock-closed-outline"
                value={password}
                onChangeText={setPassword}
                placeholder="Min. 6 characters"
                isPassword
                error={errors.password}
              />
              <StyledInput
                label="Confirm Password"
                iconName="shield-checkmark-outline"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Re-enter your password"
                isPassword
                error={errors.confirm}
              />

              <PrimaryButton
                title="Create Account"
                onPress={handleRegister}
                isLoading={isLoading}
                style={styles.registerBtn}
              />
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.footerLink}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safeArea: { flex: 1 },
  kav: { flex: 1 },
  scroll: {
    flexGrow: 1,
    padding: 24,
    gap: 28,
  },
  backBtn: {
    width: 40,
    height: 40,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: { gap: 8 },
  title: { color: COLORS.text, fontSize: 26, fontWeight: '800' },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  form: { gap: 14 },
  registerBtn: { marginTop: 8 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: { color: COLORS.textSecondary, fontSize: 14 },
  footerLink: { color: COLORS.primary, fontSize: 14, fontWeight: '700' },
});
