import Svg, { Path, Rect } from "react-native-svg";
export function Mark({ size = 36 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 108 108">
      <Rect width={108} height={108} rx={34} fill="#FFE09B" />
      <Path
        d="M54,25 C66,25 70,34 80,34 L80,46 C80,65 69,78 54,84 C39,78 28,65 28,46 L28,34 C38,34 42,25 54,25 Z M57,33 L39,57 L51,57 L48,74 L69,47 L56,47 Z M39,39 Q46,39 46,46 Q39,46 39,39 Z M69,63 Q62,63 62,70 Q69,70 69,63 Z"
        fill="#612745"
        fillRule="evenodd"
      />
    </Svg>
  );
}
