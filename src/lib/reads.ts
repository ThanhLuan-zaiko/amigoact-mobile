import { createReadCache } from "./readCache";

// The app's one cache of GET answers, used by read and readResult in http.ts.
// It lives apart from http.ts so refreshBus and tests can reach it without
// loading the network client.
export const reads = createReadCache();
