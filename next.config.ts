import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 곡 아카이브·연습 일지·연습 통계는 '연습 노트' 하나로 합쳤다
  async redirects() {
    return [
      { source: "/archive", destination: "/notes", permanent: true },
      { source: "/practice", destination: "/notes", permanent: true },
      { source: "/stats", destination: "/notes?tab=stats", permanent: true },
    ];
  },
};

export default nextConfig;
