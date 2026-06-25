import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { formatAmount } from '../utils/format';

interface AmountTextProps {
  amount: number;
  type?: 1 | 2;
  size?: 'small' | 'medium' | 'large';
  bold?: boolean;
}

const fontSizeMap = {
  small: 14,
  medium: 18,
  large: 28,
};

const AmountText: React.FC<AmountTextProps> = ({
  amount,
  type,
  size = 'medium',
  bold = false,
}) => {
  const getColor = (): string => {
    if (type === 1) return '#F5222D';
    if (type === 2) return '#52C41A';
    if (amount < 0) return '#F5222D';
    return '#52C41A';
  };

  const displayAmount = type === 1 ? -Math.abs(amount) : Math.abs(amount);
  const prefix = type === 1 ? '-' : '';
  const formatted = formatAmount(displayAmount);

  return (
    <Text
      style={[
        styles.text,
        { color: getColor(), fontSize: fontSizeMap[size] },
        bold && styles.bold,
      ]}>
      {prefix}{formatted}
    </Text>
  );
};

const styles = StyleSheet.create({
  text: {
    fontVariant: ['tabular-nums'],
  },
  bold: {
    fontWeight: '700',
  },
});

export default AmountText;