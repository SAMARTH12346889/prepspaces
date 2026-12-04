import { test, expect } from "@playwright/test";
import fs from "fs";
import path from "path";

async function mockBackendCourseAssets(page) {
  await page.route("**/api/courses/**", async (route) => {
    const url = new URL(route.request().url());
    const match = url.pathname.match(/^\/api\/courses\/([^/]+)\/modules\/([^/]+)$/);
    if (match) {
      const [, courseId, moduleId] = match;
      const jsonPath = path.resolve(
        process.cwd(),
        "backend",
        "content",
        courseId,
        "modules",
        `${moduleId}.json`
      );
      if (fs.existsSync(jsonPath)) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: fs.readFileSync(jsonPath, "utf8"),
        });
        return;
      }
    }
    await route.continue();
  });
}

test.describe("History, Breadcrumbs, Scroll & Course Navigation E2E", () => {
  test("1. Home > Course > open modules 1..8 via ModuleNav links and Next > one Back lands on Course > another Back lands on Home", async ({
    page,
  }) => {
    await page.goto("/");
    const initialLen = await page.evaluate(() => window.history.length);

    // Home -> Course (/learning)
    await page.getByRole("link", { name: /Browse free courses/i }).first().click();
    await expect(page).toHaveURL(/\/learning$/);
    const lenAfterCourse = await page.evaluate(() => window.history.length);
    expect(lenAfterCourse).toBe(initialLen + 1);

    // Scroll down to the Machine Learning course card on /learning to verify scroll restoration
    const mlCard = page.locator('[data-course-id="machine-learning"]');
    await mlCard.scrollIntoViewIfNeeded();
    const scrollBeforeEnter = await page.evaluate(() => {
      if (window.scrollY < 350) {
        window.scrollTo(0, 700);
      }
      return Math.round(window.scrollY);
    });
    expect(scrollBeforeEnter).toBeGreaterThan(200);

    // Course (/learning) -> Module 1 (/courses/machine-learning) pushes
    await mlCard.getByRole("link", { name: /Start module 1/i }).click();
    await expect(page).toHaveURL(/\/courses\/machine-learning$/);
    const lenAfterModule1 = await page.evaluate(() => window.history.length);
    expect(lenAfterModule1).toBe(lenAfterCourse + 1);

    // Visible Back to course & Breadcrumbs on Module 1
    const backToCourseLink = page.getByRole("link", { name: /^Back to course$/i });
    await expect(backToCourseLink).toBeVisible();
    await expect(backToCourseLink).toHaveAttribute("href", "/learning");

    const breadcrumbNav = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(breadcrumbNav).toBeVisible();
    await expect(breadcrumbNav.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    await expect(breadcrumbNav.getByRole("link", { name: "Course" })).toHaveAttribute("href", "/learning");
    await expect(breadcrumbNav.getByRole("link", { name: "Machine Learning" })).toHaveAttribute(
      "href",
      "/courses/machine-learning"
    );

    // Verify module pills in ModuleNav are real <a href> links for crawlers & middle/Ctrl-click
    const m2Tab = page.locator('a[href="/learning/machine-learning/numpy"]').first();
    await expect(m2Tab).toBeVisible();
    await expect(m2Tab).toHaveAttribute("href", "/learning/machine-learning/numpy");

    const [newTab] = await Promise.all([
      page.context().waitForEvent("page"),
      m2Tab.click({ modifiers: ["Control"] }),
    ]);
    await expect(newTab).toHaveURL(/\/learning\/machine-learning\/numpy$/);
    await newTab.close();

    // Open Modules 2, 3, 4 via ModuleNav sidebar/tab links (<Link replace>)
    await page.locator('a[href="/learning/machine-learning/numpy"]').first().click();
    await expect(page).toHaveURL(/\/learning\/machine-learning\/numpy$/);
    await page.locator('a[href="/learning/machine-learning/pandas"]').first().click();
    await expect(page).toHaveURL(/\/learning\/machine-learning\/pandas$/);
    await page.locator('a[href="/learning/machine-learning/eda"]').first().click();
    await expect(page).toHaveURL(/\/learning\/machine-learning\/eda$/);

    // Open Modules 5, 6, 7, 8 via Next buttons (in-module navigate() calls intercepted to replace)
    await page.getByRole("button", { name: /Next:\s*Module 5/i }).click();
    await expect(page).toHaveURL(/\/learning\/machine-learning\/regression$/);
    await page.getByRole("button", { name: /Next:\s*Module 6/i }).click();
    await expect(page).toHaveURL(/\/learning\/machine-learning\/advanced-regression$/);
    await page.getByRole("button", { name: /Next:\s*Module 7/i }).click();
    await expect(page).toHaveURL(/\/learning\/machine-learning\/classification$/);
    await page.getByRole("button", { name: /Next:\s*Module 8/i }).click();
    await expect(page).toHaveURL(/\/learning\/machine-learning\/decision-trees$/);

    await expect(breadcrumbNav).toContainText("8. Decision Trees");
    const lenAtModule8 = await page.evaluate(() => window.history.length);
    expect(lenAtModule8).toBe(lenAfterModule1);

    // One Back lands directly on Course page (/learning), NOT Module 7!
    await page.goBack();
    await expect(page).toHaveURL(/\/learning$/);

    // Verify course page restored scroll position AND highlighted the last opened module (Module 8)
    await expect
      .poll(() => page.evaluate(() => Math.round(window.scrollY)), { timeout: 3000 })
      .toBeGreaterThan(200);
    const highlightedCard = page.locator('[data-course-id="machine-learning"][data-last-opened="true"]');
    await expect(highlightedCard).toBeVisible();
    await expect(highlightedCard).toHaveAttribute("data-last-opened-module", "decision-trees");
    const lastOpenedBadge = page.getByTestId("last-opened-module-machine-learning");
    await expect(lastOpenedBadge).toBeVisible();
    await expect(lastOpenedBadge).toContainText(/8\.\s*Decision Trees/i);
    await expect(lastOpenedBadge).toHaveAttribute("href", "/learning/machine-learning/decision-trees");

    // Another Back lands directly on Home (/)
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
  });

  test("2a. Module tab clicks in Blockchain & ML do not push history; one Back returns to Course, another to Home", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /Browse free courses/i }).first().click();
    await expect(page).toHaveURL(/\/learning$/);

    await page
      .locator('[data-course-id="blockchain"]')
      .getByRole("link", { name: /Start module 1/i })
      .click();
    await expect(page).toHaveURL(/\/courses\/blockchain$/);
    const lenOnModule = await page.evaluate(() => window.history.length);

    // Click through all 5 tabs inside BlockchainIntro
    await page.getByRole("button", { name: /2\.\s*Interactive Blockchain & Tamper Lab/i }).click();
    await page.getByRole("button", { name: /3\.\s*Python Implementation/i }).click();
    await page.getByRole("button", { name: /4\.\s*Assessment/i }).click();
    await page.getByRole("button", { name: /5\.\s*Requirements Checklist/i }).click();
    await page.getByRole("button", { name: /1\.\s*Theory & Curriculum/i }).click();

    // Advance to M4 then switch to the Capstone & Learning Tracker tab to use Next Module button to M5
    await page.locator('a[href="/learning/blockchain/bitcoin-utxo"]').first().click();
    await expect(page).toHaveURL(/\/learning\/blockchain\/bitcoin-utxo$/);
    await page.getByRole("button", { name: /Capstone & Learning Tracker/i }).click();
    await page.getByRole("button", { name: /Next Module:\s*5\.\s*Ethereum/i }).click();
    await expect(page).toHaveURL(/\/learning\/blockchain\/ethereum-evm$/);

    expect(await page.evaluate(() => window.history.length)).toBe(lenOnModule);

    await page.goBack();
    await expect(page).toHaveURL(/\/learning$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
  });

  test("2b. In-module ?topic= tabs (Cloud), sidebar #section hash links (Data Engineering), and accordions (Backend) replace history", async ({
    page,
  }) => {
    await mockBackendCourseAssets(page);

    // Part A: Cloud Module ?topic= tabs (useSyncedTopic + setSearchParams replace: true)
    await page.goto("/");
    await page.getByRole("link", { name: /Browse free courses/i }).first().click();
    await expect(page).toHaveURL(/\/learning$/);

    await page
      .locator('[data-course-id="cloud"]')
      .getByRole("link", { name: /Start module 1/i })
      .click();
    await expect(page).toHaveURL(/\/learning\/cloud$/);
    const lenBeforeTopics = await page.evaluate(() => window.history.length);

    // Wait for Cloud topics sidebar to hydrate from local content JSON and click topics 2 & 3
    const topic2Btn = page.getByRole("button", { name: /^02\s+Datacenters & AZs/i });
    const topic3Btn = page.getByRole("button", { name: /^03\s+NIST Models/i });
    await expect(topic2Btn).toBeVisible();
    await topic2Btn.click();
    await expect(page).toHaveURL(/\/learning\/cloud\?topic=1$/);
    await topic3Btn.click();
    await expect(page).toHaveURL(/\/learning\/cloud\?topic=2$/);
    expect(await page.evaluate(() => window.history.length)).toBe(lenBeforeTopics);

    await page.goBack();
    await expect(page).toHaveURL(/\/learning$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);

    // Part B: Data Engineering sidebar #section hash anchors
    await page.goto("/learning");
    await page
      .locator('[data-course-id="data-engineering"]')
      .getByRole("link", { name: /Start module 1/i })
      .click();
    await expect(page).toHaveURL(/\/courses\/data-engineering$/);
    await page.locator('a[href="/learning/data-engineering/distributed-systems"]').first().click();
    await expect(page).toHaveURL(/\/learning\/data-engineering\/distributed-systems$/);

    const lenBeforeHash = await page.evaluate(() => window.history.length);
    await page.locator('a[href="#section-1"]').first().click();
    await expect(page).toHaveURL(/\/learning\/data-engineering\/distributed-systems#section-1$/);
    await page.locator('a[href="#section-3"]').first().click();
    await expect(page).toHaveURL(/\/learning\/data-engineering\/distributed-systems#section-3$/);
    expect(await page.evaluate(() => window.history.length)).toBe(lenBeforeHash);

    await page.goBack();
    await expect(page).toHaveURL(/\/learning$/);

    // Part C: Backend module accordions & step controls do not push history
    await page
      .locator('[data-course-id="backend-engineering"]')
      .getByRole("link", { name: /Start module 1/i })
      .click();
    await expect(page).toHaveURL(/\/courses\/backend-engineering$/);
    const lenBeforeAccordion = await page.evaluate(() => window.history.length);
    await page.getByRole("button", { name: /Collapse All/i }).click();
    await page.getByRole("button", { name: /Expand All/i }).click();
    expect(await page.evaluate(() => window.history.length)).toBe(lenBeforeAccordion);

    await page.goBack();
    await expect(page).toHaveURL(/\/learning$/);
  });

  test("3. Data Science layout Next/Prev & Machine Learning workbench tabs preserve 1-Back escape", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /Browse free courses/i }).first().click();
    await expect(page).toHaveURL(/\/learning$/);

    await page
      .locator('[data-course-id="data-science"]')
      .getByRole("link", { name: /Start module 1/i })
      .click();
    await expect(page).toHaveURL(/\/learning\/data-science$/);
    const lenAtDs1 = await page.evaluate(() => window.history.length);

    // Click workbench tabs inside DataScienceModuleLayout
    await page.getByRole("button", { name: /Interactive Workbenches/i }).click();
    await page.getByRole("button", { name: /Full Curriculum Specification/i }).click();

    // Use real <a href> footer Next link inside DataScienceModuleLayout (<Link replace>)
    const nextDsLink = page.getByRole("link", { name: /Next:.*DS02/i });
    await expect(nextDsLink).toHaveAttribute("href", "/learning/data-science/data-quality-statistical-preprocessing");
    await nextDsLink.click();
    await expect(page).toHaveURL(/\/learning\/data-science\/data-quality-statistical-preprocessing$/);

    expect(await page.evaluate(() => window.history.length)).toBe(lenAtDs1);

    await page.goBack();
    await expect(page).toHaveURL(/\/learning$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
  });

  test("4. Module -> /interview (PracticeCTA) then Back returns to exact module; Back to course uses canonical href", async ({
    page,
  }) => {
    await page.goto("/learning");
    await page
      .locator('[data-course-id="operating-systems"]')
      .getByRole("link", { name: /Start module 1/i })
      .click();
    await expect(page).toHaveURL(/\/learning\/os$/);

    await page.locator('a[href="/learning/os/processes"]').first().click();
    await expect(page).toHaveURL(/\/learning\/os\/processes$/);

    await page.getByRole("link", { name: /Take a mock interview on this module/i }).click();
    await expect(page).toHaveURL(/\/interview\?/);
    await expect(page.getByText(/Default sprint: 3 questions \(3 min\)/i)).toBeVisible();

    // Back from /interview returns directly to exact module (/learning/os/processes)
    await page.goBack();
    await expect(page).toHaveURL(/\/learning\/os\/processes$/);

    // Clicking visible Back to course link navigates cleanly without navigate(-1)
    await page.getByRole("link", { name: /^Back to course$/i }).click();
    await expect(page).toHaveURL(/\/learning$/);
  });

  test("5. Redirects (alias <Navigate>, /dashboard -> /login <-> /register) use replace so Back skips redirecting URLs", async ({
    page,
  }) => {
    await page.goto("/");

    // Simulate navigating in-app to an alias URL (/courses/operating-systems) which renders <Navigate to="/learning/os" replace />
    await page.evaluate(() => {
      window.history.pushState({ usr: null, key: "alias-test", idx: 1 }, "", "/courses/operating-systems");
      window.dispatchEvent(new PopStateEvent("popstate", { state: { usr: null, key: "alias-test", idx: 1 } }));
    });
    await expect(page).toHaveURL(/\/learning\/os$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);

    // Navigating via client router to protected /dashboard when logged out redirects to /login with replace
    await page.evaluate(() => {
      window.history.pushState({ usr: null, key: "dash-test", idx: 1 }, "", "/dashboard");
      window.dispatchEvent(new PopStateEvent("popstate", { state: { usr: null, key: "dash-test", idx: 1 } }));
    });
    await expect(page).toHaveURL(/\/login$/);
    await page.getByRole("link", { name: /Create Student Account/i }).click();
    await expect(page).toHaveURL(/\/register$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
  });

  test("6. Concept & Guide pages -> modules 1..3 -> Back returns directly to Concept / Guide", async ({
    page,
  }) => {
    await page.goto("/concepts/os/virtual-memory-and-paging");
    await expect(page).toHaveURL(/\/concepts\/os\/virtual-memory-and-paging$/);
    await page.getByRole("link", { name: /^Course$/i }).click();
    await expect(page).toHaveURL(/\/learning\/os/);

    await page.locator('a[href="/learning/os/demand-paging"]').first().click();
    await expect(page).toHaveURL(/\/learning\/os\/demand-paging$/);
    await page.locator('a[href="/learning/os/virtualization"]').first().click();
    await expect(page).toHaveURL(/\/learning\/os\/virtualization$/);

    await page.goBack();
    await expect(page).toHaveURL(/\/concepts\/os\/virtual-memory-and-paging$/);

    await page.goto("/guides/technical-interview-preparation-roadmap");
    await page.locator('a[href="/learning/os/virtual-memory"]').first().click();
    await expect(page).toHaveURL(/\/learning\/os\/virtual-memory$/);
    await page.locator('a[href="/learning/os/demand-paging"]').first().click();
    await expect(page).toHaveURL(/\/learning\/os\/demand-paging$/);

    await page.goBack();
    await expect(page).toHaveURL(/\/guides\/technical-interview-preparation-roadmap$/);
  });
});
