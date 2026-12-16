import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, Alert } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { Spacing, Typography } from '../../theme';

/**
 * Date picker with "Today" button and calendar modal
 */
export default function DatePicker({
  label,
  value,
  onChange,
  placeholder = 'Select date',
  error,
  style,
  mode = 'date',
  minDate,
  maxDate,
  ...rest
}) {
  const { colors } = useTheme();
  const [showPicker, setShowPicker] = useState(false);
  const [pickerDate, setPickerDate] = useState(value ? new Date(value) : new Date());
  const [focused, setFocused] = useState(false);

  const formatDateForInput = (date) => {
    if (!date) return '';
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleSetToday = () => {
    const today = new Date();
    const formatted = formatDateForInput(today);
    onChange(formatted);
    setPickerDate(today);
  };

  const handleConfirm = () => {
    const formatted = formatDateForInput(pickerDate);
    onChange(formatted);
    setShowPicker(false);
  };

  const handleCancel = () => {
    setShowPicker(false);
  };

  const handleOpenPicker = () => {
    setFocused(true);
    setPickerDate(value ? new Date(value) : new Date());
    setShowPicker(true);
  };

  const handleBlur = () => setFocused(false);

  const borderColor = error
    ? colors.error
    : focused
    ? colors.primary
    : colors.inputBorder;

  const displayValue = value || placeholder;

  return (
    <View style={[styles.container, style]}>
      {label && (
        <View style={styles.labelRow}>
          <Text style={[Typography.styles.captionMedium, { color: colors.textSecondary, marginBottom: 6 }]}>
            {label}
          </Text>
          <TouchableOpacity onPress={handleSetToday} style={styles.todayBtn}>
            <Text style={[Typography.styles.tiny, { color: colors.primary, fontWeight: '600' }]}>
              Today
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity
        onPress={handleOpenPicker}
        style={[
          styles.inputRow,
          {
            backgroundColor: colors.inputBackground,
            borderColor,
            borderRadius: Spacing.radius.md,
            minHeight: Spacing.inputHeight,
          },
        ]}
        onFocus={handleBlur}
      >
        <View style={styles.leftIcon}>
          <Feather name="calendar" size={20} color={colors.textTertiary} />
        </View>
        <Text style={[styles.inputText, { color: value ? colors.inputText : colors.inputPlaceholder }]}>
          {displayValue}
        </Text>
        <Feather name="chevron-down" size={20} color={colors.textTertiary} />
      </TouchableOpacity>

      {error && (
        <Text style={[Typography.styles.tiny, { color: colors.error, marginTop: 4 }]}>
          {error}
        </Text>
      )}

      {/* Date Picker Modal */}
      {Platform.OS === 'ios' && showPicker && (
        <View style={styles.overlay} onTouchStart={handleCancel}>
          <View style={styles.pickerContainer}>
            <View style={styles.pickerHeader}>
              <TouchableOpacity onPress={handleCancel}>
                <Text style={[Typography.styles.captionMedium, { color: colors.primary }]}>Cancel</Text>
              </TouchableOpacity>
              <Text style={[Typography.styles.captionMedium, { color: colors.text, fontWeight: '600' }]}>Select Date</Text>
              <TouchableOpacity onPress={handleConfirm}>
                <Text style={[Typography.styles.captionMedium, { color: colors.primary, fontWeight: '600' }]}>Done</Text>
              </TouchableOpacity>
            </View>
            <DateTimePicker
              testID="dateTimePicker"
              value={pickerDate}
              mode={mode}
              is24Hour={true}
              display="default"
              minDate={minDate ? new Date(minDate) : undefined}
              maxDate={maxDate ? new Date(maxDate) : undefined}
              onChange={({ nativeEvent }) => setPickerDate(nativeEvent.timestamp ? new Date(nativeEvent.timestamp) : pickerDate)}
            />
          </View>
        </View>
      )}

      {Platform.OS === 'android' && showPicker && (
        <DateTimePicker
          testID="dateTimePicker"
          value={pickerDate}
          mode={mode}
          is24Hour={true}
          display="spinner"
          minDate={minDate ? new Date(minDate).getTime() : undefined}
          maxDate={maxDate ? new Date(maxDate).getTime() : undefined}
          onChange={({ nativeEvent }) => {
            if (nativeEvent.timestamp) {
              setPickerDate(new Date(nativeEvent.timestamp));
            }
            setShowPicker(false);
            handleConfirm();
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.lg,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  todayBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 48,
    justifyContent: 'space-between',
  },
  leftIcon: {
    marginRight: 8,
  },
  inputText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '400',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    maxHeight: '70%',
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
});