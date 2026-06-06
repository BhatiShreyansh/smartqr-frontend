import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logoutThunk } from '../../store/slices/authSlice';
import { setThemeMode } from '../../store/slices/themeSlice';
import Button from '../../components/common/Button';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { SettingsStackParamList } from '../../navigation/types';
import { UserPen, Moon, Sun, Monitor } from 'lucide-react-native';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../theme';
import { ThemeColors } from '../../theme/colors';
import { useAppTheme } from '../../hooks/useAppTheme';
import ConfirmModal from '../../components/common/ConfirmModal';

type SettingsNavProp = StackNavigationProp<SettingsStackParamList, 'Settings'>;

const SettingsScreen = () => {
  const navigation = useNavigation<SettingsNavProp>();
  const dispatch = useAppDispatch();
  const { user, shop } = useAppSelector(state => state.auth);
  const themeMode = useAppSelector(state => state.theme.mode);
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const [isLogoutModalVisible, setLogoutModalVisible] = useState(false);

  const handleLogout = () => {
    setLogoutModalVisible(true);
  };

  const confirmLogout = () => {
    dispatch(logoutThunk());
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Image 
            source={require('../../../assets/icon.png')} 
            style={{ width: 50, height: 50, borderRadius: 10 }}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.shopName}>{shop?.name || 'My Shop'}</Text>
        <Text style={styles.userName}>{user?.name || 'Owner'}</Text>
        <Text style={styles.phone}>{user?.phone || '+91 XXXXX XXXXX'}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Appearance</Text>
        <View style={styles.themeSelector}>
          <TouchableOpacity 
            style={[styles.themeOption, themeMode === 'light' && styles.themeOptionActive]}
            onPress={() => dispatch(setThemeMode('light'))}
          >
            <Sun size={20} color={themeMode === 'light' ? COLORS.primary : COLORS.textSecondary} />
            <Text style={[styles.themeText, themeMode === 'light' && styles.themeTextActive]}>Light</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.themeOption, themeMode === 'dark' && styles.themeOptionActive]}
            onPress={() => dispatch(setThemeMode('dark'))}
          >
            <Moon size={20} color={themeMode === 'dark' ? COLORS.primary : COLORS.textSecondary} />
            <Text style={[styles.themeText, themeMode === 'dark' && styles.themeTextActive]}>Dark</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.themeOption, themeMode === 'system' && styles.themeOptionActive]}
            onPress={() => dispatch(setThemeMode('system'))}
          >
            <Monitor size={20} color={themeMode === 'system' ? COLORS.primary : COLORS.textSecondary} />
            <Text style={[styles.themeText, themeMode === 'system' && styles.themeTextActive]}>System</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.actionContainer}>
        <Button 
          title="Edit Profile" 
          onPress={() => navigation.navigate('EditProfile')} 
          variant="secondary" 
          style={styles.editBtn}
          leftIcon={<UserPen size={20} color={COLORS.primary} />}
        />
        <Button 
          title="Logout" 
          onPress={handleLogout} 
          variant="secondary" 
          style={styles.logoutBtn}
          textStyle={{ color: COLORS.danger }}
        />
      </View>
      </ScrollView>

      <ConfirmModal
        visible={isLogoutModalVisible}
        title="Logout"
        message="Are you sure you want to log out of your account?"
        confirmText="Logout"
        type="danger"
        onConfirm={confirmLogout}
        onCancel={() => setLogoutModalVisible(false)}
      />
    </SafeAreaView>
  );
};

const createStyles = (COLORS: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  title: {
    ...TYPOGRAPHY.h2,
    color: COLORS.text,
  },
  profileCard: {
    backgroundColor: COLORS.surface,
    margin: SPACING.lg,
    padding: SPACING.xl,
    borderRadius: BORDER_RADIUS.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primaryLight + '33',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  shopName: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  userName: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  phone: {
    ...TYPOGRAPHY.label,
    color: COLORS.textMuted,
  },
  section: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  themeSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  themeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    gap: SPACING.xs,
    borderRadius: BORDER_RADIUS.md,
  },
  themeOptionActive: {
    backgroundColor: COLORS.primaryLight + '22',
  },
  themeText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
  },
  themeTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  actionContainer: {
    padding: SPACING.lg,
    marginTop: 'auto',
    gap: SPACING.md,
  },
  editBtn: {
    marginBottom: SPACING.sm,
  },
  logoutBtn: {
    borderColor: COLORS.danger,
  },
});

export default SettingsScreen;
