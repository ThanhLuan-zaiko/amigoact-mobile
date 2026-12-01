import type { ActionResult } from "./actionResult";
import { changed, failed } from "./actionResult";
import { orgPath, send } from "./http";

// Ported from amigoact-fe src/app/_actions/verification.ts.

function requestPath(slug: string): string {
  return `${orgPath(slug)}/verification-request`;
}

// The owner asks the platform team to check the saved legal details.
export async function requestVerification(slug: string): Promise<ActionResult> {
  const result = await send(requestPath(slug), "POST");
  if (!result.ok) return failed(result);
  return changed({
    success: "Đã gửi yêu cầu xác minh. Đội vận hành sẽ xem xét hồ sơ.",
  });
}

export async function withdrawVerification(
  slug: string,
): Promise<ActionResult> {
  const result = await send(requestPath(slug), "DELETE");
  if (!result.ok) return failed(result);
  return changed({ success: "Đã rút yêu cầu xác minh." });
}
