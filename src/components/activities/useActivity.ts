import { useLocalSearchParams } from "expo-router";
import { useLoad } from "@/hooks/useLoad";
import type { ActivityDetail } from "@/lib/activities";
import { getActivity } from "@/lib/activityApi";
import { param } from "@/lib/appPath";

// The activity of an /org/[slug]/activities/[id]/... screen. `found` is null
// when the activity is missing or belongs to another organization, and
// undefined when it could not be loaded.
export function useActivity() {
  const params = useLocalSearchParams<{ id?: string; slug?: string }>();
  const id = param(params.id);
  const slug = param(params.slug);
  const loaded = useLoad(async (): Promise<{
    found: ActivityDetail | null | undefined;
  }> => {
    try {
      const activity = await getActivity(id);
      return {
        found:
          activity && activity.organization_slug === slug ? activity : null,
      };
    } catch {
      return { found: undefined };
    }
  }, [id, slug]);
  return { id, ...loaded, found: loaded.data?.found };
}
