import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  TEST_TUNDE_USER,
  installAuthFetchBridge,
  renderCivitasApp,
} from "./test-helpers";

describe("All 7 Civic Districts end-to-end workflows", () => {
  it("Central Plaza: displays identity, leadership council, navigates districts, and resets demo state", async () => {
    installAuthFetchBridge();
    const user = userEvent.setup();
    renderCivitasApp({ initialUser: TEST_TUNDE_USER });

    await user.click(screen.getByRole("button", { name: "Capitol & Nation Overview" }));
    const drawer = screen.getByRole("complementary", { name: "Central Plaza" });

    expect(within(drawer).getByText("DevRepublic")).toBeInTheDocument();
    expect(
      within(drawer).getByText(/Code in Common, Govern in the Open/i)
    ).toBeInTheDocument();
    expect(within(drawer).getByText("Elected Leadership Structure")).toBeInTheDocument();
    expect(within(drawer).getByText("Chancellor")).toBeInTheDocument();
    expect(within(drawer).getByText("Civic Treasurer")).toBeInTheDocument();
    expect(within(drawer).getByText("Guild Architect")).toBeInTheDocument();

    // Navigate to Grand Library via quick district tile
    await user.click(within(drawer).getByRole("button", { name: /Grand Library/i }));
    expect(
      screen.getByRole("complementary", { name: "Grand Library" })
    ).toBeInTheDocument();

    // Add an article then reset demo data from Plaza
    const libDrawer = screen.getByRole("complementary", { name: "Grand Library" });
    await user.click(within(libDrawer).getByRole("button", { name: /Add Article/i }));
    await user.type(
      within(libDrawer).getByPlaceholderText(/Article title/i),
      "Temporary Charter Clause"
    );
    await user.type(
      within(libDrawer).getByPlaceholderText(/Write the constitutional provision/i),
      "Will be cleared on demo reset."
    );
    await user.click(within(libDrawer).getByRole("button", { name: "Ratify Article" }));
    expect(within(libDrawer).getByText("Temporary Charter Clause")).toBeInTheDocument();

    // Return to Plaza via drawer quick switcher strip and reset demo state
    await user.click(within(libDrawer).getByRole("button", { name: "Plaza" }));
    const plazaAgain = screen.getByRole("complementary", { name: "Central Plaza" });
    await user.click(
      within(plazaAgain).getByRole("button", {
        name: /Reset Local Demo State to Initial Seed/i,
      })
    );
    expect(
      screen.getByText("Demo societies reset to initial civic state")
    ).toBeInTheDocument();

    // Verify temporary article was reset
    await user.click(within(plazaAgain).getByRole("button", { name: "Library" }));
    expect(
      screen.queryByText("Temporary Charter Clause")
    ).not.toBeInTheDocument();
  });

  it("Grand Library: ratifies a new article, amends an existing article, and updates governance rules", async () => {
    installAuthFetchBridge();
    const user = userEvent.setup();
    renderCivitasApp({ initialUser: TEST_TUNDE_USER });

    await user.click(screen.getByTitle("Constitution & Rules"));
    const drawer = screen.getByRole("complementary", { name: "Grand Library" });

    expect(within(drawer).getByText("Constitution (5)")).toBeInTheDocument();

    // Ratify Article VI
    await user.click(within(drawer).getByRole("button", { name: /Add Article/i }));
    await user.type(
      within(drawer).getByPlaceholderText(/Article title/i),
      "Open Code & Public Archives"
    );
    await user.type(
      within(drawer).getByPlaceholderText(/Write the constitutional provision/i),
      "All public civic infrastructure shall remain auditable by every citizen."
    );
    await user.click(within(drawer).getByRole("button", { name: "Ratify Article" }));

    expect(within(drawer).getByText("Constitution (6)")).toBeInTheDocument();
    expect(within(drawer).getByText("Article VI")).toBeInTheDocument();
    expect(within(drawer).getByText("Open Code & Public Archives")).toBeInTheDocument();

    // Amend Article I
    const amendButtons = within(drawer).getAllByTitle("Amend article");
    await user.click(amendButtons[0]);
    const editTitleInput = within(drawer).getByDisplayValue(
      "Civic Identity & Open Citizenship"
    );
    await user.clear(editTitleInput);
    await user.type(editTitleInput, "Civic Identity & Universal Charter");
    await user.click(within(drawer).getByRole("button", { name: /Save Amendment/i }));

    const amendedHeading = within(drawer).getByText(
      "Civic Identity & Universal Charter"
    );
    expect(amendedHeading).toBeInTheDocument();
    const amendedCard = amendedHeading.closest("div.rounded-2xl") as HTMLElement;
    expect(within(amendedCard).getByText(/v2 ·/i)).toBeInTheDocument();

    // Update Governance Rules
    await user.click(within(drawer).getByRole("button", { name: /Governance Rules/i }));
    await user.click(within(drawer).getByRole("button", { name: "Direct Democracy" }));
    const cycleInput = within(drawer).getByRole("spinbutton");
    await user.clear(cycleInput);
    await user.type(cycleInput, "90");
    await user.click(
      within(drawer).getByRole("button", { name: /Save & Ratify Governance Rules/i })
    );
    expect(screen.getByText("Governance rules saved")).toBeInTheDocument();

    // Confirm Plaza reflects the updated model
    await user.click(within(drawer).getByRole("button", { name: "Plaza" }));
    expect(
      within(screen.getByRole("complementary", { name: "Central Plaza" })).getByText(
        "direct democracy"
      )
    ).toBeInTheDocument();
  });

  it("Civic Amphitheater: submits proposals, votes Aye/Nay/Abstain, tallies & executes treasury grants, and runs/certifies elections", async () => {
    installAuthFetchBridge();
    const user = userEvent.setup();
    renderCivitasApp({ initialUser: TEST_TUNDE_USER });

    await user.click(screen.getByTitle("Proposals & Elections"));
    const drawer = screen.getByRole("complementary", {
      name: "Civic Amphitheater",
    });

    // Submit a new proposal with a 4,000 DEV treasury grant
    await user.click(within(drawer).getByRole("button", { name: /New Proposal/i }));
    await user.type(
      within(drawer).getByPlaceholderText("Proposal title"),
      "Build Public Testing Observatory"
    );
    await user.type(
      within(drawer).getByPlaceholderText(/Describe what this proposal changes/i),
      "Fund automated civic testing infrastructure across all districts."
    );
    await user.type(
      within(drawer).getByPlaceholderText(/Optional DEV grant/i),
      "4000"
    );
    await user.click(
      within(drawer).getByRole("button", { name: "Publish Proposal" })
    );

    const newPropTitle = within(drawer).getByText("Build Public Testing Observatory");
    const newPropCard = newPropTitle.closest("div.rounded-2xl") as HTMLElement;

    // Starts with author's Aye vote (1). Switch to Nay -> Abstain -> Aye
    expect(within(newPropCard).getByText(/Aye 1/i)).toBeInTheDocument();
    await user.click(within(newPropCard).getByRole("button", { name: /Nay/i }));
    expect(within(newPropCard).getByText(/Nay 1/i)).toBeInTheDocument();
    await user.click(within(newPropCard).getByRole("button", { name: /Abstain/i }));
    expect(within(newPropCard).getByText(/Abstain 1/i)).toBeInTheDocument();
    await user.click(within(newPropCard).getByRole("button", { name: /Aye/i }));
    expect(within(newPropCard).getByText(/Aye 1 \(100%\)/i)).toBeInTheDocument();

    // Tally & Finalize -> should pass & execute (100% >= 60%, disburses 4,000 DEV)
    await user.click(
      within(newPropCard).getByRole("button", { name: /Tally & Finalize/i })
    );
    expect(within(newPropCard).getByText("executed")).toBeInTheDocument();
  });

  it("Civic Amphitheater Elections: nominates candidate, votes, certifies winner into leadership, and launches new election", async () => {
    installAuthFetchBridge();
    const user = userEvent.setup();
    renderCivitasApp({ initialUser: TEST_TUNDE_USER });

    await user.click(screen.getByTitle("Proposals & Elections"));
    const drawer = screen.getByRole("complementary", {
      name: "Civic Amphitheater",
    });

    // Switch to Elections tab
    await user.click(within(drawer).getByRole("button", { name: /Elections \(2\)/i }));

    // Nominate Tunde in the open Civic Treasurer election
    const openElectionCard = within(drawer)
      .getByText("Civic Treasurer — Winter Term")
      .closest("div.rounded-2xl") as HTMLElement;
    await user.click(
      within(openElectionCard).getByRole("button", { name: /Nominate Candidate/i })
    );
    const nomineeSelect = within(openElectionCard).getByRole("combobox");
    await user.selectOptions(nomineeSelect, "cit-you");
    await user.type(
      within(openElectionCard).getByPlaceholderText(/Campaign platform summary/i),
      "Radical treasury transparency and weekly open audits."
    );
    await user.click(
      within(openElectionCard).getByRole("button", { name: "Add to Ballot" })
    );
    expect(
      within(openElectionCard).getByText(/Radical treasury transparency/i)
    ).toBeInTheDocument();

    // Vote for Kira (currently leading with 712 votes -> 713 votes)
    const kiraCard = within(openElectionCard)
      .getByText("Kira")
      .closest("div.rounded-xl") as HTMLElement;
    await user.click(within(kiraCard).getByRole("button", { name: "Vote" }));
    expect(within(kiraCard).getByRole("button", { name: "Voted" })).toBeInTheDocument();
    expect(within(kiraCard).getByText(/713/)).toBeInTheDocument();

    // Certify & Install Winner -> Kira becomes Civic Treasurer in Central Plaza!
    await user.click(
      within(openElectionCard).getByRole("button", {
        name: /Certify & Install Winner/i,
      })
    );
    expect(within(openElectionCard).getByText("Certified")).toBeInTheDocument();
    expect(within(openElectionCard).getByText("Elected")).toBeInTheDocument();

    // Launch a brand new election
    await user.click(within(drawer).getByRole("button", { name: /Run Election/i }));
    await user.type(
      within(drawer).getByPlaceholderText(/Election title/i),
      "Guild Architect — Summer Term"
    );
    await user.click(within(drawer).getByRole("button", { name: "Forge" }));
    await user.click(within(drawer).getByRole("button", { name: "Open Polls" }));
    expect(
      within(drawer).getByText("Guild Architect — Summer Term")
    ).toBeInTheDocument();

    // Verify Central Plaza Leadership updated Civic Treasurer to Kira
    await user.click(within(drawer).getByRole("button", { name: "Plaza" }));
    const plaza = screen.getByRole("complementary", { name: "Central Plaza" });
    const treasurerCard = within(plaza)
      .getByText("Civic Treasurer")
      .closest("div.rounded-xl") as HTMLElement;
    expect(within(treasurerCard).getByText(/Kira/)).toBeInTheDocument();
  });

  it("Treasury Observatory: rewards a citizen and mints points to the Civic Treasury with ledger updates", async () => {
    installAuthFetchBridge();
    const user = userEvent.setup();
    renderCivitasApp({ initialUser: TEST_TUNDE_USER });

    await user.click(screen.getByTitle("Public Economy"));
    const drawer = screen.getByRole("complementary", {
      name: "Treasury Observatory",
    });

    expect(within(drawer).getByText("642,000")).toBeInTheDocument();
    expect(within(drawer).getByText("184,500")).toBeInTheDocument();

    // 1. Reward Citizen (default Nova, 1000 DEV)
    await user.type(
      within(drawer).getByPlaceholderText(/Public audit memo/i),
      "Mentoring 20 new citizens"
    );
    await user.click(
      within(drawer).getByRole("button", { name: /Disburse 1,000 DEV Reward/i })
    );

    // Treasury decreases from 184,500 to 183,500 and ledger shows the memo
    expect(within(drawer).getByText("183,500")).toBeInTheDocument();
    expect(within(drawer).getByText("Mentoring 20 new citizens")).toBeInTheDocument();

    // 2. Mint to Treasury (+5,000 DEV)
    await user.click(within(drawer).getByRole("button", { name: /Mint to Treasury/i }));
    const amountInput = within(drawer).getByPlaceholderText("Points amount");
    await user.clear(amountInput);
    await user.type(amountInput, "5000");
    await user.type(
      within(drawer).getByPlaceholderText(/Public audit memo/i),
      "Q1 public goods reserve expansion"
    );
    await user.click(
      within(drawer).getByRole("button", { name: /Mint 5,000 DEV to Treasury/i })
    );

    // Total supply 642,000 -> 647,000; Treasury 183,500 -> 188,500
    expect(within(drawer).getByText("647,000")).toBeInTheDocument();
    expect(within(drawer).getByText("188,500")).toBeInTheDocument();
    expect(
      within(drawer).getByText("Q1 public goods reserve expansion")
    ).toBeInTheDocument();
  });

  it("Makers Workshop: launches a project, pledges points, joins a project, and guards against overspending", async () => {
    installAuthFetchBridge();
    const user = userEvent.setup();
    renderCivitasApp({ initialUser: TEST_TUNDE_USER });

    await user.click(screen.getByTitle("Projects & Contests"));
    const drawer = screen.getByRole("complementary", { name: "Makers Workshop" });

    // Launch a new project
    await user.click(within(drawer).getByRole("button", { name: /Launch/i }));
    await user.type(
      within(drawer).getByPlaceholderText("Project or competition title"),
      "Civic Solar Grid Sim"
    );
    await user.type(
      within(drawer).getByPlaceholderText(/Describe goals, prizes/i),
      "Open simulator for district clean-energy telemetry."
    );
    await user.click(
      within(drawer).getByRole("button", { name: "Publish Project" })
    );

    expect(within(drawer).getByText("Civic Solar Grid Sim")).toBeInTheDocument();

    // Join "Open Charter & Voting SDK" (Tunde is not yet a participant)
    const sdkCard = within(drawer)
      .getByText("Open Charter & Voting SDK")
      .closest("div.rounded-2xl") as HTMLElement;
    expect(within(sdkCard).getByText("3 builders")).toBeInTheDocument();
    await user.click(within(sdkCard).getByRole("button", { name: "Join Project" }));
    expect(within(sdkCard).getByText("4 builders")).toBeInTheDocument();
    expect(within(sdkCard).getByRole("button", { name: "Joined Team" })).toBeDisabled();

    // Pledge 500 DEV to Open Charter & Voting SDK (14,200 -> 14,700; Tunde 14,800 -> 14,300)
    const pledgeInput = within(sdkCard).getByRole("spinbutton");
    await user.clear(pledgeInput);
    await user.type(pledgeInput, "500");
    await user.click(within(sdkCard).getByRole("button", { name: /Pledge DEV/i }));

    expect(within(sdkCard).getByText(/14,700 \/ 18,000 DEV/i)).toBeInTheDocument();
    expect(screen.getByText("14,300")).toBeInTheDocument();

    // Attempt to pledge more than balance (999,999 DEV) -> rejected safely
    await user.clear(pledgeInput);
    await user.type(pledgeInput, "999999");
    await user.click(within(sdkCard).getByRole("button", { name: /Pledge DEV/i }));
    expect(screen.getByText("Insufficient DEV balance")).toBeInTheDocument();
    expect(screen.getByText("14,300")).toBeInTheDocument();
  });

  it("Guild & Studio Row: registers a citizen studio, books peer services, and handles test self-bookings", async () => {
    installAuthFetchBridge();
    const user = userEvent.setup();
    renderCivitasApp({ initialUser: TEST_TUNDE_USER });

    await user.click(screen.getByTitle("Citizen Studios"));
    const drawer = screen.getByRole("complementary", {
      name: "Guild & Studio Row",
    });

    expect(within(drawer).getByText("14,800 DEV")).toBeInTheDocument();

    // Book Kira Architecture Clinic (450 DEV -> Tunde balance drops to 14,350 DEV, orders 64 -> 65)
    const kiraBizCard = within(drawer)
      .getByText("Kira Architecture Clinic")
      .closest("div.rounded-2xl") as HTMLElement;
    await user.click(
      within(kiraBizCard).getByRole("button", { name: /Book Service/i })
    );
    expect(within(drawer).getByText("14,350 DEV")).toBeInTheDocument();
    expect(within(kiraBizCard).getByText("65")).toBeInTheDocument();

    // Open a new citizen studio owned by Tunde
    await user.click(within(drawer).getByRole("button", { name: /Open Studio/i }));
    await user.type(
      within(drawer).getByPlaceholderText("Studio or service name"),
      "Tunde Civic QA Guild"
    );
    await user.type(
      within(drawer).getByPlaceholderText(/What service do you offer/i),
      "Full end-to-end test audits for citizen dApps and tools."
    );
    await user.click(
      within(drawer).getByRole("button", { name: "Launch Business" })
    );

    const ownCard = within(drawer)
      .getByText("Tunde Civic QA Guild")
      .closest("div.rounded-2xl") as HTMLElement;
    expect(
      within(ownCard).getByRole("button", { name: /Test Booking/i })
    ).toBeInTheDocument();

    // Self test-booking increments orders without reducing net balance
    await user.click(
      within(ownCard).getByRole("button", { name: /Test Booking/i })
    );
    expect(within(ownCard).getByText("1")).toBeInTheDocument();
    expect(within(drawer).getByText("14,350 DEV")).toBeInTheDocument();
  });

  it("Social Lounge & Cafe: searches citizens, transfers points, generates/copies invites, and admits new citizens", async () => {
    installAuthFetchBridge();
    const user = userEvent.setup();
    renderCivitasApp({ initialUser: TEST_TUNDE_USER });

    await user.click(screen.getByTitle("Citizens & Invites"));
    const drawer = screen.getByRole("complementary", {
      name: "Social Lounge & Cafe",
    });

    // Search for Zen by handle
    const searchInput = within(drawer).getByPlaceholderText(
      /Search citizens by name, handle, or role/i
    );
    await user.type(searchInput, "@zen_systems");
    expect(within(drawer).getByText("Zen")).toBeInTheDocument();
    expect(within(drawer).queryByText("Synth")).not.toBeInTheDocument();

    // Send 300 DEV points to Zen (Zen 11,200 -> 11,500; Tunde 14,800 -> 14,500)
    await user.click(
      within(drawer).getByRole("button", {
        name: /Send non-redeemable DEV points/i,
      })
    );
    const sendAmtInput = within(drawer).getByRole("spinbutton");
    await user.clear(sendAmtInput);
    await user.type(sendAmtInput, "300");
    await user.type(
      within(drawer).getByPlaceholderText(/Reason/i),
      "Outstanding treasury audit"
    );
    await user.click(within(drawer).getByRole("button", { name: /Send DEV/i }));

    expect(within(drawer).getByText("11,500 DEV")).toBeInTheDocument();
    expect(screen.getByText("14,500")).toBeInTheDocument();

    // Switch to Invite Citizens tab
    await user.click(
      within(drawer).getByRole("button", { name: /Invite Citizens/i })
    );

    // Generate a new invite pass
    await user.click(
      within(drawer).getByRole("button", { name: "Generate Invite Pass" })
    );
    expect(screen.getByText(/Invite code DEV-/i)).toBeInTheDocument();

    // Copy an existing invite link
    const copyButtons = within(drawer).getAllByRole("button", {
      name: /Copy Link/i,
    });
    await user.click(copyButtons[0]);
    expect(within(drawer).getByText("Copied")).toBeInTheDocument();

    // Admit a new citizen directly onto the map
    await user.type(
      within(drawer).getByPlaceholderText(/Citizen name/i),
      "Linus"
    );
    await user.type(within(drawer).getByPlaceholderText("@handle"), "@linus_kern");
    await user.click(
      within(drawer).getByRole("button", {
        name: /Welcome Citizen & Grant 500 DEV/i,
      })
    );

    // Automatically returns to Citizens tab; clear search and verify Linus appears with 500 DEV
    const searchAfter = within(drawer).getByPlaceholderText(
      /Search citizens by name, handle, or role/i
    );
    await user.clear(searchAfter);
    expect(within(drawer).getByText("Linus")).toBeInTheDocument();
    expect(within(drawer).getByText("500 DEV")).toBeInTheDocument();
    expect(within(drawer).getByText("Citizens (5,043)")).toBeInTheDocument();
  });
});
