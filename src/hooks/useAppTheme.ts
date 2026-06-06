import { useColorScheme } from 'react-native';
import { useAppSelector } from '../store/hooks';
import { lightColors, darkColors, ThemeColors } from '../theme/colors';

export const useAppTheme = (): { colors: ThemeColors; isDark: boolean } => {
  const systemColorScheme = useColorScheme();
  const selectedMode = useAppSelector((state) => state.theme.mode);

  const isDark = 
    selectedMode === 'dark' || 
    (selectedMode === 'system' && systemColorScheme === 'dark');

  return {
    colors: isDark ? darkColors : lightColors,
    isDark,
  };
};
