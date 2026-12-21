import { describe, expect, it } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  TEST_TUNDE_USER,
  installAuthFetchBridge,
  renderCivitasApp,
} from "./test-helpers";

describe("Isometric City Map, Navigation HUD, Nation Founding, and Live Nation Feed", () => {
  it("renders all 7 buildings on the isometric map, supports hover tooltips, zoom/reset, and opens each district drawer", async () => {
    installAuthFetchBridge();
    const user = userEvent.setup();
    renderCivitasApp({ initialUser: TEST_TUNDE_USER });

    const mapSvg = screen.getByRole("img", {
      name: /Isometric digital city map of DevRepublic/i,
    });
    expect(mapSvg).toBeInTheDocument();

    // Hover a building and verify floating tooltip appears and hides
    const libraryLabel = screen.getByText("LIBRARY · CONSTITUTION");
    fireEvent.mouseEnter(libraryLabel.closest("g.iso-building")!);
    expect(
      screen.getByText("Constitution, Articles & Governance Rules")
    ).toBeInTheDocument();
    fireEvent.mouseLeave(libraryLabel.closest("g.iso-building")!);
    expect(
      screen.queryByText("Constitution, Articles & Governance Rules")
    ).not.toBeInTheDocument();

    // Click each of the 7 buildings on the SVG map
    const buildings: Array<[string, string]> = [
      ["SOCIAL LOUNGE", "Social Lounge & Cafe"],
      ["GUILD & STUDIOS", "Guild & Studio Row"],
      ["CENTRAL PLAZA · DEVREPUBLIC", "Central Plaza"],
      ["LIBRARY · CONSTITUTION", "Grand Library"],
      ["AMPHITHEATER · VOTES", "Civic Amphitheater"],
      ["WORKSHOP · PROJECTS", "Makers Workshop"],
      ["OBSERVATORY · ECONOMY", "Treasury Observatory"],
    ];

    for (const [tagText, drawerLabel] of buildings) {
      fireEvent.click(screen.getByText(tagText).closest("g.iso-building")!);
      expect(
        screen.getByRole("complementary", { name: drawerLabel })
      ).toBeInTheDocument();
    }

    // Close drawer via Close button
    await user.click(screen.getByTitle("Close panel and return to map"));
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();

    // Zoom controls: 100% -> 112% -> 100% -> 88% -> Reset to 100%
    expect(screen.getByText("100%")).toBeInTheDocument();
    await user.click(screen.getByTitle("Zoom in"));
    expect(screen.getByText("112%")).toBeInTheDocument();
    await user.click(screen.getByTitle("Zoom out"));
    expect(screen.getByText("100%")).toBeInTheDocument();
    await user.click(screen.getByTitle("Zoom out"));
    expect(screen.getByText("88%")).toBeInTheDocument();
    await user.click(screen.getByTitle("Reset camera"));
    expect(screen.getByText("100%")).toBeInTheDocument();

    // Clicking a roaming citizen avatar opens Social Lounge with that citizen
    const novaAvatarText = screen.getByText("Nova", { selector: "svg text" });
    fireEvent.click(novaAvatarText.closest("g[data-interactive='true']")!);
    const loungeDrawer = screen.getByRole("complementary", {
      name: "Social Lounge & Cafe",
    });
    expect(loungeDrawer).toBeInTheDocument();
    expect(within(loungeDrawer).getByText("@nova_dev · Chancellor")).toBeInTheDocument();
  });

  it("switches between DevRepublic and Solaria Commons via the top-left Nation Switcher", async () => {
    installAuthFetchBridge();
    const user = userEvent.setup();
    renderCivitasApp({ initialUser: TEST_TUNDE_USER });

    // Open nation dropdown
    await user.click(screen.getByRole("button", { name: /DevRepublic/i }));
    expect(screen.getByText("Digital Societies (2)")).toBeInTheDocument();

    // Switch to Solaria Commons
    await user.click(screen.getByRole("button", { name: /Solaria Commons/i }));

    expect(
      screen.getByRole("img", {
        name: /Isometric digital city map of Solaria Commons/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText("6,400")).toBeInTheDocument();
    expect(screen.getByText("SOL")).toBeInTheDocument();
  });

  it("opens top-right nav shortcuts and founds a brand-new Digital Nation via FoundNationModal", async () => {
    installAuthFetchBridge();
    const user = userEvent.setup();
    renderCivitasApp({ initialUser: TEST_TUNDE_USER });

    // Top-right nav shortcuts
    await user.click(screen.getByRole("button", { name: "Public Economy Dashboard" }));
    expect(
      screen.getByRole("complementary", { name: "Treasury Observatory" })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Invite Citizens" }));
    const loungeDrawer = screen.getByRole("complementary", {
      name: "Social Lounge & Cafe",
    });
    expect(
      within(loungeDrawer).getByText("Generate Shareable Citizenship Invite Link")
    ).toBeInTheDocument();

    // Open Found Nation modal
    await user.click(
      screen.getByRole("button", { name: "Found a New Digital Nation" })
    );
    const dialog = screen.getByRole("dialog", { name: "Found a Digital Nation" });
    expect(dialog).toBeInTheDocument();

    // Fill out custom nation details
    await user.type(
      within(dialog).getByPlaceholderText(/Nova Guild Republic/i),
      "Arcadia Builders"
    );
    await user.type(within(dialog).getByPlaceholderText("NG"), "AB");
    await user.type(
      within(dialog).getByPlaceholderText(/Build Openly, Govern Fairly/i),
      "Craft & Cooperate"
    );

    const symbolInput = within(dialog).getByDisplayValue("CIV");
    await user.clear(symbolInput);
    await user.type(symbolInput, "ARC");

    const treasuryInput = within(dialog).getByDisplayValue("100000");
    await user.clear(treasuryInput);
    await user.type(treasuryInput, "250000");

    await user.click(
      within(dialog).getByRole("button", { name: /Found Digital Nation/i })
    );

    // Modal closes and new nation becomes active
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: /Isometric digital city map of Arcadia Builders/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText("ARC")).toBeInTheDocument();
    expect(screen.getByText("5,000")).toBeInTheDocument();
    expect(
      screen.getByText(/Founded digital nation "Arcadia Builders"!/i)
    ).toBeInTheDocument();
  });

  it("supports Nation Feed filtering, posting updates, toggling reactions, collapsing/expanding, and quick-dock navigation", async () => {
    installAuthFetchBridge();
    const user = userEvent.setup();
    renderCivitasApp({ initialUser: TEST_TUNDE_USER });

    // Initial feed is visible
    expect(screen.getByText("Nation Feed")).toBeInTheDocument();
    expect(
      screen.getByText(/unlocked Milestone 2 on Annual AI & Systems Cup/i)
    ).toBeInTheDocument();

    // Filter to Library
    await user.click(screen.getByRole("button", { name: "Library" }));
    expect(
      screen.getByText(/archived Amendment VI draft in the Grand Library/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/unlocked Milestone 2 on Annual AI & Systems Cup/i)
    ).not.toBeInTheDocument();

    // Post a new update to Grand Library
    const postInput = screen.getByPlaceholderText("Broadcast to Grand Library...");
    await user.type(postInput, "Drafting the open-source fellowship charter!");
    await user.click(screen.getByTitle("Post update"));

    expect(
      screen.getByText("Drafting the open-source fellowship charter!")
    ).toBeInTheDocument();

    // Toggle a reaction on the newly posted event (starts at heart=1 -> 2 -> 1)
    const newPostCard = screen
      .getByText("Drafting the open-source fellowship charter!")
      .closest("div.rounded-xl")!;
    const reactionButtons = within(newPostCard as HTMLElement).getAllByRole("button");
    // Button 0 is district tag, button 1 is heart reaction
    const heartBtn = reactionButtons[1];
    expect(heartBtn).toHaveTextContent("1");
    await user.click(heartBtn);
    expect(heartBtn).toHaveTextContent("2");
    await user.click(heartBtn);
    expect(heartBtn).toHaveTextContent("1");

    // Clicking the event's district tag opens Grand Library
    await user.click(reactionButtons[0]);
    expect(
      screen.getByRole("complementary", { name: "Grand Library" })
    ).toBeInTheDocument();

    // Collapse & expand Nation Feed
    await user.click(screen.getByTitle("Minimize Nation Feed"));
    expect(screen.queryByText("Nation Feed")).not.toBeInTheDocument();
    await user.click(screen.getByTitle("Expand Nation Feed"));
    expect(screen.getByText("Nation Feed")).toBeInTheDocument();

    // Quick-dock button opens Makers Workshop
    await user.click(screen.getByTitle("Projects & Contests"));
    expect(
      screen.getByRole("complementary", { name: "Makers Workshop" })
    ).toBeInTheDocument();
  });
});
