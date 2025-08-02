import { Picker } from '@react-native-picker/picker';
import React from 'react';
import { StyleSheet, View } from 'react-native';

interface CustomPickerProps {
  items: { label: string; value: string }[];
  selectedValue: string;
  onValueChange: (itemValue: string) => void;
  placeholder?: string;
}

const CustomPicker: React.FC<CustomPickerProps> = ({ items, selectedValue, onValueChange }) => {
  return (
    <View style={styles.container}>
      <Picker
        selectedValue={selectedValue}
        onValueChange={onValueChange}
        style={styles.picker}
      >
        {items.map((item, index) => (
          <Picker.Item key={index} label={item.label} value={item.value} />
        ))}
      </Picker>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    marginBottom: 16,
  },
  picker: {
    color: 'white',
  },
});

export default CustomPicker;
