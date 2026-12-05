import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 연습 노트(예전 곡 아카이브·연습 일지·통계 포함)는 악보 읽기 트레이너로 바뀌었다
  async redirects() {
    return ["/notes", "/notes/:path*", "/archive", "/practice", "/stats"].map((source) => ({
      source,
      destination: "/reading",
      permanent: true,
    }));
  },
};

export default nextConfig;
