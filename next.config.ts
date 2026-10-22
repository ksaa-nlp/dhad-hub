import type { NextConfig } from "next";
const config: NextConfig = {
  async redirects() {
    return ["hub", "events", "skills", "articles"].map((section, i) => ({
      source: `/:lang(ar|en)/${section}/:path*`,
      destination: `/:lang/${["khalil", "jahiz", "duali", "muqaffa"][i]}/:path*`,
      permanent: true,
    }));
  },
  output: "standalone",
  serverExternalPackages: ["postgres", "bcryptjs"],
  poweredByHeader: false,
};
export default config;
