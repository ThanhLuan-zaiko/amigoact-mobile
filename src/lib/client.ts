import Constants from "expo-constants";
import { createApi } from "./api";
import { createAuthClient } from "./authClient";
import { gatewayUrl } from "./gatewayUrl";
import { secureTokenStore } from "./session";

// The gateway address. It is a URL, not a secret: the internal key stays in
// the gateway. EXPO_PUBLIC_* values are inlined into the bundle at build time.
// Left empty in development, it follows the Metro host (see gatewayUrl).
export const API_URL = gatewayUrl(
  process.env.EXPO_PUBLIC_API_URL,
  Constants.expoConfig?.hostUri,
  __DEV__,
);

export const api = createApi(API_URL);
export const auth = createAuthClient(api, secureTokenStore);
