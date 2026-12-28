/** @type {import('next').NextConfig} */
const nextConfig = {
	reactStrictMode: true,
	images: {
		remotePatterns: [new URL("https://avatars.githubusercontent.com/**")],
	},
};

module.exports = nextConfig;
