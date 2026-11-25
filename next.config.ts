import type { NextConfig } from "next";
const config: NextConfig = {
  async redirects() {
    return ["hub", "events", "skills", "articles", "jahiz"].map(
      (section, i) => ({
        source: `/:lang(ar|en)/${section}/:path*`,
        destination: `/:lang/${["khalil", "okaz", "duali", "muqaffa", "okaz"][i]}/:path*`,
        permanent: true,
      }),
    );
  },
  output: "standalone",
  serverExternalPackages: ["postgres", "bcryptjs"],
  poweredByHeader: false,
};
export default config;
