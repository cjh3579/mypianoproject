// 사이트 아이콘(파비콘·애플 아이콘)용 로고 마크. 헤더의 초록 사각형 + ♪ 모양과 맞춘다.
// 아이콘 생성기(Satori)가 ♪ 글리프를 가진 폰트를 보장하지 않아 음표를 SVG로 직접 그린다.

export const brand = { forest: "#14352a", white: "#ffffff" };

export function LogoMark({ size, rounded }: { size: number; rounded: boolean }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: brand.forest,
        borderRadius: rounded ? size * 0.22 : 0,
      }}
    >
      <svg width={size * 0.72} height={size * 0.72} viewBox="0 0 24 24">
        <ellipse cx="9.6" cy="17.6" rx="4.4" ry="3.3" transform="rotate(-22 9.6 17.6)" fill={brand.white} />
        <rect x="12.4" y="3" width="2.2" height="14.6" fill={brand.white} />
        <path
          d="M12.4 3 H14.6 C15.2 5.6 16.9 6.9 18.6 8.1 C20.6 9.5 20.9 12 19.7 14 C19.9 11.9 18.4 10.4 14.6 9.8 V6.6 H12.4 Z"
          fill={brand.white}
        />
      </svg>
    </div>
  );
}
