import { useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Input } from './Input';

interface DatePickerInputProps {
  label: string;
  value: string;
  onChange: (dateString: string) => void;
  placeholder?: string;
}

export function DatePickerInput({ label, value, onChange, placeholder = 'Select date' }: DatePickerInputProps) {
  const [show, setShow] = useState(false);

  const handlePress = () => setShow(true);

  const handleChange = (_: any, selectedDate?: Date) => {
    setShow(false);
    if (selectedDate) {
      onChange(selectedDate.toISOString());
    }
  };

  return (
    <View>
      <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
        <View pointerEvents="none">
          <Input
            label={label}
            placeholder={placeholder}
            value={value ? new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}
            editable={false}
            onChangeText={() => {}}
          />
        </View>
      </TouchableOpacity>
      {show && (
        <DateTimePicker
          value={value ? new Date(value) : new Date()}
          mode="date"
          display="default"
          onChange={handleChange}
        />
      )}
    </View>
  );
}
