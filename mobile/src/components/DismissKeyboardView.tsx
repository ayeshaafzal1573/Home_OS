import { KeyboardAvoidingView, Platform, type ViewProps } from 'react-native';
import { DismissKeyboard } from './DismissKeyboard';

interface DismissKeyboardViewProps extends ViewProps {
  behavior?: 'height' | 'position' | 'padding' | undefined;
}

export function DismissKeyboardView({ children, style, behavior, ...props }: DismissKeyboardViewProps) {
  return (
    <DismissKeyboard>
      <KeyboardAvoidingView
        style={[{ flex: 1 }, style]}
        behavior={behavior ?? (Platform.OS === 'ios' ? 'padding' : 'height')}
        {...props}
      >
        {children}
      </KeyboardAvoidingView>
    </DismissKeyboard>
  );
}