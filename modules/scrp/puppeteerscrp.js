const puppeteer = require("puppeteer-extra");
const stealth = require("puppeteer-extra-plugin-stealth");
const pluginProxy = require("puppeteer-extra-plugin-proxy");

const options = {
  headless: false,
  ignoreHTTPSErrors: true,
  args: [
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--disable-sync",
    "--ignore-certificate-errors",
    "--lang=en-US,en;q=0.9",
  ],
  defaultViewport: { width: 1366, height: 768 },
};

// Function that uses Puppeteer to return the html from the url and creates the object {status: true/false , pageHtml: html/errmsg}
const getHTML = async (urlStr, selector, proxy) => {
  console.log(proxy.ip, proxy.port);

  puppeteer.use(stealth());
  puppeteer.use(
    pluginProxy({
      address: proxy.ip,
      port: proxy.port,
    })
  );

  const browser = await puppeteer.launch(options);
  const context = await browser.createIncognitoBrowserContext();
  const page = await context.newPage();
  await page.setDefaultNavigationTimeout(0);
  await page.goto(urlStr, { timeout: 90000, waitUntil: "networkidle2" });

  const elSelector = await page.$(selector); // selector like '.feature-pg'
  // await page.waitForSelector(".feature-pg", { visible: true, timeout: 0 }); // alternative
  if (!elSelector) {
    return { status: false, pageHtml: `Error getting Html, ${selector} could not be found on page.` };
  }

  const pageContent = await page.content();

  await page.close();
  await browser.close();

  return { status: true, pageHtml: pageContent };
};

module.exports = getHTML;
