import { Text, View } from "react-native";
import Icon, { type IconName } from "@/components/common/Icon";
import EmptyState, { Loading } from "@/components/common/States";
import RequirePlatformAdmin from "@/components/RequirePlatformAdmin";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import PlatformTabs from "@/components/shell/PlatformTabs";
import { mutedText, panel, sectionTitle } from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { formatDateTime } from "@/lib/activities";
import { getSystemHealth } from "@/lib/platformExtraApi";
import { formatBytes, formatCount, formatUptime } from "@/lib/platformInsights";

function Card({
  title,
  icon,
  ok,
  rows,
}: {
  title: string;
  icon: IconName;
  ok?: boolean;
  rows: [string, string][];
}) {
  return (
    <View className={`${panel} gap-2 p-4`}>
      <View className="flex-row items-center gap-2">
        <Icon name={icon} tone="violet" />
        <Text className={`${sectionTitle} flex-1`}>{title}</Text>
        {ok === undefined ? null : (
          <View accessibilityLabel={ok ? "Ổn định" : "Cần kiểm tra"}>
            <Icon
              name={ok ? "check-circle" : "alert-circle"}
              tone={ok ? "success" : "warning"}
            />
          </View>
        )}
      </View>
      {rows.map(([label, value]) => (
        <View
          key={label}
          className="flex-row justify-between gap-4 border-b border-slate-200 py-2 dark:border-slate-800"
        >
          <Text className={mutedText}>{label}</Text>
          <Text className="flex-1 text-right font-body-medium text-sm text-slate-900 dark:text-slate-100">
            {value}
          </Text>
        </View>
      ))}
    </View>
  );
}

function Content({ permissions }: { permissions: string[] }) {
  const canRead = permissions.includes("platform.system.read");
  const health = useLoad(
    () => (canRead ? getSystemHealth() : Promise.resolve(null)),
    [canRead],
  );
  const data = health.data;
  return (
    <Page refreshing={health.refreshing} onRefresh={() => health.reload(true)}>
      <PageTitle icon="server" tileTone="violet">
        Hệ thống
      </PageTitle>
      <PlatformTabs permissions={permissions} />
      {!canRead ? (
        <EmptyState
          title="Không có quyền"
          description="Chỉ quản trị viên nền tảng xem được tình trạng hệ thống."
        />
      ) : health.loading ? (
        <Loading />
      ) : !data ? (
        <EmptyState
          title="Không kết nối được máy chủ"
          description="Backend hoặc database không phản hồi. Hãy kiểm tra dịch vụ rồi kéo để tải lại."
        />
      ) : (
        <>
          <Text className={mutedText}>
            Số liệu tại {formatDateTime(data.server_time)}. Số socket chỉ tính
            tiến trình backend trả lời lần này.
          </Text>
          <Card
            title="Database"
            icon="database"
            ok={data.database_ok && data.database_latency_ms <= 200}
            rows={[
              [
                "Độ trễ",
                `${data.database_latency_ms.toLocaleString("vi-VN")} ms`,
              ],
              ["Dung lượng", formatBytes(data.database_size_bytes)],
              ["PostgreSQL", data.database_version],
            ]}
          />
          <Card
            title="Realtime"
            icon="radio"
            rows={[
              ["Socket đang mở", formatCount(data.realtime_sockets)],
              ["Người đang kết nối", formatCount(data.realtime_people)],
              ["Topic có người nghe", formatCount(data.realtime_topics)],
            ]}
          />
          <Card
            title="Email"
            icon="mail"
            ok={data.smtp_configured}
            rows={[
              [
                "SMTP",
                data.smtp_configured
                  ? "Đã cấu hình"
                  : "Chưa cấu hình: email chỉ ghi vào log",
              ],
            ]}
          />
          <Card
            title="Ứng dụng"
            icon="cpu"
            rows={[
              ["Phiên bản", data.app_version],
              ["Python", data.python_version],
              [
                "Đã chạy",
                formatUptime(data.started_at, new Date(data.server_time)),
              ],
            ]}
          />
          <Text className={mutedText}>
            {formatCount(data.sessions_last_24h)} phiên đăng nhập hoạt động
            trong 24 giờ qua.
          </Text>
        </>
      )}
    </Page>
  );
}

export default function PlatformSystemScreen() {
  return (
    <RequireUser>
      {() => (
        <RequirePlatformAdmin>
          {(access) => <Content permissions={access.permissions} />}
        </RequirePlatformAdmin>
      )}
    </RequireUser>
  );
}
