import { describe, expect, test } from "bun:test";
import {
  ownedMemberBars,
  ownedOrgGroups,
  registrationStatusSlices,
  registrationsByOrg,
} from "./summaryCharts";

describe("registrationStatusSlices", () => {
  test("groups core statuses and includes optional buckets only when present", () => {
    const basic = registrationStatusSlices([
      { status: "attended" },
      { status: "approved" },
      { status: "approved" },
    ]);
    expect(basic.map((s) => [s.key, s.value])).toEqual([
      ["attended", 1],
      ["approved", 2],
      ["pending", 0],
    ]);

    const full = registrationStatusSlices([
      { status: "waitlisted" },
      { status: "cancelled" },
      { status: "rejected" },
    ]);
    expect(full.map((s) => [s.key, s.value])).toEqual([
      ["attended", 0],
      ["approved", 0],
      ["pending", 0],
      ["waitlisted", 1],
      ["dropped", 2],
    ]);
  });
});

describe("registrationsByOrg", () => {
  test("counts per organization, sorts descending, and limits rows", () => {
    const rows = registrationsByOrg(
      [
        { organization_name: "CLB B" },
        { organization_name: "CLB A" },
        { organization_name: "CLB B" },
        { organization_name: "CLB C" },
      ],
      2,
    );
    expect(rows.map((r) => [r.label, r.hours])).toEqual([
      ["CLB B", 2],
      ["CLB A", 1],
    ]);
  });
});

describe("owned organization charts", () => {
  test("sorts organizations by member count descending", () => {
    const bars = ownedMemberBars([
      { id: "1", name: "Small", member_count: 4 },
      { id: "2", name: "Large", member_count: 25 },
    ]);
    expect(bars.map((b) => [b.label, b.value])).toEqual([
      ["Large", 25],
      ["Small", 4],
    ]);
  });

  test("splits quota and join policy accurately", () => {
    const groups = ownedOrgGroups(
      [{ join_policy: "open" }, { join_policy: "invite" }],
      5,
    );
    expect(groups[0].items.map((i) => [i.key, i.value])).toEqual([
      ["used", 2],
      ["free", 3],
    ]);
    expect(groups[1].items.map((i) => [i.key, i.value])).toEqual([
      ["open", 1],
      ["invite", 1],
    ]);
  });
});
