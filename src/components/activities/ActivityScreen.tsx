import { router } from "expo-router";
import type { ReactNode } from "react";
import { View } from "react-native";
import type { ActivityDetail } from "@/lib/activities";
import Button from "../common/Button";
import EmptyState, { LoadError, Loading } from "../common/States";
import OrgScreen from "../organizations/OrgScreen";
import RequireUser from "../RequireUser";
import { useActivity } from "./useActivity";

export function ActivityNotFound() {
  return (
    <View className="items-start gap-4">
      <View className="w-full">
        <EmptyState
          title="Không tìm thấy hoạt động"
          description="Hoạt động này không tồn tại hoặc chưa được đăng."
        />
      </View>
      <Button
        variant="secondary"
        icon="compass"
        onPress={() => router.navigate("/?tab=activities")}
      >
        Khám phá
      </Button>
    </View>
  );
}

// The frame of every manager sub-screen of an activity (edit, registrations,
// attendance, hours, appeals): signed in, loaded, found.
export default function ActivityScreen({
  children,
}: {
  children: (activity: ActivityDetail, id: string) => ReactNode;
}) {
  return (
    <RequireUser>
      {() => (
        <OrgScreen>{() => <ActivityFrame>{children}</ActivityFrame>}</OrgScreen>
      )}
    </RequireUser>
  );
}

function ActivityFrame({
  children,
}: {
  children: (activity: ActivityDetail, id: string) => ReactNode;
}) {
  const activity = useActivity();
  if (activity.loading) return <Loading />;
  if (activity.found === undefined) {
    return <LoadError>Không tải được hoạt động. Vui lòng thử lại.</LoadError>;
  }
  if (activity.found === null) return <ActivityNotFound />;
  return children(activity.found, activity.id);
}
