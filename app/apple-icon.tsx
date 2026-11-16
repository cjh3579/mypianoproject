import { ImageResponse } from "next/og";
import { LogoMark } from "./lib/logoMark";

// iOS가 모서리를 알아서 둥글게 깎으므로 꽉 찬 사각형으로 만든다
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(<LogoMark size={size.width} rounded={false} />, { ...size });
}
