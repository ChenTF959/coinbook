import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface MonthPickerProps {
  currentMonth: string;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

const MonthPicker: React.FC<MonthPickerProps> = ({
  currentMonth,
  onPrevMonth,
  onNextMonth,
}) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onPrevMonth} style={styles.arrowBtn}>
        <Text style={styles.arrowText}>{'<'}</Text>
      </TouchableOpacity>
      <Text style={styles.monthText}>{currentMonth}</Text>
      <TouchableOpacity onPress={onNextMonth} style={styles.arrowBtn}>
        <Text style={styles.arrowText}>{'>'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  arrowBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: '#F5F5F5',
  },
  arrowText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  monthText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginHorizontal: 24,
  },
});

export default MonthPicker;