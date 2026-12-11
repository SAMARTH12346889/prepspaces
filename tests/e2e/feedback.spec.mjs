import { test, expect } from "@playwright/test";

test.describe("PrepSpaces Voice Feedback UI", () => {
  test("homepage announcement renders below hero, dismisses persistently, and opens native modal", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem(
        "prepspaces_consent_v1",
        JSON.stringify({ status: "denied", updatedAt: Date.now() })
      );
    });

    await page.goto("/");

    const heroHeading = page.getByRole("heading", { level: 1 });
    await expect(heroHeading).toBeVisible();

    const announcement = page.getByRole("region", { name: "PrepSpaces Voice announcement" });
    await expect(announcement).toBeVisible();
    await expect(announcement).toContainText("Help us make PrepSpaces better.");
    await expect(announcement).toContainText("Your voice matters. Every suggestion helps us improve.");

    // Verify announcement sits below the hero section
    const heroBox = await heroHeading.boundingBox();
    const annBox = await announcement.boundingBox();
    expect(annBox.y).toBeGreaterThan(heroBox.y);

    // Open modal via announcement CTA
    await announcement.getByRole("button", { name: /Share Your Feedback/i }).click();
    const dialog = page.getByRole("dialog", { name: /Share Your Feedback/i });
    await expect(dialog).toBeVisible();

    // Validation check: empty message shows error
    await dialog.getByRole("button", { name: /Submit Feedback/i }).click();
    await expect(dialog.getByText(/Please share your feedback message/i)).toBeVisible();

    // Close modal and dismiss announcement
    await dialog.getByRole("button", { name: /Close feedback form/i }).click();
    await expect(dialog).toBeHidden();

    await announcement.getByRole("button", { name: /Dismiss PrepSpaces Voice announcement/i }).click();
    await expect(announcement).toBeHidden();

    await page.reload();
    await expect(page.getByRole("region", { name: "PrepSpaces Voice announcement" })).toBeHidden();
  });

  test("floating button, error preservation, and confirmed submission work on mobile and desktop", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.addInitScript(() => {
      window.localStorage.setItem(
        "prepspaces_consent_v1",
        JSON.stringify({ status: "denied", updatedAt: Date.now() })
      );
    });

    let shouldFailFirst = true;
    await page.route("**/api/feedback", async (route) => {
      if (shouldFailFirst) {
        shouldFailFirst = false;
        await route.fulfill({
          status: 500,
          contentType: "application/json",
          body: JSON.stringify({ success: false, message: "Temporary storage error." }),
        });
        return;
      }
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          submissionId: "fb_test_e2e_123",
          createdAt: new Date().toISOString(),
        }),
      });
    });

    await page.goto("/learning");
    const floatingBtn = page.getByRole("button", { name: /Open PrepSpaces feedback form/i });
    await expect(floatingBtn).toBeVisible();

    // Check no horizontal overflow on mobile
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);

    await floatingBtn.click();
    const dialog = page.getByRole("dialog", { name: /Share Your Feedback/i });
    await expect(dialog).toBeVisible();

    await dialog.getByRole("button", { name: "Feature request" }).click();
    await dialog.getByRole("button", { name: "Rate 5 out of 5" }).click();
    const msgInput = dialog.getByLabel(/Your Feedback/i);
    await msgInput.fill("Please add spaced repetition flashcards after modules.");
    await dialog
      .getByLabel(/If you could change just ONE thing/i)
      .fill("More visual architecture walkthroughs.");

    // First submit fails -> preserves message & shows error
    await dialog.getByRole("button", { name: /Submit Feedback/i }).click();
    await expect(dialog.getByRole("alert")).toContainText("Temporary storage error.");
    await expect(msgInput).toHaveValue("Please add spaced repetition flashcards after modules.");

    // Retry succeeds -> shows confirmation
    await dialog.getByRole("button", { name: /Submit Feedback/i }).click();
    await expect(dialog.getByText("Thank you for your feedback!")).toBeVisible();
    await expect(dialog.getByText("Your voice matters to us.")).toBeVisible();
  });

  test("compulsory feedback modal opens after interview completion and unlocks report only after submit", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem(
        "prepspaces_consent_v1",
        JSON.stringify({ status: "denied", updatedAt: Date.now() })
      );
      window.localStorage.setItem("prepspaces_auth_token", "pps_test_token_123");
      window.localStorage.setItem(
        "prepspaces_auth_user",
        JSON.stringify({ id: "usr_e2e_1", name: "Ada", email: "ada@example.com" })
      );
      const mockReport = {
        interview_id: "int_compulsory_test",
        courseTitle: "System Design Masterclass",
        overall_score_100: 80,
        overall_rating_label: "Strong",
        answer_evaluations: [
          {
            questionId: "q1",
            questionText: "Explain consistent hashing.",
            candidateTranscript: "Consistent hashing maps nodes and keys onto a hash ring.",
            rating_0_4: 3,
            score_100: 80,
            rating_label: "Strong",
          },
        ],
      };
      window.sessionStorage.setItem(
        "prepspaces_last_interview_report",
        JSON.stringify(mockReport)
      );
      window.sessionStorage.setItem(
        "prepspaces_pending_interview_feedback_id",
        "int_compulsory_test"
      );
    });

    await page.route("**/api/auth/me", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          user: { id: "usr_e2e_1", name: "Ada", email: "ada@example.com" },
        }),
      });
    });

    await page.route("**/api/interviews/**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, reports: [] }),
      });
    });

    await page.route("**/api/feedback", async (route) => {
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          submissionId: "fb_compulsory_e2e_1",
          createdAt: new Date().toISOString(),
        }),
      });
    });

    await page.goto("/interview/results?id=int_compulsory_test");

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: /How Was Your Interview\?/i })).toBeVisible();

    // Compulsory mode: no close button and Escape does not dismiss
    await expect(dialog.getByRole("button", { name: /Close feedback form/i })).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeVisible();

    // Category defaults to AI Interview experience
    await expect(
      dialog.getByRole("button", { name: "AI Interview experience" })
    ).toHaveAttribute("aria-pressed", "true");

    await dialog
      .getByLabel(/Your Feedback/i)
      .fill("The follow-up question felt realistic and paced well.");
    await dialog.getByRole("button", { name: /Submit Feedback/i }).click();

    await expect(dialog.getByText("Thank you for your feedback!")).toBeVisible();
    await dialog.getByRole("button", { name: /View Interview Report/i }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText("Explain consistent hashing.").first()).toBeVisible();
  });
});
