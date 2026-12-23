import { contentSecurityPolicy } from "./lib/response-policy";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: contentSecurityPolicy(
              process.env.NODE_ENV === "development",
            ),
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/:area(client|staff|scout|admin|received)/:rest*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/home", destination: "/", permanent: true },
      {
        source: "/client-login",
        destination: "/login?area=client",
        permanent: true,
      },
      {
        source: "/client-dashboard",
        destination: "/client/dashboard",
        permanent: true,
      },
      {
        source: "/staff-login",
        destination: "/login?area=staff",
        permanent: true,
      },
      {
        source: "/staff-dashboard",
        destination: "/staff/dashboard",
        permanent: true,
      },
      {
        source: "/referral-portal",
        destination: "/login?area=scout",
        permanent: true,
      },
      {
        source: "/admin-login",
        destination: "/login?area=admin",
        permanent: true,
      },
      { source: "/admin-dashboard", destination: "/admin", permanent: true },
    ];
  },
};

export default nextConfig;
