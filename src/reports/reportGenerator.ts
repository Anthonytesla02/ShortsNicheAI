import * as fs from 'fs';
import * as path from 'path';
import { createObjectCsvWriter } from 'csv-writer';
import { NicheReport, ShortVideo } from '../types';
import { config } from '../config';
import { sanitizeFilename } from '../utils/helpers';

export class ReportGenerator {
  private outputDir: string;

  constructor() {
    this.outputDir = config.outputDir;
    this.ensureOutputDir();
  }

  private ensureOutputDir(): void {
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  async generateReports(report: NicheReport): Promise<void> {
    console.log('Generating reports...');
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    await this.generateJSON(report, timestamp);
    await this.generateCSV(report, timestamp);
    await this.generateMarkdown(report, timestamp);
    
    console.log(`Reports generated in ${this.outputDir}/`);
  }

  private async generateJSON(report: NicheReport, timestamp: string): Promise<void> {
    const filename = path.join(this.outputDir, `niche-report-${timestamp}.json`);
    fs.writeFileSync(filename, JSON.stringify(report, null, 2));
    console.log(`✓ JSON report: ${filename}`);
  }

  private async generateCSV(report: NicheReport, timestamp: string): Promise<void> {
    const filename = path.join(this.outputDir, `videos-${timestamp}.csv`);
    
    const allVideos: any[] = [];
    report.niches.forEach(niche => {
      niche.videos.forEach(video => {
        allVideos.push({
          niche: niche.name,
          title: video.title,
          channel: video.channel,
          views: video.views,
          likes: video.likes,
          comments: video.comments,
          publishDate: video.publishDate,
          engagementRate: (video.engagementRate * 100).toFixed(2) + '%',
          velocity: Math.round(video.velocity),
          videoUrl: video.videoUrl,
          hashtags: video.hashtags.join(', '),
          audioName: video.audioName
        });
      });
    });

    const csvWriter = createObjectCsvWriter({
      path: filename,
      header: [
        { id: 'niche', title: 'Niche' },
        { id: 'title', title: 'Title' },
        { id: 'channel', title: 'Channel' },
        { id: 'views', title: 'Views' },
        { id: 'likes', title: 'Likes' },
        { id: 'comments', title: 'Comments' },
        { id: 'publishDate', title: 'Published' },
        { id: 'engagementRate', title: 'Engagement Rate' },
        { id: 'velocity', title: 'Views/Hour' },
        { id: 'videoUrl', title: 'URL' },
        { id: 'hashtags', title: 'Hashtags' },
        { id: 'audioName', title: 'Audio' }
      ]
    });

    await csvWriter.writeRecords(allVideos);
    console.log(`✓ CSV report: ${filename}`);
  }

  private async generateMarkdown(report: NicheReport, timestamp: string): Promise<void> {
    const filename = path.join(this.outputDir, `niche-report-${timestamp}.md`);
    
    let markdown = `# YouTube Shorts Niche Report\n\n`;
    markdown += `**Generated:** ${report.summary.analysisDate}\n\n`;
    markdown += `---\n\n`;
    
    markdown += `## Summary\n\n`;
    markdown += `- **Total Videos Analyzed:** ${report.summary.totalVideosAnalyzed}\n`;
    markdown += `- **Niches Discovered:** ${report.summary.totalNichesFound}\n`;
    markdown += `- **Top Niche:** ${report.summary.topNiche}\n\n`;
    markdown += `---\n\n`;
    
    report.niches.forEach((niche, index) => {
      markdown += `## ${index + 1}. ${niche.name}\n\n`;
      markdown += `**Description:** ${niche.description}\n\n`;
      markdown += `**Why It's Trending:** ${niche.whyTrending}\n\n`;
      markdown += `**Recommended Angle:** ${niche.recommendedAngle}\n\n`;
      
      markdown += `### Metrics\n\n`;
      markdown += `- Total Videos: ${niche.videos.length}\n`;
      markdown += `- Total Views: ${niche.totalViews.toLocaleString()}\n`;
      markdown += `- Avg Engagement Rate: ${(niche.avgEngagement * 100).toFixed(2)}%\n\n`;
      
      if (niche.competitors.length > 0) {
        markdown += `### Top Competitors\n\n`;
        niche.competitors.forEach((comp, i) => {
          markdown += `${i + 1}. **${comp.channelName}**\n`;
          markdown += `   - Videos in cluster: ${comp.videoCount}\n`;
          markdown += `   - Avg engagement: ${(comp.avgEngagement * 100).toFixed(2)}%\n\n`;
        });
      }
      
      markdown += `### Top Videos\n\n`;
      const topVideos = niche.videos
        .sort((a, b) => b.views - a.views)
        .slice(0, 5);
      
      topVideos.forEach((video, i) => {
        markdown += `${i + 1}. **${video.title}**\n`;
        markdown += `   - Channel: ${video.channel}\n`;
        markdown += `   - Views: ${video.views.toLocaleString()}\n`;
        markdown += `   - Likes: ${video.likes.toLocaleString()}\n`;
        markdown += `   - Engagement: ${(video.engagementRate * 100).toFixed(2)}%\n`;
        markdown += `   - Published: ${video.publishDate}\n`;
        markdown += `   - URL: ${video.videoUrl}\n\n`;
      });
      
      markdown += `---\n\n`;
    });

    fs.writeFileSync(filename, markdown);
    console.log(`✓ Markdown report: ${filename}`);
  }
}
