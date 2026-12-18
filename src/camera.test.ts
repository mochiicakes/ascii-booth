import { describe, expect, it } from "vitest";
import { cameraErrorMessage } from "./camera";

function namedError(name: string): Error {
  const error = new Error("details that must not be shown");
  error.name = name;
  return error;
}

describe("cameraErrorMessage", () => {
  it("explains a blocked camera", () => {
    expect(cameraErrorMessage(namedError("NotAllowedError"))).toMatch(/blocked/);
  });

  it("explains a missing camera", () => {
    expect(cameraErrorMessage(namedError("NotFoundError"))).toMatch(/No camera/);
  });

  it("explains a busy camera", () => {
    expect(cameraErrorMessage(namedError("NotReadableError"))).toMatch(/busy/);
  });

  it("explains a page that is not https", () => {
    expect(cameraErrorMessage(namedError("InsecureContext"))).toMatch(/https/);
  });

  it("never shows the raw error text", () => {
    for (const name of ["NotAllowedError", "Whatever", ""]) {
      expect(cameraErrorMessage(namedError(name))).not.toMatch(/details/);
    }
    expect(cameraErrorMessage("a string")).toMatch(/could not start/);
  });
});
