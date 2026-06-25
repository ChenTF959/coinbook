import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const COLORS = [
  '#1677FF',
  '#52C41A',
  '#FA8C16',
  '#F5222D',
  '#722ED1',
  '#13C2C2',
  '#EB2F96',
  '#FAAD14',
  '#2F54EB',
  '#A0D911',
];

interface CategoryIconProps {
  name: string;
  size?: number;
  color?: string;
}

const CategoryIcon: React.FC<CategoryIconProps> = ({
  name,
  size = 36,
  color,
}) => {
  const initial = name ? name.charAt(0).toUpperCase() : '?';
  const bgColor =
    color ||
    COLORS[
      Math.abs(
        name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0),
      ) % COLORS.length
    ];

  return (
    <View
      style={[
        styles.container,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bgColor },
      ]}>
      <Text style={[styles.text, { fontSize: size * 0.45 }]}>{initial}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});

export default CategoryIcon;