import { describe, expect, it } from "vitest";
import { PermissionEngine } from "./PermissionEngine";

describe("PermissionEngine", () => {
  const engine = new PermissionEngine();

  describe("canCreateAccountWithStatus", () => {
    it("blocks a GL_Accountant from saving a new account as Active", () => {
      expect(engine.canCreateAccountWithStatus("GL_Accountant", "Active")).toBe(false);
    });

    it("allows a GL_Accountant to save a new account as Draft", () => {
      expect(engine.canCreateAccountWithStatus("GL_Accountant", "Draft")).toBe(true);
    });

    it("allows a GL_Manager to save a new account as Active", () => {
      expect(engine.canCreateAccountWithStatus("GL_Manager", "Active")).toBe(true);
    });

    it("allows a Financial_Director to save a new account as Active", () => {
      expect(engine.canCreateAccountWithStatus("Financial_Director", "Active")).toBe(true);
    });
  });

  describe("canReparentHierarchy", () => {
    it("denies GL_Accountant and GL_Manager", () => {
      expect(engine.canReparentHierarchy("GL_Accountant")).toBe(false);
      expect(engine.canReparentHierarchy("GL_Manager")).toBe(false);
    });

    it("allows Financial_Director and System_Administrator", () => {
      expect(engine.canReparentHierarchy("Financial_Director")).toBe(true);
      expect(engine.canReparentHierarchy("System_Administrator")).toBe(true);
    });
  });

  describe("canDecommissionAccount", () => {
    it("denies GL_Accountant and GL_Manager", () => {
      expect(engine.canDecommissionAccount("GL_Accountant")).toBe(false);
      expect(engine.canDecommissionAccount("GL_Manager")).toBe(false);
    });

    it("allows Financial_Director and System_Administrator", () => {
      expect(engine.canDecommissionAccount("Financial_Director")).toBe(true);
      expect(engine.canDecommissionAccount("System_Administrator")).toBe(true);
    });
  });
});
