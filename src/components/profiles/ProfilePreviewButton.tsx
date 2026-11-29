import { router } from "expo-router";
import { type ReactNode, useEffect, useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { getPublicProfile } from "@/lib/profileApi";
import {
  type PublicProfile,
  profilePath,
  toPublicProfile,
} from "@/lib/profiles";
import Button from "../common/Button";
import { Loading } from "../common/States";
import { mutedText, sectionTitle } from "../ui";
import {
  HiddenProfileNotice,
  ProfileEmail,
  ProfileIdentity,
  ProfileInterests,
  ProfileStatsRow,
} from "./ProfileParts";

type State =
  | { phase: "loading" }
  | { phase: "ready"; profile: PublicProfile }
  | { phase: "failed" };

// The native counterpart of the web ProfilePreviewButton: tapping the wrapped
// avatar or name opens a quick profile modal, with a button to the full screen.
export default function ProfilePreviewButton({
  userId,
  children,
  label,
  className,
}: {
  userId: string;
  children: ReactNode;
  label: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<State | null>(null);

  // Keyed on the open transition only: depending on the loading state here
  // would re-run the effect when the fetch starts, and the cleanup would cancel
  // the very request it belongs to, leaving the dialog loading forever.
  useEffect(() => {
    if (!open) {
      return;
    }
    let cancelled = false;
    setState({ phase: "loading" });
    getPublicProfile(userId)
      .then((data) => {
        if (cancelled) {
          return;
        }
        setState(
          data
            ? { phase: "ready", profile: toPublicProfile(data) }
            : { phase: "failed" },
        );
      })
      .catch(() => {
        if (!cancelled) {
          setState({ phase: "failed" });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [open, userId]);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => setOpen(true)}
        className={className}
      >
        {children}
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
        statusBarTranslucent
      >
        <View className="flex-1 items-center justify-center p-4">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Đóng"
            onPress={() => setOpen(false)}
            className="absolute inset-0 bg-slate-900/50"
          />
          <View
            accessibilityViewIsModal
            className="w-full max-w-md gap-4 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950"
          >
            <View className="flex-row items-start justify-between gap-3">
              <Text accessibilityRole="header" className={sectionTitle}>
                Hồ sơ tình nguyện viên
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Đóng"
                hitSlop={10}
                onPress={() => setOpen(false)}
              >
                <Text className="font-body-semibold text-base text-slate-500 dark:text-slate-400">
                  ✕
                </Text>
              </Pressable>
            </View>
            {!state || state.phase === "loading" ? (
              <Loading />
            ) : state.phase === "failed" ? (
              <Text className={mutedText}>
                Không tải được hồ sơ. Hãy thử lại sau.
              </Text>
            ) : (
              <>
                <ProfileIdentity profile={state.profile} />
                {state.profile.detailsVisible ? (
                  <>
                    <ProfileStatsRow profile={state.profile} />
                    <ProfileEmail profile={state.profile} />
                    {state.profile.bio ? (
                      <Text className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        {state.profile.bio}
                      </Text>
                    ) : null}
                    <ProfileInterests profile={state.profile} />
                  </>
                ) : (
                  <HiddenProfileNotice />
                )}
                <View className="flex-row justify-end border-t border-slate-200 pt-4 dark:border-slate-800">
                  <Button
                    variant="secondary"
                    icon="arrow-right"
                    onPress={() => {
                      setOpen(false);
                      router.push(profilePath(state.profile.id) as never);
                    }}
                  >
                    Xem trang đầy đủ
                  </Button>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}
