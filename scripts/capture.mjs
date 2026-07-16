import { createServer } from "node:http";
import { mkdir, readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

// The managed workspace runs as uid 0 but intentionally disallows chown.
// tar-fs only attempts archive ownership restoration for uid 0, so Chromium's
// temporary bundle is unpacked under an unprivileged capture identity.
Object.defineProperty(process, "getuid", {
  configurable: true,
  value: () => 1000,
});
const { default: chromium } = await import("@sparticuz/chromium");

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const distRoot = join(projectRoot, "dist");
const outputRoot = join(projectRoot, "screenshots");
const siteBase = "/before-bar-one";

await mkdir(outputRoot, { recursive: true });

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

const server = createServer(async (request, response) => {
  try {
    const pathname = new URL(request.url ?? "/", "http://localhost").pathname;
    const unbasedPath = pathname.startsWith(`${siteBase}/`)
      ? pathname.slice(siteBase.length)
      : pathname;
    const requested = unbasedPath === "/" ? "/index.html" : unbasedPath;
    const safePath = normalize(requested).replace(/^([/\\])+/, "");
    let filePath = join(distRoot, safePath);

    try {
      const fileStat = await stat(filePath);
      if (fileStat.isDirectory()) filePath = join(filePath, "index.html");
    } catch {
      filePath = join(distRoot, "index.html");
    }

    const body = await readFile(filePath);
    response.writeHead(200, {
      "content-type": mimeTypes[extname(filePath)] ?? "application/octet-stream",
    });
    response.end(body);
  } catch (error) {
    response.writeHead(500, { "content-type": "text/plain" });
    response.end(error instanceof Error ? error.message : "Unknown server error");
  }
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const address = server.address();
if (!address || typeof address === "string") throw new Error("Unable to start capture server");

const browser = await puppeteer.launch({
  args: chromium.args,
  executablePath: await chromium.executablePath(),
  headless: true,
});

const consoleErrors = [];

try {
  const page = await browser.newPage();
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => consoleErrors.push(error.message));

  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(`http://127.0.0.1:${address.port}${siteBase}/`, {
    waitUntil: "networkidle0",
  });
  await page.screenshot({ path: join(outputRoot, "01-ready-desktop.png"), fullPage: true });

  await page.click("button.primary-action");
  await new Promise((resolve) => setTimeout(resolve, 1750));
  await page.screenshot({ path: join(outputRoot, "02-mismatch-desktop.png"), fullPage: true });

  const slider = await page.$('input[type="range"]');
  if (!slider) throw new Error("Edition lever was not rendered after mismatch detection");
  const sliderBox = await slider.boundingBox();
  if (!sliderBox) throw new Error("Edition lever has no interactive bounds");
  const sliderY = sliderBox.y + sliderBox.height / 2;
  await page.mouse.move(sliderBox.x + 8, sliderY);
  await page.mouse.down();
  await page.mouse.move(sliderBox.x + sliderBox.width - 8, sliderY, { steps: 14 });
  await new Promise((resolve) => setTimeout(resolve, 180));
  await page.screenshot({ path: join(outputRoot, "03-switching-desktop.png"), fullPage: true });
  await page.mouse.up();
  await new Promise((resolve) => setTimeout(resolve, 2250));
  await page.screenshot({ path: join(outputRoot, "04-aligned-desktop.png"), fullPage: true });

  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
  await page.goto(`http://127.0.0.1:${address.port}${siteBase}/`, {
    waitUntil: "networkidle0",
  });
  await page.click("button.primary-action");
  await new Promise((resolve) => setTimeout(resolve, 2350));
  await page.screenshot({ path: join(outputRoot, "05-mismatch-mobile.png"), fullPage: false });

  if (consoleErrors.length > 0) {
    throw new Error(`Browser console errors:\n${consoleErrors.join("\n")}`);
  }

  process.stdout.write(
    [
      "Captured 5 states with no browser console errors:",
      "screenshots/01-ready-desktop.png",
      "screenshots/02-mismatch-desktop.png",
      "screenshots/03-switching-desktop.png",
      "screenshots/04-aligned-desktop.png",
      "screenshots/05-mismatch-mobile.png",
    ].join("\n") + "\n",
  );
} finally {
  await browser.close();
  server.close();
}
