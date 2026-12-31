export const stubBackendURL = "http://localhost:4001";

export const stubBackendServer = {
  command: "node e2e/support/stubBackend.ts",
  url: `${stubBackendURL}/requests`,
};

export const appServer = {
  url: "http://localhost:4000",
  env: { BACKEND_URL: stubBackendURL },
  timeout: 180_000,
};
