const isDev = import.meta.env.DEV;

export const SSO_CONFIG = {
  GRAPH_URL: isDev
    ? (import.meta.env.VITE_SSO_GRAPH_URL || "https://graph.hottol.com/sign")
    : "https://graph.hottol.com/sign",
  CALLBACK_URL: isDev
    ? (import.meta.env.VITE_SSO_URL || "https://devhub.hottol.com/sso")
    : "https://devhub.hottol.com/sso",
};