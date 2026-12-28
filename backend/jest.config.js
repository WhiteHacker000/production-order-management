export default {
  testEnvironment: "node",
  roots: ["<rootDir>/tests"],
  testMatch: ["**/*.test.js"],
  setupFiles: ["<rootDir>/tests/setup-env.js"],
  collectCoverageFrom: [
    "src/**/*.js",
    "!src/generated/**",
    "!src/config/**",
    "!src/**/*.config.js",
  ],
  coverageDirectory: "coverage",
  coverageProvider: "v8",
  transform: {},
};
