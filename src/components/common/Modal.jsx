import React from 'react';
import {
  Modal as RNModal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { colors } from '../../constants/colors';
import { typography, spacing, radius } from '../../constants/theme';
import useSettingsStore from '../../store/useSettingsStore';
import { getTheme } from '../../constants/theme';

export default function Modal({
  visible,
  onClose,
  title,
  children,
}) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        <View
          style={[
            styles.content,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <View style={styles.header}>
            <Text
              style={[styles.title, { color: theme.colors.textPrimary }]}
            >
              {title}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={[styles.close, { color: theme.colors.textMuted }]}>
                ✕
              </Text>
            </TouchableOpacity>
          </View>
          {children}
        </View>
      </KeyboardAvoidingView>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  content: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  close: {
    fontSize: typography.sizes.xl,
    padding: spacing.xs,
  },
});
