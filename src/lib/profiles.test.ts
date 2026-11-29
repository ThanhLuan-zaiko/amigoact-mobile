import { describe, expect, test } from "bun:test";
import {
  interestsText,
  type PublicProfileApi,
  parseInterests,
  profileHoursText,
  profilePath,
  toPublicProfile,
} from "./profiles";

const API: PublicProfileApi = {
  id: "018f0a4e-0000-7000-8000-000000000001",
  full_name: "Nguyễn Minh Anh",
  avatar_url: "/media/abc/file",
  visibility: "public",
  is_self: false,
  details_visible: true,
  bio: "Tình nguyện viên",
  interests: ["sơ cứu", "dạy trẻ em"],
  total_hours: "12.50",
  activities_joined: 4,
  organizations: [
    { slug: "clb-xanh", name: "CLB Xanh", logo_url: "/media/logo/file" },
  ],
  email: "minhanh@example.com",
};

describe("toPublicProfile", () => {
  test("maps snake case keys into the domain shape", () => {
    const profile = toPublicProfile(API);
    expect(profile.fullName).toBe("Nguyễn Minh Anh");
    expect(profile.isSelf).toBe(false);
    expect(profile.detailsVisible).toBe(true);
    expect(profile.totalHours).toBe(12.5);
    expect(profile.activitiesJoined).toBe(4);
    expect(profile.organizations[0]?.logoUrl).toBe("/media/logo/file");
    expect(profile.email).toBe("minhanh@example.com");
  });

  test("the email stays null without the opt-in", () => {
    const profile = toPublicProfile({ ...API, email: null });
    expect(profile.email).toBeNull();
  });

  test("a broken hours string becomes zero instead of NaN", () => {
    const profile = toPublicProfile({ ...API, total_hours: "abc" });
    expect(profile.totalHours).toBe(0);
  });
});

describe("profileHoursText", () => {
  test("uses the Vietnamese decimal comma", () => {
    expect(profileHoursText(12.5)).toBe("12,5 giờ");
  });

  test("drops trailing zeros", () => {
    expect(profileHoursText(10)).toBe("10 giờ");
    expect(profileHoursText(2.25)).toBe("2,25 giờ");
  });
});

describe("parseInterests", () => {
  test("splits on commas and trims", () => {
    expect(parseInterests("sơ cứu, chụp ảnh ,dạy học")).toEqual([
      "sơ cứu",
      "chụp ảnh",
      "dạy học",
    ]);
  });

  test("merges duplicates ignoring case", () => {
    expect(parseInterests("Sơ cứu, sơ cứu, SƠ CỨU")).toEqual(["Sơ cứu"]);
  });

  test("roundtrips through interestsText", () => {
    expect(parseInterests(interestsText(["a", "b"]))).toEqual(["a", "b"]);
  });
});

describe("profilePath", () => {
  test("builds the profile address", () => {
    expect(profilePath("abc")).toBe("/users/abc");
  });
});
