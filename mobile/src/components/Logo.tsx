import Svg, { Path, Circle } from 'react-native-svg';
import { ViewStyle } from 'react-native';

interface LogoProps {
  size?: number;
  style?: ViewStyle;
}

export function Logo({ size = 140, style }: LogoProps) {
  const scale = size / 140;
  return (
    <Svg width={size} height={size} viewBox="0 0 140 140" style={style}>
      <Path
        d="M112 0H28C12.536 0 0 12.536 0 28V112C0 127.464 12.536 140 28 140H112C127.464 140 140 127.464 140 112V28C140 12.536 127.464 0 112 0Z"
        fill="#6C63FF"
      />
      <Path
        d="M22 72L70 28L118 72V118H22V72Z"
        fill="#EEEDFC"
      />
      <Circle cx="70" cy="24" r="9" fill="#5A52E0" />
    </Svg>
  );
}
