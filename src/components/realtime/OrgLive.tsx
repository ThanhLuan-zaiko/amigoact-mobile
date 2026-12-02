import { useLocalSearchParams } from "expo-router";
import { param } from "@/lib/appPath";
import {
  ACTIVITY_EVENTS,
  MANAGER_EVENTS,
  ORG_HOME_EVENTS,
  POST_EVENTS,
} from "@/lib/liveEvents";
import type { OrganizationDetail } from "@/lib/organizations";
import {
  activityTopic,
  managersTopic,
  orgTopic,
  postTopic,
} from "@/lib/realtime";
import { invalidate } from "@/lib/refreshBus";
import { useLiveRefresh } from "./hooks";

// The live listeners the web puts in the org/[slug] layout and in the
// activities/[id] and posts/[postId] layouts. A signal reloads every open screen
// through invalidate(), as a web router.refresh() reloads the page.
export default function OrgLive({
  organization,
}: {
  organization: OrganizationDetail;
}) {
  const params = useLocalSearchParams<{ id?: string; postId?: string }>();
  const activityId = param(params.id);
  const postId = param(params.postId);
  const { viewer } = organization;
  useLiveRefresh(
    viewer.role ? orgTopic(organization.id) : null,
    ORG_HOME_EVENTS,
    invalidate,
    organization.id,
  );
  useLiveRefresh(
    viewer.can_manage ? managersTopic(organization.id) : null,
    MANAGER_EVENTS,
    invalidate,
    organization.id,
  );
  useLiveRefresh(
    activityId ? activityTopic(activityId) : null,
    ACTIVITY_EVENTS,
    invalidate,
  );
  useLiveRefresh(postId ? postTopic(postId) : null, POST_EVENTS, invalidate);
  return null;
}
