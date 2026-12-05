export const siteUrl = "https://www.pianote.kr";

/** short: 휴대폰 화면에서 쓰는 짧은 이름 */
export const siteLinks: { href: string; label: string; short?: string }[] = [
  { href: "/", label: "홈" },
  { href: "/reading", label: "악보 읽기" },
  { href: "/metronome", label: "메트로놈" },
  { href: "/piano", label: "온라인 피아노", short: "피아노" },
  { href: "/chords", label: "코드 찾기", short: "코드" },
  { href: "/guide", label: "가이드" },
];

export const operator = {
  name: "피아노천사",
  email: "jkkhg555@naver.com",
};

/** 헤더에는 노출하지 않고 푸터에만 두는 안내 페이지 */
export const infoLinks = [
  { href: "/about", label: "소개" },
  { href: "/contact", label: "문의" },
  { href: "/privacy", label: "개인정보처리방침" },
];
