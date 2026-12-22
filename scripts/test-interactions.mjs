// Functional checks in a real browser. Usage: node scripts/test-interactions.mjs [url]
import { chromium } from "playwright";
import assert from "node:assert/strict";

const url = process.argv[2] ?? "http://localhost:3000/";
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/opt/pw-browsers/chromium-1194/chrome-linux/chrome" });
const results = [];
const check = async (name, fn) => {
  try {
    await fn();
    results.push(`PASS  ${name}`);
  } catch (e) {
    results.push(`FAIL  ${name}\n      ${e.message.replace(/\n+/g, " ").slice(0, 400)}`);
  }
};
const errors = [];

// ---------- Desktop ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(url, { waitUntil: "networkidle" });
  // Smooth scrolling animates every programmatic scroll, so a click can land where a target was
  // a moment earlier. The checks here are about behaviour, not scroll animation.
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });

  await check("one h1, and every section has a heading", async () => {
    assert.equal(await page.locator("h1").count(), 1);
    const untitled = await page.$$eval("main section", (s) => s.filter((x) => !x.querySelector("h1, h2")).map((x) => x.id));
    assert.deepEqual(untitled, []);
  });

  await check("hero headline is Make an entrance.", async () => {
    const h1 = page.locator("#hero-title");
    const text = (await h1.innerText()).replace(/\s+/g, " ");
    assert.match(text, /MAKE AN ENTRANCE\./);
    assert.doesNotMatch(text, /EXTRAORDINARY/);
    assert.equal(await h1.getAttribute("aria-label"), "Make an entrance. Luxury and supercar rental in Dubai.");
    const entrance = h1.locator(".text-red");
    assert.equal((await entrance.innerText()).trim(), "ENTRANCE");
    assert.equal(await entrance.evaluate((el) => getComputedStyle(el).color), "rgb(204, 25, 25)");
    const periodColor = await h1.locator(".hero-word").nth(2).evaluate((el) => getComputedStyle(el).color);
    assert.equal(periodColor, "rgb(38, 38, 38)");
  });

  await check("hero changes car as the page scrolls", async () => {
    const caption = page.locator("#top p[aria-live]");
    const first = await caption.innerText();
    const h = await page.evaluate(() => document.getElementById("top").offsetHeight);
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(h * 0.55));
    await page.waitForTimeout(500);
    const later = await caption.innerText();
    assert.notEqual(first, later, "caption did not change");
    // Instant: the page scrolls smoothly, and a still-running scroll would move later click targets.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  });

  // Filtering and sorting run inside a view transition, which can take longer than a fixed
  // pause on a busy page; wait for the expected state instead (up to 3 s).
  const filtered = (label, n) =>
    page
      .waitForFunction(
        ([label, n]) =>
          document.querySelectorAll("#fleet ul > li").length === n &&
          [...document.querySelectorAll('#fleet [aria-pressed="true"]')].some((b) => b.textContent.startsWith(label)),
        [label, n],
        { timeout: 3000 },
      )
      .catch(() => {});
  const pricesSorted = (dir) =>
    page
      .waitForFunction(
        (dir) => {
          const p = [...document.querySelectorAll("#fleet ul > li p.num")].map((e) => Number((e.innerText.match(/([\d,]+)\s*\/ day/) || [, "0"])[1].replace(/,/g, "")));
          return p.every((v, i) => i === 0 || (dir === "asc" ? p[i - 1] <= v : p[i - 1] >= v));
        },
        dir,
        { timeout: 3000 },
      )
      .catch(() => {});

  await check("filter tabs show the right cars and counts", async () => {
    await page.locator("#fleet").scrollIntoViewIfNeeded();
    const cards = page.locator("#fleet ul > li");
    assert.equal(await cards.count(), 16);
    const expected = { Supercars: 4, Sports: 4, SUVs: 9, Convertibles: 5, Economy: 2 };
    for (const [label, n] of Object.entries(expected)) {
      await page.getByRole("button", { name: new RegExp(`^${label}`) }).click();
      await filtered(label, n);
      assert.equal(await cards.count(), n, `${label} count`);
      assert.equal(await page.getByRole("button", { name: new RegExp(`^${label}`) }).getAttribute("aria-pressed"), "true");
    }
    const live = await page.locator("#fleet p[aria-live]").innerText();
    assert.match(live, /Showing 2 economy/);
    await page.getByRole("button", { name: /^All cars/ }).click();
    await filtered("All cars", 16);
    assert.equal(await cards.count(), 16);
  });

  await check("sorting by price works both ways", async () => {
    const prices = async () =>
      (await page.locator("#fleet ul > li p.num").allInnerTexts()).map((t) => Number(t.match(/([\d,]+)\s*\/ day/)[1].replace(/,/g, "")));
    await page.locator("#fleet select").selectOption("price-asc");
    await pricesSorted("asc");
    const asc = await prices();
    assert.deepEqual(asc, [...asc].sort((a, b) => a - b));
    assert.equal(asc[0], 170);
    await page.locator("#fleet select").selectOption("price-desc");
    await pricesSorted("desc");
    const desc = await prices();
    assert.deepEqual(desc, [...desc].sort((a, b) => b - a));
    await page.locator("#fleet select").selectOption("featured");
  });

  await check("card WhatsApp link targets the business number with the car named", async () => {
    const href = await page.locator("#fleet ul > li").first().locator('a[href^="https://wa.me/"]').getAttribute("href");
    assert.match(href, /^https:\/\/wa\.me\/971559453676\?text=/);
    const text = decodeURIComponent(href);
    assert.match(text, /Ferrari F8 Spider|Lamborghini/);
    assert.match(text, /Listed rate: AED [\d,]+\/day \(excl\. 5% VAT\)/);
  });

  await check("Quick View opens without navigating, focuses its title", async () => {
    const link = page.locator("#fleet ul > li > a").first();
    const name = await link.locator("h3").innerText();
    const before = page.url();
    await link.click();
    const dialog = page.locator("dialog.qv");
    await dialog.waitFor({ state: "visible" });
    await page.waitForTimeout(500);
    assert.equal(page.url(), before);
    assert.equal(await page.evaluate(() => document.activeElement?.id), "qv-title");
    assert.equal(await page.locator("#qv-title").innerText(), name);
  });

  await check("Quick View gallery moves with buttons and arrow keys", async () => {
    const live = page.locator("dialog.qv p[aria-live]");
    assert.match(await live.innerText(), /^Photo 1 of/);
    await page.getByRole("button", { name: "Next photo" }).click();
    assert.match(await live.innerText(), /^Photo 2 of/);
    await page.locator('dialog.qv [aria-roledescription="carousel"]').focus();
    await page.keyboard.press("ArrowLeft");
    assert.match(await live.innerText(), /^Photo 1 of/);
  });

  await check("enquiry form rejects a return date before pick-up", async () => {
    await page.locator('dialog.qv input[type="date"]').nth(0).fill("2030-05-10");
    await page.locator('dialog.qv input[type="date"]').nth(1).fill("2030-05-01");
    await page.locator('dialog.qv button[type="submit"]').click();
    await page.locator("#qv-error").waitFor();
  });

  await check("enquiry form opens WhatsApp with dates and pick-up", async () => {
    await page.locator('dialog.qv input[type="date"]').nth(1).fill("2030-05-12");
    await page.locator("dialog.qv select").selectOption({ index: 1 });
    const [popup] = await Promise.all([
      ctx.waitForEvent("page", { timeout: 5000 }).catch(() => null),
      page.locator('dialog.qv button[type="submit"]').click(),
    ]);
    assert.ok(popup, "no new tab opened");
    await popup.waitForFunction(() => /whatsapp\.com|wa\.me/.test(location.href), null, { timeout: 8000 });
    const u = decodeURIComponent(popup.url().replace(/\+/g, " "));
    await popup.close();
    assert.match(u, /971559453676/);
    assert.match(u, /Listed rate: AED [\d,]+\/day \(excl\. 5% VAT\)/);
    assert.match(u, /2030-05-10 to 2030-05-12/);
    assert.match(u, /Dubai Marina — Princess Tower/);
  });

  await check("Escape closes Quick View and returns focus to the card", async () => {
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);
    assert.equal(await page.locator("dialog.qv").evaluate((d) => d.open), false);
    const focused = await page.evaluate(() => document.activeElement?.closest("li")?.querySelector("h3")?.textContent);
    assert.ok(focused, "focus not returned to a card");
  });

  await check("clicking the backdrop closes Quick View", async () => {
    await page.locator("#fleet ul > li > a").nth(1).click();
    await page.locator("dialog.qv").waitFor({ state: "visible" });
    await page.waitForTimeout(500);
    await page.mouse.click(40, 450);
    await page.waitForTimeout(400);
    assert.equal(await page.locator("dialog.qv").evaluate((d) => d.open), false);
  });

  await check("videos play on screen, pause off screen, and the pause button works", async () => {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(1500);
    const hero = page.locator(`#top [aria-hidden="false"] > video`);
    assert.equal(await hero.evaluate((v) => v.paused), false, "hero video not playing");
    await page.locator("#top").getByRole("button", { name: "Pause video" }).click();
    assert.equal(await hero.evaluate((v) => v.paused), true, "pause did not pause");
    await page.locator("#top").getByRole("button", { name: "Play video" }).click();
    assert.equal(await hero.evaluate((v) => v.paused), false, "play did not resume");
    await page.locator("#faq").scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    assert.equal(await hero.evaluate((v) => v.paused), true, "hero video still playing off screen");
  });

  await check("both locations show both mobiles, primary number first", async () => {
    const cards = page.locator("#locations > div > ul > li");
    assert.equal(await cards.count(), 2);
    for (let i = 0; i < 2; i++) {
      const text = await cards.nth(i).innerText();
      const primary = text.indexOf("+971 55 945 3676");
      const second = text.indexOf("+971 55 791 6550");
      assert.ok(primary !== -1 && second !== -1 && primary < second, "primary number must appear above the second");
      assert.match(text, /10 am – 10 pm/);
      assert.equal(await cards.nth(i).locator('a[href="tel:+971559453676"]').count(), 1);
      assert.equal(await cards.nth(i).locator('a[href="tel:+971557916550"]').count(), 1);
      assert.equal(await cards.nth(i).locator('a[href^="https://wa.me/971559453676"]').count(), 1);
      assert.equal(await cards.nth(i).locator('a[href^="https://wa.me/971557916550"]').count(), 1);
    }
  });

  await check("reviews: arrows page to each end and dim there; a mouse drag moves the track", async () => {
    const track = page.locator("#reviews ul");
    const prev = page.getByRole("button", { name: "Previous reviews" });
    const next = page.getByRole("button", { name: "Next reviews" });
    await track.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    assert.equal(await prev.getAttribute("aria-disabled"), "true");
    for (let i = 0; i < 8 && (await next.getAttribute("aria-disabled")) !== "true"; i++) {
      await next.click();
      await page.waitForTimeout(700);
    }
    assert.equal(await next.getAttribute("aria-disabled"), "true", "never reached the end");
    assert.ok(await track.evaluate((el) => el.scrollLeft >= el.scrollWidth - el.clientWidth - 2));
    assert.equal(await track.evaluate((el) => [...el.children].every((li) => getComputedStyle(li).opacity === "1")), true);
    await track.evaluate((el) => el.scrollTo({ left: 0, behavior: "instant" }));
    await page.waitForTimeout(300);
    const box = await track.boundingBox();
    await page.mouse.move(box.x + box.width * 0.6, box.y + 80);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++) await page.mouse.move(box.x + box.width * 0.6 - i * 40, box.y + 80);
    await page.mouse.up();
    await page.waitForTimeout(700);
    assert.ok((await track.evaluate((el) => el.scrollLeft)) > 100, "drag did not move the track");
    assert.equal(await prev.getAttribute("aria-disabled"), "false");
  });

  await check("FAQ items open and close", async () => {
    const d = page.locator("#faq details").first();
    await d.locator("summary").click();
    assert.equal(await d.evaluate((x) => x.open), true);
    await d.locator("summary").click();
    assert.equal(await d.evaluate((x) => x.open), false);
  });

  await check("documents FAQ links to the accepted driving licences page", async () => {
    const d = page.locator("#faq details").first();
    await d.locator("summary").click();
    const link = d.getByRole("link", { name: "UAE/RTA-approved country" });
    assert.equal(await link.getAttribute("href"), "/accepted-driving-licenses/");
    const color = await link.evaluate((el) => getComputedStyle(el).color);
    assert.equal(color, "rgb(204, 25, 25)");
    await d.locator("summary").click();
  });

  await check("licences FAQ lists approved countries by region and links to the guide", async () => {
    const items = page.locator("#faq details");
    assert.equal(await items.count(), 10);
    assert.match(await items.nth(0).locator("summary").innerText(), /What documents do I need\?/);
    const d = items.nth(1);
    assert.match(await d.locator("summary").innerText(), /Which countries' driving licences are accepted in the UAE\?/);
    await d.locator("summary").click();
    assert.equal(await d.evaluate((x) => x.open), true);
    const text = await d.innerText();
    assert.match(text, /without an International Driving Permit \(IDP\)/);
    assert.match(text, /Visitors from other countries need an IDP/);
    for (const region of ["GCC", "North America", "Europe & Türkiye", "Asia-Pacific & Africa"]) {
      assert.match(text, new RegExp(region.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    }
    for (const country of ["Bahrain", "United States", "United Kingdom", "Türkiye", "Japan", "South Africa"]) {
      assert.match(text, new RegExp(country));
    }
    const link = d.getByRole("link", { name: /View the full accepted driving licences guide/ });
    assert.equal(await link.getAttribute("href"), "/accepted-driving-licenses/");
    const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').first().textContent());
    const faqPage = ld["@graph"].find((n) => n["@type"] === "FAQPage");
    assert.equal(faqPage.mainEntity.length, 10);
    const licencesQ = faqPage.mainEntity.find((q) => q.name === "Which countries' driving licences are accepted in the UAE?");
    assert.ok(licencesQ, "FAQPage JSON-LD missing the licences question");
    assert.match(licencesQ.acceptedAnswer.text, /United Kingdom/);
    assert.match(licencesQ.acceptedAnswer.text, /accepted-driving-licenses/);
    const llms = await page.request.get(new URL("/llms.txt", url).href);
    assert.equal(llms.status(), 200);
    const llmsText = await llms.text();
    assert.match(llmsText, /### Which countries' driving licences are accepted in the UAE\?/);
    assert.match(llmsText, /Europe & Türkiye: Albania/);
    await d.locator("summary").click();
    assert.equal(await d.evaluate((x) => x.open), false);
  });

  await check("every anchor link points to an existing section", async () => {
    const missing = await page.$$eval('a[href^="#"], a[href^="/#"]', (as) =>
      as.map((a) => a.getAttribute("href").replace(/^\//, "")).filter((h) => h.length > 1 && !document.getElementById(h.slice(1))),
    );
    assert.deepEqual([...new Set(missing)], []);
  });

  await check("directions links open Google Maps", async () => {
    const hrefs = await page.$$eval("#locations a", (as) => as.map((a) => a.href).filter((h) => h.includes("google.com/maps")));
    assert.equal(hrefs.length, 2);
    const profiles = await page.$$eval("#locations a", (as) => as.map((a) => a.href).filter((h) => h.includes("kgmid=")));
    assert.deepEqual(new Set(profiles).size, 2);
  });

  await check("header nav marks the current section", async () => {
    await page.locator("#locations").scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, 200));
    await page.waitForTimeout(500);
    assert.equal(await page.locator('header nav a[aria-current="true"]').innerText(), "Locations");
  });

  await ctx.close();
}

// ---------- Phone ----------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });

  await check("phone: hero headline is two lines, MAKE AN over ENTRANCE.", async () => {
    const lines = await page.locator("#hero-title > span:not(.sr-only)").evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { text: el.innerText.replace(/\s+/g, " ").trim(), y: r.y, w: r.width, display: getComputedStyle(el).display };
      }),
    );
    assert.equal(lines.length, 2);
    assert.equal(lines[0].text, "MAKE AN");
    assert.equal(lines[1].text, "ENTRANCE.");
    assert.ok(lines[1].y > lines[0].y + 8, "second line should sit below the first");
    const entrance = page.locator("#hero-title .hero-word").nth(2);
    const box = await entrance.boundingBox();
    const frame = await page.locator("#hero-title").boundingBox();
    assert.ok(box.width > frame.width * 0.9, `ENTRANCE. should fill the frame, got ${box.width} of ${frame.width}`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  });

  await check("phone: menu opens, traps focus, Escape closes and restores focus", async () => {
    await page.getByRole("button", { name: "Open menu" }).click();
    const menu = page.locator('header dialog[aria-label="Menu"]');
    await menu.waitFor({ state: "visible" });
    assert.ok(await page.evaluate(() => document.activeElement?.closest("dialog") !== null));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    assert.equal(await menu.evaluate((d) => d.open), false);
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("aria-label")), "Open menu");
  });

  await check("phone: menu link closes the menu and scrolls to the section", async () => {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.locator('header dialog[aria-label="Menu"] a[href="/#locations"]').click();
    await page.waitForTimeout(1200);
    assert.equal(await page.locator('header dialog[aria-label="Menu"]').evaluate((d) => d.open), false);
    const top = await page.locator("#locations").evaluate((el) => el.getBoundingClientRect().top);
    assert.ok(top < 200, `section top at ${top}`);
  });

  await check("phone: Quick View fills the screen and closes", async () => {
    await page.locator("#fleet").scrollIntoViewIfNeeded();
    await page.locator("#fleet ul > li > a").first().click();
    const dialog = page.locator("dialog.qv");
    await dialog.waitFor({ state: "visible" });
    await page.waitForTimeout(600);
    const box = await dialog.boundingBox();
    assert.ok(box.width >= 389 && box.height >= 800, `dialog ${box.width}x${box.height}`);
    await page.getByRole("button", { name: "Close and return to the fleet" }).click();
    await page.waitForTimeout(400);
    assert.equal(await dialog.evaluate((d) => d.open), false);
  });

  // WCAG 2.2 2.5.8: targets at least 24x24 CSS px; links inside running text are exempt.
  await check("phone: tap targets are at least 24px (WCAG 2.5.8)", async () => {
    const small = await page.$$eval("a, button, summary, select, input", (els) =>
      els
        .filter((e) => e.offsetParent !== null && !e.closest("dialog:not([open])") && !e.matches(".sr-only-focusable, p a, figcaption a"))
        .map((e) => ({ t: (e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 30), r: e.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && (r.height < 24 || r.width < 24))
        .map(({ t, r }) => `${t} ${Math.round(r.width)}x${Math.round(r.height)}`),
    );
    assert.deepEqual(small, []);
  });

  await ctx.close();
}

// ---------- Reduced motion ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  await check("reduced motion: hero is not pinned and all content is visible", async () => {
    const h = await page.evaluate(() => document.getElementById("top").offsetHeight);
    assert.ok(h <= 900, `hero height ${h}`);
    assert.equal(await page.locator(`#top [aria-hidden="false"] > video`).evaluate((v) => v.paused), true, "video autoplayed under reduced motion");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);
    const hidden = await page.$$eval("[data-reveal]", (els) => els.filter((e) => getComputedStyle(e).opacity !== "1").length);
    assert.equal(hidden, 0);
  });
  await ctx.close();
}

