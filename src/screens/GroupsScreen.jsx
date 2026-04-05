import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../constants/colors';
import { typography, spacing, radius, shadows } from '../constants/theme';
import { getTheme } from '../constants/theme';
import { t } from '../i18n';
import { formatCurrency } from '../utils/formatCurrency';
import useSettingsStore from '../store/useSettingsStore';
import useGroupStore from '../store/useGroupStore';
import GroupCard from '../components/group/GroupCard';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import MemberAvatar from '../components/group/MemberAvatar';

const GROUP_ICONS = ['✈️', '🏠', '🍔', '🎉', '🎵', '⚽', '🛒', '💼', '🎮', '🏖️', '🎬', '🚗'];
const MEMBER_EMOJIS = ['😊', '👩', '👨', '🧑', '👧', '👦', '🧔', '👩‍🦰', '👨‍🦱', '👩‍🦳', '🧑‍🦲', '🤓'];

export default function GroupsScreen({ navigation }) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const { groups, loadGroups, addGroup, deleteGroup } = useGroupStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupIcon, setGroupIcon] = useState('✈️');
  const [members, setMembers] = useState([
    { id: `member-me-${Date.now()}`, name: '', emoji: '😊', isMe: true },
  ]);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmoji, setNewMemberEmoji] = useState('👩');

  useFocusEffect(
    useCallback(() => {
      loadGroups();
    }, [])
  );

  const groupColor = '#4ECDC4';
  const GROUP_COLORS = ['#4ECDC4', '#FF6B6B', '#45B7D1', '#96CEB4', '#DDA0DD', '#F0B27A', '#85C1E9', '#BB8FCE'];

  const resetForm = () => {
    setGroupName('');
    setGroupIcon('✈️');
    setMembers([{ id: `member-me-${Date.now()}`, name: '', emoji: '😊', isMe: true }]);
    setNewMemberName('');
    setNewMemberEmoji('👩');
  };

  const handleAddMember = () => {
    if (!newMemberName.trim()) return;
    setMembers([
      ...members,
      {
        id: `member-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: newMemberName.trim(),
        emoji: newMemberEmoji,
        isMe: false,
      },
    ]);
    setNewMemberName('');
  };

  const handleRemoveMember = (id) => {
    setMembers(members.filter((m) => m.id !== id));
  };

  const handleSave = async () => {
    const meName = members.find((m) => m.isMe);
    if (!groupName.trim() || members.length < 2 || !meName?.name?.trim()) {
      Alert.alert(t('common.error'), t('groups.validationError'));
      return;
    }
    try {
      const colorIndex = groups.length % GROUP_COLORS.length;
      await addGroup({
        name: groupName.trim(),
        icon: groupIcon,
        color: GROUP_COLORS[colorIndex],
        members: members.map((m) => ({ ...m, name: m.name.trim() })),
      });
      setModalVisible(false);
      resetForm();
    } catch {
      Alert.alert(t('common.error'), t('sharedExpense.saveError'));
    }
  };

  const handleDelete = (group) => {
    Alert.alert(
      t('groups.deleteTitle'),
      `"${group.name}" ${t('groups.deleteMessage')}`,
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => deleteGroup(group.id),
        },
      ]
    );
  };

  // Summary calculations
  const activeGroups = groups.filter((g) => {
    const summary = useGroupStore.getState().getGroupSummary(g.id);
    return !summary.isSettled;
  });
  const totalUnpaid = groups.reduce((sum, g) => {
    const summary = useGroupStore.getState().getGroupSummary(g.id);
    return sum + summary.totalUnpaid;
  }, 0);

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      {groups.length > 0 && (
        <LinearGradient
          colors={['#2C5F8A', '#4A9ECF']}
          style={styles.summaryCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.summaryLabel}>
            {activeGroups.length} {t('groups.activeGroups')}
          </Text>
          {totalUnpaid > 0 && (
            <Text style={styles.summaryAmount}>
              {formatCurrency(totalUnpaid)} {t('groups.unpaidAmount')}
            </Text>
          )}
        </LinearGradient>
      )}

      <FlatList
        data={groups}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <GroupCard
            group={item}
            onPress={() => navigation.navigate('GroupDetail', { groupId: item.id })}
            onLongPress={() => handleDelete(item)}
          />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="👥"
            title={t('groups.emptyTitle')}
            description={t('groups.emptyDescription')}
            buttonTitle={t('groups.createGroup')}
            onButtonPress={() => setModalVisible(true)}
          />
        }
      />

      {groups.length > 0 && (
        <TouchableOpacity
          style={[styles.fab, shadows.lg]}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      )}

      <Modal
        visible={modalVisible}
        onClose={() => { setModalVisible(false); resetForm(); }}
        title={t('groups.newGroup')}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <Input
            label={t('groups.groupName')}
            value={groupName}
            onChangeText={setGroupName}
            placeholder={t('groups.groupNamePlaceholder')}
          />

          <Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>
            {t('groups.icon')}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.iconRow}>
            {GROUP_ICONS.map((icon) => (
              <TouchableOpacity
                key={icon}
                style={[
                  styles.iconOption,
                  {
                    backgroundColor: groupIcon === icon ? colors.primary + '20' : theme.colors.surfaceLight,
                    borderColor: groupIcon === icon ? colors.primary : theme.colors.border,
                  },
                ]}
                onPress={() => setGroupIcon(icon)}
              >
                <Text style={{ fontSize: 24 }}>{icon}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>
            {t('groups.members')}
          </Text>

          {/* "Me" member */}
          <View style={styles.memberRow}>
            <MemberAvatar emoji={members[0]?.emoji || '😊'} size="sm" />
            <TextInput
              style={[styles.memberInput, { color: theme.colors.textPrimary, borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceLight }]}
              value={members[0]?.name || ''}
              onChangeText={(text) => {
                const updated = [...members];
                updated[0] = { ...updated[0], name: text };
                setMembers(updated);
              }}
              placeholder={t('groups.me')}
              placeholderTextColor={theme.colors.textMuted}
            />
            <Text style={[styles.meTag, { color: colors.primary }]}>({t('groups.me')})</Text>
          </View>

          {/* Other members */}
          {members.slice(1).map((member) => (
            <View key={member.id} style={styles.memberRow}>
              <MemberAvatar emoji={member.emoji} size="sm" />
              <Text
                style={[styles.memberName, { color: theme.colors.textPrimary }]}
                numberOfLines={1}
              >
                {member.name}
              </Text>
              <TouchableOpacity onPress={() => handleRemoveMember(member.id)}>
                <Text style={{ color: colors.danger, fontSize: 18 }}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}

          {/* Add member form */}
          <View style={styles.addMemberRow}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.emojiRow}>
              {MEMBER_EMOJIS.map((emoji) => (
                <TouchableOpacity
                  key={emoji}
                  style={[
                    styles.emojiOption,
                    {
                      backgroundColor: newMemberEmoji === emoji ? colors.primary + '20' : 'transparent',
                    },
                  ]}
                  onPress={() => setNewMemberEmoji(emoji)}
                >
                  <Text style={{ fontSize: 20 }}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={styles.addMemberInputRow}>
              <TextInput
                style={[styles.memberInput, { flex: 1, color: theme.colors.textPrimary, borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceLight }]}
                value={newMemberName}
                onChangeText={setNewMemberName}
                placeholder={t('groups.memberNamePlaceholder')}
                placeholderTextColor={theme.colors.textMuted}
                onSubmitEditing={handleAddMember}
              />
              <TouchableOpacity
                style={[styles.addBtn, { backgroundColor: colors.primary }]}
                onPress={handleAddMember}
              >
                <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 18 }}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Button
            title={t('common.save')}
            onPress={handleSave}
            style={{ marginTop: spacing.base }}
          />
        </ScrollView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  summaryCard: {
    marginHorizontal: spacing.base,
    marginTop: spacing.base,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  summaryLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  summaryAmount: {
    color: '#FFFFFF',
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginTop: spacing.xs,
  },
  list: {
    padding: spacing.base,
    paddingBottom: 100,
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabText: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '300',
    marginTop: -2,
  },
  fieldLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  iconRow: {
    marginBottom: spacing.base,
  },
  iconOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
    borderWidth: 1.5,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  memberInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    fontSize: typography.sizes.base,
  },
  memberName: {
    flex: 1,
    fontSize: typography.sizes.base,
  },
  meTag: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  addMemberRow: {
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  emojiRow: {
    marginBottom: spacing.sm,
  },
  emojiOption: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  addMemberInputRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
