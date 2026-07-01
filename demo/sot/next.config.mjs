/** @type {import('next').NextConfig} */
const nextConfig = {
  // core/ shells out to `claude` and `git` and touches disk — keep it server-only.
  serverExternalPackages: ["simple-git"],
};
export default nextConfig;
