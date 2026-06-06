import React from 'react';
import { View, Text, StyleSheet, ViewStyle, Image } from 'react-native';
import { colors } from '../../theme/colors';
import { borderRadius } from '../../theme/spacing';
import { fontSizes, fontWeights } from '../../theme/typography';
import { getInitials } from '../../utils/formatters';

interface AvatarProps {
  name: string;
  uri?: string;
  size?: number;
  style?: ViewStyle;
  colorSeed?: number;
}

const avatarColors = [
  colors.primary,
  colors.secondary,
  colors.accent,
  colors.warning,
  colors.upiBlue,
];

const Avatar: React.FC<AvatarProps> = ({
  name,
  uri,
  size = 40,
  style,
  colorSeed,
}) => {
  const seed = colorSeed ?? name.charCodeAt(0);
  const bgColor = avatarColors[seed % avatarColors.length];
  const initials = getInitials(name);
  const fontSize = size * 0.36;

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[
          styles.avatar,
          { width: size, height: size, borderRadius: size / 2 },
          style,
        ]}
      />
    );
  }

  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bgColor + '33',
          borderWidth: 1.5,
          borderColor: bgColor + '66',
        },
        style,
      ]}
    >
      <Text style={[styles.initials, { fontSize, color: bgColor }]}>
        {initials}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  initials: {
    fontWeight: fontWeights.bold,
    letterSpacing: 0.5,
  },
});

export default Avatar;
