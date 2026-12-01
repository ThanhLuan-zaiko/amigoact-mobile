import { Redirect, useLocalSearchParams } from "expo-router";
import { useLoad } from "@/hooks/useLoad";
import { getActivity } from "@/lib/activityApi";
import { activityHref } from "@/lib/activityRoutes";
import { param } from "@/lib/appPath";
import { LoadError, Loading } from "../common/States";
import Page from "../shell/Page";
import { ActivityNotFound } from "./ActivityScreen";

// Old links, emails and notifications use /activities/<id>. The app keeps one
// real address inside the organization, so this screen learns the slug and
// replaces itself with that address.
export default function LegacyActivityRedirect() {
  const params = useLocalSearchParams<{
    id?: string;
    rest?: string | string[];
  }>();
  const id = param(params.id);
  const activity = useLoad(async () => {
    try {
      return { found: await getActivity(id) };
    } catch {
      return { found: undefined };
    }
  }, [id]);

  if (activity.data?.found) {
    const tail = Array.isArray(params.rest)
      ? params.rest.join("/")
      : (params.rest ?? "");
    const rest = tail ? `/${tail}` : "";
    return (
      <Redirect
        href={
          activityHref(activity.data.found.organization_slug, id, rest) as never
        }
      />
    );
  }
  return (
    <Page>
      {activity.loading ? (
        <Loading />
      ) : activity.data?.found === undefined ? (
        <LoadError>Không tải được hoạt động. Vui lòng thử lại.</LoadError>
      ) : (
        <ActivityNotFound />
      )}
    </Page>
  );
}
