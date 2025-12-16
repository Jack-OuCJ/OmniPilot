/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config, { isServer }) => {
    // Exclude test files and unnecessary files from thread-stream package
    config.module.rules.push({
      test: /node_modules\/thread-stream\/(test|bench)/,
      use: 'null-loader',
    })
    
    // Ignore specific problematic files
    config.resolve.alias = {
      ...config.resolve.alias,
      '@react-native-async-storage/async-storage': false,
    }
    
    config.ignoreWarnings = [
      { module: /node_modules\/thread-stream/ },
    ]
    
    return config
  },
}

module.exports = nextConfig

