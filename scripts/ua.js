import { chromium } from 'playwright-core';
import fs from 'fs';

/**
 * UA Scraper / Web Viewer - Refactored for CDP Bridge
 * Connects to the existing stable Chromium process on port 9222
 */

export async function ua(url) {
  console.error(`\x1b[31m[UA]\x1b[0m Connecting to remote browser at 127.0.0.1:9222...`);
  
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const defaultContext = browser.contexts()[0];
  const page = await defaultContext.pages()[0] || await defaultContext.newPage();

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    
    // Inject controller.js logic
    const controllerCode = fs.readFileSync('controller.js', 'utf8');
    await page.addInitScript(controllerCode);

    const status = 200; // CDP connection assumes browser is ready
    const title = await page.title();

    const data = await page.evaluate(() => {
      // You can now access window.controller directly
      return {
        text: document.body ? document.body.innerText : '',
        gui: window.controller ? window.controller.getGui() : 'Controller not loaded'
      };
    });

    // Save screenshot
    await page.screenshot({ path: 'ua.png', fullPage: false });

    const result = {
      url,
      status,
      title,
      text: data.text.slice(0, 1500).replace(/\n\s*\n/g, '\n'),
      gui: data.gui,
      timestamp: new Date().toISOString()
    };

    fs.writeFileSync('ua.json', JSON.stringify(result, null, 2));
    return result;

  } catch (err) {
    console.error(`\x1b[31m[UA Error]\x1b[0m ${err.message}`);
    return { url, error: err.message };
  }
  // Note: We do NOT close the browser here, as it's the host instance!
}

// CLI Mode
const url = process.argv[2] || 'file:///data/data/com.termux/files/home/clicker.html';
if (process.argv[1].endsWith('ua.js')) {
  ua(url).then(res => console.log(JSON.stringify(res, null, 2)));
}
