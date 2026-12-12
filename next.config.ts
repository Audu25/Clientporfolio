import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The chat route reads this file at run time, so it must be deployed with it.
  outputFileTracingIncludes: {
    "/api/chat": ["./data/profile.md"],
  },
};

export default nextConfig;
