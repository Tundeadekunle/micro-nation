import { describe, expect, it } from "vitest";
import {
  LocalNationRepository,
  generateId,
  nowTimeLabel,
  todayIsoDate,
} from "@/lib/repository";
import { INITIAL_NATIONS } from "@/lib/seed";

describe("LocalNationRepository and repository helpers", () => {
  it("seeds localStorage on first load and returns cloned seed nations", () => {
    const repo = new LocalNationRepository();
    const nations = repo.loadNations();

    expect(nations).toHaveLength(INITIAL_NATIONS.length);
    expect(nations[0].name).toBe("DevRepublic");
    expect(nations[1].name).toBe("Solaria Commons");
    expect(window.localStorage.getItem("civitas_digital_nations_v1")).toBeTruthy();
  });

  it("persists saved updates and restores seed state on resetToSeed", () => {
    const repo = new LocalNationRepository();
    const loaded = repo.loadNations();
    loaded[0].name = "Modified Republic";
    repo.saveNations(loaded);

    const reloaded = repo.loadNations();
    expect(reloaded[0].name).toBe("Modified Republic");

    const reset = repo.resetToSeed();
    expect(reset[0].name).toBe("DevRepublic");
    expect(repo.loadNations()[0].name).toBe("DevRepublic");
  });

  it("falls back to seed nations if localStorage contains corrupt or empty data", () => {
    const repo = new LocalNationRepository();
    window.localStorage.setItem("civitas_digital_nations_v1", "{bad json");
    expect(repo.loadNations()[0].name).toBe("DevRepublic");

    window.localStorage.setItem("civitas_digital_nations_v1", "[]");
    expect(repo.loadNations()[0].name).toBe("DevRepublic");
  });

  it("generates unique prefixed IDs and formatted dates/times", () => {
    const id1 = generateId("prop");
    const id2 = generateId("prop");
    expect(id1.startsWith("prop-")).toBe(true);
    expect(id1).not.toBe(id2);
    expect(todayIsoDate()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(nowTimeLabel()).toMatch(/^\d{2}:\d{2}/);
  });
});
