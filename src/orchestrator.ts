import { Page } from 'puppeteer';
import { BrowserManager } from './scraper/browserManager';
import { VideoScraper } from './scraper/videoScraper';
import { GeminiClient } from './ai/geminiClient';
import { ReportGenerator } from './reports/reportGenerator';
import { ShortVideo, NicheReport } from './types';
import { config } from './config';
import { randomDelay } from './utils/helpers';

export class NicheFinderOrchestrator {
  private browserManager: BrowserManager;
  private videoScraper: VideoScraper;
  private geminiClient: GeminiClient;
  private reportGenerator: ReportGenerator;
  private discoveredVideos: ShortVideo[] = [];
  private processedUrls: Set<string> = new Set();

  constructor(geminiApiKey: string) {
    this.browserManager = new BrowserManager();
    this.videoScraper = new VideoScraper();
    this.geminiClient = new GeminiClient(geminiApiKey);
    this.reportGenerator = new ReportGenerator();
  }

  async run(): Promise<void> {
    console.log('🚀 Starting YouTube Shorts Niche Finder...\n');
    
    try {
      await this.browserManager.launch();
      
      const mainPage = await this.browserManager.createIncognitoPage();
      console.log('Navigating to YouTube Shorts...');
      await mainPage.goto('https://www.youtube.com/shorts', { 
        waitUntil: 'networkidle2',
        timeout: 60000 
      });
      
      await randomDelay(3000, 5000);
      
      await this.scrollAndDiscoverVideos(mainPage);
      
      await this.analyzeRelatedVideos();
      
      console.log(`\n📊 Analysis complete! Found ${this.discoveredVideos.length} videos`);
      
      const report = await this.generateReport();
      
      await this.reportGenerator.generateReports(report);
      
      console.log('\n✅ Niche discovery completed successfully!');
      
    } catch (error) {
      console.error('❌ Error during niche discovery:', error);
      throw error;
    } finally {
      await this.browserManager.close();
    }
  }

  private async scrollAndDiscoverVideos(page: Page): Promise<void> {
    console.log('\n📜 Scrolling through Shorts feed...');
    
    const { maxScrolls } = config.scrollSettings;
    let viralCount = 0;

    for (let i = 0; i < maxScrolls; i++) {
      console.log(`Scroll ${i + 1}/${maxScrolls}`);
      
      const currentUrl = page.url();
      
      if (!this.processedUrls.has(currentUrl)) {
        const videoData = await this.videoScraper.extractVideoData(page);
        
        if (videoData) {
          this.processedUrls.add(currentUrl);
          
          const isViral = this.videoScraper.isViralCandidate(videoData, config.viralCriteria);
          
          if (isViral) {
            console.log(`  ✨ Viral candidate found: "${videoData.title.substring(0, 50)}..."`);
            console.log(`     Views: ${videoData.views.toLocaleString()}, Engagement: ${(videoData.engagementRate * 100).toFixed(2)}%`);
            
            this.discoveredVideos.push(videoData);
            viralCount++;
            
            if (this.browserManager.canOpenMoreTabs() && viralCount <= 5) {
              await this.openVideoInNewTab(videoData.videoUrl);
            }
          }
        }
      }
      
      await this.browserManager.humanScroll(page);
      
      if (viralCount >= 10) {
        console.log('  Reached limit of viral videos, stopping scroll');
        break;
      }
    }
    
    console.log(`\nFound ${viralCount} viral candidates during initial scroll`);
  }

  private async openVideoInNewTab(url: string): Promise<void> {
    try {
      const newPage = await this.browserManager.createIncognitoPage();
      console.log(`  Opening in new tab: ${url}`);
      
      await newPage.goto(url, { 
        waitUntil: 'networkidle2',
        timeout: 30000 
      });
      
      await randomDelay(2000, 3000);
      
    } catch (error) {
      console.error(`  Error opening tab: ${error}`);
    }
  }

  private async analyzeRelatedVideos(): Promise<void> {
    console.log('\n🔍 Analyzing related videos from opened tabs...');
    
    const tabCount = this.browserManager.getPageCount();
    console.log(`Processing ${tabCount} tabs`);
    
  }

  private async generateReport(): Promise<NicheReport> {
    console.log('\n🤖 Clustering videos into niches with AI...');
    
    const niches = await this.geminiClient.clusterVideos(this.discoveredVideos);
    
    console.log(`Found ${niches.length} niche clusters`);
    
    const topNiche = niches.length > 0 
      ? niches.sort((a, b) => b.totalViews - a.totalViews)[0].name
      : 'N/A';

    return {
      summary: {
        totalVideosAnalyzed: this.discoveredVideos.length,
        totalNichesFound: niches.length,
        topNiche,
        analysisDate: new Date().toISOString()
      },
      niches
    };
  }
}
