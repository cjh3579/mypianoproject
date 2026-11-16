import { ImageResponse } from "next/og";
import { LogoMark } from "./lib/logoMark";

// 구글 검색 결과 아이콘은 48px의 배수 크기를 권장한다
export const size = { width: 192, height: 192 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<LogoMark size={size.width} rounded />, { ...size });
}
