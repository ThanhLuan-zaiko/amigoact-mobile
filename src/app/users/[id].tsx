import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { useAuth } from "@/components/AuthProvider";
import EmptyState, { LoadError, Loading } from "@/components/common/States";
import {
  HiddenProfileNotice,
  ProfileEmail,
  ProfileIdentity,
  ProfileInterests,
  ProfileOrganizations,
  ProfileStatsRow,
} from "@/components/profiles/ProfileParts";
import ReportButton from "@/components/ReportButton";
import Page from "@/components/shell/Page";
import { mutedText, panel, sectionTitle } from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { param } from "@/lib/appPath";
import { getPublicProfile } from "@/lib/profileApi";
import { toPublicProfile } from "@/lib/profiles";

// The web /users/[id] profile page on a phone: sections stack in the same
// order, since a phone has one column.
function ProfileContent({ id }: { id: string }) {
  const data = useLoad(() => getPublicProfile(id), [id]);
  const { user } = useAuth();

  if (data.loading) {
    return <Loading />;
  }
  if (data.data === undefined) {
    return <LoadError />;
  }
  if (data.data === null) {
    return (
      <EmptyState
        title="Không tìm thấy người dùng"
        description="Tài khoản này không tồn tại hoặc đã ngừng hoạt động."
      />
    );
  }
  const profile = toPublicProfile(data.data);
  return (
    <>
      <View className={`${panel} gap-4 p-4`}>
        <ProfileIdentity profile={profile} size="lg" />
        {profile.detailsVisible ? <ProfileStatsRow profile={profile} /> : null}
        {profile.detailsVisible ? <ProfileEmail profile={profile} /> : null}
        {/* Signed-in people may report a public profile that is not their own. */}
        {user && user.id !== id && profile.detailsVisible ? (
          <View className="border-t border-slate-200 pt-2 dark:border-slate-800">
            <ReportButton targetType="user" targetId={id} />
          </View>
        ) : null}
      </View>
      {profile.detailsVisible ? (
        <>
          {profile.bio ? (
            <View className={`${panel} gap-2 p-4`}>
              <Text accessibilityRole="header" className={sectionTitle}>
                Giới thiệu
              </Text>
              <Text className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                {profile.bio}
              </Text>
            </View>
          ) : null}
          {profile.interests.length > 0 ? (
            <View className={`${panel} gap-2 p-4`}>
              <Text accessibilityRole="header" className={sectionTitle}>
                Sở thích &amp; kỹ năng
              </Text>
              <ProfileInterests profile={profile} />
            </View>
          ) : null}
          <View className={`${panel} gap-2 p-4`}>
            <Text accessibilityRole="header" className={sectionTitle}>
              Tổ chức đang tham gia
            </Text>
            <ProfileOrganizations profile={profile} />
          </View>
        </>
      ) : (
        <HiddenProfileNotice />
      )}
    </>
  );
}

// Open to visitors like the web page: profiles are public, only the contact
// email stays member-only and the backend already hides it for visitors.
export default function UserProfileScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = param(params.id) ?? "";
  return (
    <Page>
      {id ? (
        <ProfileContent id={id} />
      ) : (
        <Text className={mutedText}>Không tìm thấy người dùng.</Text>
      )}
    </Page>
  );
}
