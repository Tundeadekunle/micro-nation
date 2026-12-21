import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { installAuthFetchBridge, renderCivitasApp } from "./test-helpers";

describe("Authentication UI flows (Sign In, Sign Up, Sign Out, Account Switching)", () => {
  it("shows Sign In gate when unauthenticated and blocks civic app access", async () => {
    installAuthFetchBridge();
    renderCivitasApp();

    expect(await screen.findByText("Welcome to Civitas")).toBeInTheDocument();
    expect(screen.getByLabelText("Email or Citizen Handle")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: /Isometric digital city map/i })).not.toBeInTheDocument();
  });

  it("displays an error alert on invalid credentials and allows toggling password visibility", async () => {
    installAuthFetchBridge();
    const user = userEvent.setup();
    renderCivitasApp();

    const identifierInput = await screen.findByLabelText("Email or Citizen Handle");
    const passwordInput = screen.getByLabelText("Password") as HTMLInputElement;

    expect(passwordInput.type).toBe("password");
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(passwordInput.type).toBe("text");
    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(passwordInput.type).toBe("password");

    await user.type(identifierInput, "tunde@devrepublic.civ");
    await user.type(passwordInput, "wrong-password");
    await user.click(screen.getByRole("button", { name: /Sign In to Civitas/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email/handle or password."
    );
  });

  it("signs in via demo passport quick-fill, enters Civitas, and signs out cleanly", async () => {
    const bridge = installAuthFetchBridge();
    const user = userEvent.setup();
    renderCivitasApp();

    await screen.findByText("Welcome to Civitas");

    // Quick-fill Tunde's demo credentials
    await user.click(screen.getByRole("button", { name: /Tunde/i }));
    await user.click(screen.getByRole("button", { name: /Sign In to Civitas/i }));

    // Should now be inside DevRepublic as Tunde
    expect(
      await screen.findByRole("img", { name: /Isometric digital city map of DevRepublic/i })
    ).toBeInTheDocument();
    const accountPill = screen.getByTestId("user-account-pill");
    expect(within(accountPill).getByText("Tunde")).toBeInTheDocument();
    expect(screen.getByText("14,800")).toBeInTheDocument();
    expect(bridge.getSessionCookie()).toBeTruthy();

    // Open a drawer before signing out to verify drawers reset cleanly
    await user.click(screen.getByRole("button", { name: "Capitol & Nation Overview" }));
    expect(screen.getByRole("complementary", { name: "Central Plaza" })).toBeInTheDocument();

    // Sign out
    await user.click(screen.getByRole("button", { name: "Sign out" }));

    expect(await screen.findByText("Welcome to Civitas")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("You have been signed out.");
    expect(bridge.getSessionCookie()).toBeUndefined();
    expect(screen.queryByRole("complementary", { name: "Central Plaza" })).not.toBeInTheDocument();
  });

  it("supports signing in by citizen handle and switching user identity across the app", async () => {
    installAuthFetchBridge();
    const user = userEvent.setup();
    renderCivitasApp();

    await screen.findByText("Welcome to Civitas");

    // Sign in as Nova using @handle
    await user.type(screen.getByLabelText("Email or Citizen Handle"), "@nova_dev");
    await user.type(screen.getByLabelText("Password"), "civitas123");
    await user.click(screen.getByRole("button", { name: /Sign In to Civitas/i }));

    await screen.findByRole("img", { name: /Isometric digital city map of DevRepublic/i });
    expect(within(screen.getByTestId("user-account-pill")).getByText("Nova")).toBeInTheDocument();
    // Nova's seed balance is 12,450 DEV
    expect(screen.getByText("12,450")).toBeInTheDocument();
    // Map avatar badge should show Nova (You)
    expect(screen.getByText("Nova (You)")).toBeInTheDocument();
    expect(screen.queryByText("Tunde (You)")).not.toBeInTheDocument();
  });

  it("creates a new account, auto-enrolls them as a citizen with 500 starter points, and persists session on reload", async () => {
    const bridge = installAuthFetchBridge();
    const user = userEvent.setup();
    const { unmount } = renderCivitasApp();

    await screen.findByText("Welcome to Civitas");
    await user.click(screen.getByRole("tab", { name: /Create Account/i }));

    // Test duplicate email validation error first
    await user.type(screen.getByLabelText("Display Name"), "Tunde Two");
    await user.type(screen.getByLabelText("Citizen Handle"), "@tunde_two");
    await user.type(screen.getByLabelText("Email Address"), "tunde@devrepublic.civ");
    await user.type(screen.getByLabelText("Password"), "secure123");
    await user.click(screen.getByRole("button", { name: /Create Civic Passport/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "An account with this email address already exists."
    );

    // Register a brand new citizen account
    await user.clear(screen.getByLabelText("Display Name"));
    await user.clear(screen.getByLabelText("Citizen Handle"));
    await user.clear(screen.getByLabelText("Email Address"));
    await user.type(screen.getByLabelText("Display Name"), "Ada");
    await user.type(screen.getByLabelText("Citizen Handle"), "@ada_civic");
    await user.type(screen.getByLabelText("Email Address"), "ada@civitas.org");
    await user.click(screen.getByRole("button", { name: /Create Civic Passport/i }));

    await screen.findByRole("img", { name: /Isometric digital city map of DevRepublic/i });
    expect(within(screen.getByTestId("user-account-pill")).getByText("Ada")).toBeInTheDocument();

    // Auto-enrolled with 500 starter DEV
    await waitFor(() => {
      expect(screen.getByText("500")).toBeInTheDocument();
    });
    expect(bridge.getSessionCookie()).toBeTruthy();

    // Simulate page reload: session cookie should keep Ada signed in
    unmount();
    renderCivitasApp();
    await screen.findByRole("img", { name: /Isometric digital city map of DevRepublic/i });
    expect(within(screen.getByTestId("user-account-pill")).getByText("Ada")).toBeInTheDocument();
  });
});
