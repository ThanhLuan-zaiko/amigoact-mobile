import { describe, expect, test } from "bun:test";
import { describeNotification } from "./notifications";
import { describePlatformNotice, reportedThing } from "./platformNotices";

function report(data: Record<string, unknown>) {
  return describeNotification({
    id: "1",
    type: "report_handled",
    data,
    read: false,
    created_at: "2026-12-04T00:00:00Z",
  });
}

describe("report outcome notices", () => {
  test("a resolved report thanks the reporter", () => {
    const view = report({
      outcome: "resolved",
      target_type: "post",
      target_label: "Bán hàng giá rẻ",
    });
    expect(view.text).toBe(
      'Báo cáo của bạn về bài viết "Bán hàng giá rẻ" đã được xử lý',
    );
    expect(view.detail).toBe("Cảm ơn bạn đã giúp cộng đồng an toàn hơn.");
    expect(view.href).toBeNull();
  });

  test("a dismissed report says nothing was found", () => {
    const view = report({
      outcome: "dismissed",
      target_type: "organization",
      target_label: "CLB Xanh",
    });
    expect(view.text).toBe(
      'Báo cáo của bạn về tổ chức "CLB Xanh" đã được xem xét',
    );
    expect(view.detail).toContain("chưa thấy nội dung này vi phạm");
  });

  test("a missing name or an unknown kind still reads well", () => {
    expect(reportedThing({ target_type: "comment" })).toBe("bình luận");
    expect(reportedThing({ target_type: "user", target_label: "An" })).toBe(
      'hồ sơ "An"',
    );
    expect(reportedThing({})).toBe("nội dung bạn đã báo cáo");
  });

  test("organization notices still come through the bell", () => {
    const view = describePlatformNotice("organization_suspended", {
      organization_name: "CLB Xanh",
      reason: "Lừa đảo",
    });
    expect(view?.text).toBe("CLB Xanh đã bị đình chỉ hoạt động");
    expect(view?.detail).toBe("Lừa đảo");
    expect(describePlatformNotice("member_joined", {})).toBeNull();
  });
});
