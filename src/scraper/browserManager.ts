import puppeteer, { Browser, Page, BrowserContext } from 'puppeteer';
import { exec } from 'child_process';
import { promisify } from 'util';
import { randomDelay } from '../utils/helpers';
import { config } from '../config';

const execAsync = promisify(exec);

export class BrowserManager {
  private browser: Browser | null = null;
  private pages: Page[] = [];
  private contexts: BrowserContext[] = [];

  async launch(): Promise<void> {
    console.log('Launching browser in incognito mode...');
    
    let executablePath = '';
    try {
      const { stdout } = await execAsync('which chromium');
      executablePath = stdout.trim();
      console.log(`Using Chromium at: ${executablePath}`);
    } catch (error) {
      console.log('Chromium not found in PATH, using default Puppeteer browser');
    }
    
    this.browser = await puppeteer.launch({
      headless: true,
      executablePath: executablePath || undefined,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
        '--window-size=1920,1080',
        '--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      ]
    });
    
    console.log('Browser launched successfully');
  }

  async createIncognitoPage(): Promise<Page> {
    if (!this.browser) {
      throw new Error('Browser not launched');
    }

    if (this.pages.length >= config.maxTabs) {
      await this.closeOldestContext();
    }

    const context = await this.browser.createBrowserContext();
    const page = await context.newPage();
    
    await page.setViewport({ width: 1920, height: 1080 });
    
    await page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'webdriver', {
        get: () => false,
      });
    });
    
    this.pages.push(page);
    this.contexts.push(context);
    return page;
  }

  async closeOldestContext(): Promise<void> {
    if (this.contexts.length > 0 && this.pages.length > 0) {
      const oldestContext = this.contexts.shift();
      this.pages.shift();
      
      if (oldestContext) {
        await oldestContext.close();
      }
    }
  }

  async humanMouseMove(page: Page): Promise<void> {
    const { minMouseMoveDelay, maxMouseMoveDelay } = config.humanBehavior;
    
    const x = Math.floor(Math.random() * 1920);
    const y = Math.floor(Math.random() * 1080);
    
    await page.mouse.move(x, y);
    await randomDelay(minMouseMoveDelay, maxMouseMoveDelay);
  }

  async humanScroll(page: Page): Promise<void> {
    const { scrollDistance } = config.scrollSettings;
    const { minDelay, maxDelay } = config.scrollSettings;
    
    await this.humanMouseMove(page);
    
    await page.evaluate(`(function() {
      window.scrollBy({
        top: ${scrollDistance},
        behavior: 'smooth'
      });
    })()`);
    
    await randomDelay(minDelay, maxDelay);
  }

  getPageCount(): number {
    return this.pages.length;
  }

  canOpenMoreTabs(): boolean {
    return this.pages.length < config.maxTabs;
  }

  async close(): Promise<void> {
    if (this.browser) {
      console.log('Closing browser...');
      
      for (const context of this.contexts) {
        await context.close();
      }
      
      await this.browser.close();
      this.browser = null;
      this.pages = [];
      this.contexts = [];
    }
  }
}
