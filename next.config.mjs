/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  // 繁體中文是預設語言，網址不加前綴（/、/stories、/share）；簡中與英文用 /zh-cn、/en
  async rewrites() {
    return [
      { source: "/", destination: "/zh-tw" },
      { source: "/stories", destination: "/zh-tw/stories" },
      { source: "/share", destination: "/zh-tw/share" },
    ];
  },
};
export default nextConfig;
