import { describe, expect, test } from "bun:test";
import { gatewayUrl } from "./gatewayUrl";

describe("gatewayUrl", () => {
  test("explicit env value wins and loses trailing slashes", () => {
    expect(gatewayUrl("https://gw.example.org//", "10.0.0.5:8081", true)).toBe(
      "https://gw.example.org",
    );
  });

  test("dev without env uses the Metro host with the gateway port", () => {
    expect(gatewayUrl("", "192.168.1.247:8081", true)).toBe(
      "http://192.168.1.247:8200",
    );
    expect(gatewayUrl(undefined, "exp://10.0.0.5:8081/--/x", true)).toBe(
      "http://10.0.0.5:8200",
    );
  });

  test("production without env stays empty", () => {
    expect(gatewayUrl("", "192.168.1.247:8081", false)).toBe("");
  });

  test("missing host stays empty", () => {
    expect(gatewayUrl("  ", null, true)).toBe("");
  });
});