// ---------- No JavaScript ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  await check("without JavaScript: content visible, cards link to the car pages", async () => {
    const hidden = await page.$$eval("[data-reveal]", (els) => els.filter((e) => getComputedStyle(e).opacity !== "1").length);
    assert.equal(hidden, 0);
    const href = await page.locator("#fleet ul > li > a").first().getAttribute("href");
    assert.match(href, /^\/autos\/[a-z0-9-]+\/$/);
  });
  await ctx.close();
}

// ---------- Fleet card actions, Quick View footer, car pages ----------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url, { waitUntil: "networkidle" });
  await check("every fleet card has Call now and WhatsApp buttons", async () => {
    const cards = page.locator("#fleet ul > li");
    const n = await cards.count();
    assert.ok(n >= 16);
    for (let i = 0; i < n; i++) {
      const card = cards.nth(i);
      assert.match(await card.getByRole("link", { name: /^Call now about/ }).getAttribute("href"), /^tel:\+971/);
      assert.match(await card.getByRole("link", { name: /on WhatsApp$/ }).getAttribute("href"), /^https:\/\/wa\.me\//);
    }
  });
  await check("Quick View has no link to the old website", async () => {
    await page.locator("#fleet ul > li > a").first().click();
    await page.locator("dialog[open]").waitFor();
    assert.equal(await page.locator("dialog[open]").getByText("View on the current website").count(), 0);
    await page.keyboard.press("Escape");
  });
  const carUrl = new URL("/autos/ferrari-f8-spider/", url).href;
  const res = await page.goto(carUrl, { waitUntil: "networkidle" });
  await check("car page renders with its own title, canonical and structured data", async () => {
    assert.equal(res.status(), 200);
    assert.match(await page.locator("h1").innerText(), /Ferrari F8 Spider/);
    assert.match(await page.title(), /^Rent Ferrari F8 Spider in Dubai \| Formula Drive Dubai$/);
    assert.equal(
      await page.locator('link[rel="canonical"]').getAttribute("href"),
      "https://www.formuladriverentacar.com/autos/ferrari-f8-spider/",
    );
    const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').first().textContent());
    assert.ok(ld["@graph"].some((n) => n["@type"] === "Product" && n.offers?.price === 3000));
    assert.equal(await page.getByRole("link", { name: "Call now" }).count(), 1);
    assert.equal(await page.getByRole("link", { name: "WhatsApp", exact: true }).count(), 1);
    const wa = decodeURIComponent(await page.getByRole("link", { name: "WhatsApp", exact: true }).getAttribute("href"));
    assert.match(wa, /Ferrari F8 Spider/);
    assert.match(wa, /Listed rate: AED 3,000\/day \(excl\. 5% VAT\)/);
  });
  await check("car page has no horizontal scroll on a phone", async () => {
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  });
  const licencesUrl = new URL("/accepted-driving-licenses/", url).href;
  const licencesRes = await page.goto(licencesUrl, { waitUntil: "networkidle" });
  await check("accepted driving licences page lists countries, canonical and structured data", async () => {
    assert.equal(licencesRes.status(), 200);
    assert.match(await page.locator("h1").innerText(), /Accepted driving licences/i);
    assert.match(await page.title(), /^Accepted driving licences in Dubai \| Formula Drive Dubai$/);
    assert.equal(
      await page.locator('link[rel="canonical"]').getAttribute("href"),
      "https://www.formuladriverentacar.com/accepted-driving-licenses/",
    );
    const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').first().textContent());
    assert.ok(ld["@graph"].some((n) => n["@type"] === "FAQPage"));
    assert.ok(ld["@graph"].some((n) => n["@type"] === "BreadcrumbList"));
    assert.match(await page.locator("main").innerText(), /United Kingdom/);
    assert.match(await page.locator("main").innerText(), /JW Marriott Hotel Dubai Marina/);
    assert.match(await page.locator("main").innerText(), /Princess Tower/);
    assert.equal(await page.getByRole("link", { name: /Back to the fleet/ }).getAttribute("href"), "/#fleet");
    await page.getByRole("searchbox", { name: "Search countries" }).fill("Japan");
    await page.waitForTimeout(100);
    assert.match(await page.locator("main").innerText(), /Japan/);
    assert.equal(await page.getByText("United Kingdom").count(), 0);
  });
  await check("accepted driving licences page has no horizontal scroll on a phone", async () => {
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  });
  await ctx.close();
}

await browser.close();
console.log(results.join("\n"));
console.log(errors.length ? `\nConsole/page errors:\n${[...new Set(errors)].join("\n")}` : "\nNo console or page errors.");
process.exitCode = results.some((r) => r.startsWith("FAIL")) ? 1 : 0;
