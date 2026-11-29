import { Redirect } from "expo-router";
import type { ReactNode } from "react";
import { useLoad } from "@/hooks/useLoad";
import { getPlatformAccess, type PlatformAccess } from "@/lib/platformAdminApi";

// The native counterpart of the web platform AdminGate. The backend checks
// every request again; this only keeps the administration screens out of sight.
export default function RequirePlatformAdmin({
  children,
}: {
  children: (access: PlatformAccess) => ReactNode;
}) {
  const access = useLoad(() => getPlatformAccess(), []);
  if (access.loading) return null;
  const value = access.data;
  if (!value || value.permissions.length === 0) {
    return <Redirect href="/" />;
  }
  return children(value);
}
