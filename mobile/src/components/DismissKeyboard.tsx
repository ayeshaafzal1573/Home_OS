import { TouchableWithoutFeedback, Keyboard } from 'react-native';
import type { ReactNode } from 'react';

export function DismissKeyboard({ children }: { children: ReactNode }) {
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      {children}
    </TouchableWithoutFeedback>
  );
}