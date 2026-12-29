import { expect, test, type Page } from "@playwright/test";

const runIp = `198.51.100.${(Date.now() % 200) + 1}`;

async function answerCurrent(page: Page, choiceIndex = 0, predictionIndex = 0) {
  await page.locator("button.option").nth(choiceIndex).click();
  await expect(page.getByText("What will they pick?")).toBeVisible();
  await page.locator("button.option.ice").nth(predictionIndex).click();
}

test("two founders can finish, reveal, hide, and share a crash test", async ({ browser }) => {
  const founderA = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    permissions: ["clipboard-read", "clipboard-write"],
    extraHTTPHeaders: { "x-forwarded-for": runIp },
  });
  const founderB = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    extraHTTPHeaders: { "x-forwarded-for": "198.51.100.241" },
  });
  const publicView = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    extraHTTPHeaders: { "x-forwarded-for": "198.51.100.242" },
  });

  const pageA = await founderA.newPage();
  const pageB = await founderB.newPage();
  const pageC = await publicView.newPage();
  const pageErrors: string[] = [];
  for (const page of [pageA, pageB, pageC]) {
    page.on("pageerror", (error) => pageErrors.push(error.message));
  }

  await pageA.goto("/");
  await expect(pageA.getByRole("heading", { name: /aligned/i })).toBeVisible();
  await expect(pageA.getByText("The crash begins now.")).toBeVisible();
  await pageA.getByRole("button", { name: "Start a crash test" }).click();
  await expect(pageA.getByRole("button", { name: "Enter the amber corner" })).toBeDisabled();
  await pageA.getByLabel("Your name").fill("Maya Chen");
  await pageA.getByLabel("Startup name, optional").fill("Northstar Labs");
  await pageA.getByRole("button", { name: /Hackathon Weekend/ }).click();
  await pageA.getByRole("button", { name: "Enter the amber corner" }).click();
  await expect(pageA).toHaveURL(/\/play\//, { timeout: 15_000 });
  await expect(pageA.getByText("SCENARIO 01 / 08")).toBeVisible();

  const invite = (await pageA.locator(".invite code").innerText()).trim();
  expect(invite).toContain("/join/");
  await pageA.getByRole("button", { name: "Copy invite" }).click();
  await expect(pageA.getByRole("button", { name: "Copied" })).toBeVisible();

  await pageA.locator("button.option").first().click();
  await pageA.getByRole("button", { name: "Back to your call" }).click();
  await expect(pageA.getByText("YOUR CALL")).toBeVisible();
  await answerCurrent(pageA, 1, 0);
  await expect(pageA.getByText("SCENARIO 02 / 08")).toBeVisible();
  await pageA.reload();
  await expect(pageA.getByText("SCENARIO 02 / 08")).toBeVisible();

  for (let i = 1; i < 8; i += 1) {
    await expect(pageA.getByText(`SCENARIO ${String(i + 1).padStart(2, "0")}`)).toBeVisible();
    await answerCurrent(pageA, i % 2, (i + 1) % 2);
  }
  await expect(pageA.getByText("Hold the reveal.")).toBeVisible();
  await expect(pageA.getByText("Send the invite.")).toBeVisible();

  await pageB.goto("/join/ZZZZZZZZ");
  await expect(pageB.getByText("Invite not found.")).toBeVisible();

  const invitePath = new URL(invite).pathname + new URL(invite).search;
  await pageB.goto(invitePath);
  await expect(pageB.getByRole("heading", { name: /challenged/i })).toBeVisible();
  await expect(pageB.getByText("Maya Chen")).toBeVisible();
  await pageB.getByLabel("Your name").fill("Jules");
  await pageB.getByRole("button", { name: "Enter the ice corner" }).click();
  await pageB.waitForURL(/\/play\//);
  await expect(pageA.locator(".corner.ice .name")).toHaveText("Jules");

  await answerCurrent(pageB);
  await pageB.reload();
  await expect(pageB.getByText("SCENARIO 02 / 08")).toBeVisible();
  for (let i = 1; i < 8; i += 1) {
    await expect(pageB.getByText(`SCENARIO ${String(i + 1).padStart(2, "0")}`)).toBeVisible();
    await answerCurrent(pageB, i % 2, (i + 1) % 2);
  }

  await pageB.waitForURL(/\/results\//);
  await expect(pageB.getByText("THE CRASH REPORT")).toBeVisible();
  await expect(pageB.getByText("ALIGNMENT")).toBeVisible();
  await expect(pageB.getByText("MAYA CHEN READ")).toBeVisible();
  await expect(pageB.getByText("JULES READ")).toBeVisible();
  await expect(pageB.getByText("VERDICT")).toBeVisible();
  await expect(pageB.getByText(/AGREEMENT|CLASH/).first()).toBeVisible();
  await expect(pageB.getByText("TALK ABOUT THESE BEFORE YOU SIGN ANYTHING")).toBeVisible();

  await pageA.waitForURL(/\/results\//);
  await expect(pageA.getByText("THE CRASH REPORT")).toBeVisible();

  const privacy = pageA.getByLabel("Hide detailed answers on the public share");
  await privacy.click();
  await expect(privacy).toBeChecked();

  const resultsPath = new URL(pageA.url()).pathname;
  await pageC.goto(resultsPath);
  await expect(pageC.getByText("The founders sealed the detailed answers.")).toBeVisible();
  await expect(pageC.getByLabel("Hide detailed answers on the public share")).toHaveCount(0);
  await expect(pageC.getByText("ALIGNMENT")).toBeVisible();

  const sessionId = resultsPath.split("/results/")[1];
  const og = await pageC.evaluate(async (id) => {
    const response = await fetch(`/api/og/${id}`);
    const bytes = await response.arrayBuffer();
    return { ok: response.ok, type: response.headers.get("content-type") || "", size: bytes.byteLength };
  }, sessionId);
  expect(og.ok).toBeTruthy();
  expect(og.type).toContain("image");
  expect(og.size).toBeGreaterThan(1000);

  await privacy.click();
  await expect(privacy).not.toBeChecked();
  await pageC.reload();
  await expect(pageC.getByText(/AGREEMENT|CLASH/).first()).toBeVisible();

  await pageA.evaluate(() => {
    window.open = (url) => {
      (window as unknown as { __opened?: string }).__opened = String(url);
      return null;
    };
  });
  await pageA.getByRole("button", { name: "Share on X" }).click();
  const opened = await pageA.evaluate(() => (window as unknown as { __opened?: string }).__opened || "");
  expect(opened.startsWith("https://twitter.com/intent/tweet")).toBeTruthy();
  expect(decodeURIComponent(opened)).toContain("/results/");

  const downloadPromise = pageA.waitForEvent("download");
  await pageA.getByRole("button", { name: "Download crash report" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("crash-report.png");

  await pageA.getByRole("link", { name: "Run another test" }).click();
  await expect(pageA.getByRole("button", { name: "Start a crash test" })).toBeVisible();
  await pageB.getByRole("link", { name: "Try with someone else" }).click();
  await expect(pageB.getByRole("button", { name: "Start a crash test" })).toBeVisible();

  expect(pageErrors).toEqual([]);

  await founderA.close();
  await founderB.close();
  await publicView.close();
});

test("empty and oversized names cannot start a crash test", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Start a crash test" }).click();
  await page.getByLabel("Your name").fill("   ");
  await expect(page.getByRole("button", { name: "Enter the amber corner" })).toBeDisabled();
  await page.getByLabel("Your name").fill("N".repeat(40));
  await expect(page.getByLabel("Your name")).toHaveValue("N".repeat(24));
  await page.getByLabel("Startup name, optional").fill("S".repeat(60));
  await expect(page.getByLabel("Startup name, optional")).toHaveValue("S".repeat(40));
});
