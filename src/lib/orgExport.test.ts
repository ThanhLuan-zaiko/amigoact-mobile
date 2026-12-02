import { describe, expect, test } from "bun:test";
import {
  HOURS_EXPORT_LABELS,
  hoursExportFileName,
  hoursExportQuery,
  orgHoursExportPath,
  REGISTRATION_EXPORT_LABELS,
  registrationsExportPath,
} from "./orgExport";
import { translateCsvHeader } from "./platformInsights";

describe("export paths", () => {
  test("point at the backend exports and escape their parts", () => {
    expect(registrationsExportPath("01a2")).toBe(
      "/activities/01a2/registrations/export",
    );
    expect(orgHoursExportPath("clb a")).toBe(
      "/organizations/clb%20a/hours/export",
    );
  });
});

describe("hoursExportQuery", () => {
  test("keeps plain days and drops anything else", () => {
    expect(hoursExportQuery("2026-01-01", "2026-06-30").toString()).toBe(
      "from=2026-01-01&to=2026-06-30",
    );
    expect(hoursExportQuery("hom-qua", undefined).toString()).toBe("");
    expect(hoursExportQuery(null, "2026-06-30").toString()).toBe(
      "to=2026-06-30",
    );
  });
});

describe("hoursExportFileName", () => {
  test("names the file after its range", () => {
    expect(hoursExportFileName("2026-01-01", "2026-06-30")).toBe(
      "gio-tinh-nguyen-2026-01-01_2026-06-30",
    );
    expect(hoursExportFileName(undefined, "x")).toBe("gio-tinh-nguyen");
  });
});

describe("export labels", () => {
  test("translate every column the backend sends", () => {
    const registrations =
      "﻿full_name,registration_status,shift,registered_at,attendance,activity_hours,certificate_serial,certificate_status\r\nA,attended,,2026,verified,4.50,,\r\n";
    const hours =
      "﻿full_name,activities,awarded_hours,adjusted_hours,total_hours\r\nA,2,9.00,0,9.00\r\n";

    expect(
      translateCsvHeader(registrations, REGISTRATION_EXPORT_LABELS),
    ).toStartWith(
      "﻿Họ tên,Trạng thái đăng ký,Ca,Thời điểm đăng ký,Điểm danh,Số giờ,Số hiệu chứng nhận,Trạng thái chứng nhận\r\nA,attended",
    );
    expect(translateCsvHeader(hours, HOURS_EXPORT_LABELS)).toBe(
      "﻿Họ tên,Số hoạt động,Giờ được ghi,Giờ điều chỉnh,Tổng giờ\r\nA,2,9.00,0,9.00\r\n",
    );
  });
});
