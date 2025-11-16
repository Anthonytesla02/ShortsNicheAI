import { GoogleGenerativeAI } from '@google/generative-ai';
import { ShortVideo, NicheCluster, CompetitorInfo } from '../types';
import { config } from '../config';

export class GeminiClient {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor(apiKey: string) {
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'models/' + config.geminiModel });
  }

  async clusterVideos(videos: ShortVideo[]): Promise<NicheCluster[]> {
    console.log(`Clustering ${videos.length} videos into niches...`);
    
    if (videos.length === 0) {
      return [];
    }

    const videoSummaries = videos.map((v, i) => ({
      id: i,
      title: v.title,
      channel: v.channel,
      views: v.views,
      likes: v.likes,
      engagementRate: v.engagementRate,
      hashtags: v.hashtags,
      keywords: v.descriptionKeywords.slice(0, 5)
    }));

    const prompt = `Analyze these YouTube Shorts videos and cluster them into niches based on similar topics, themes, keywords, and patterns.

Videos:
${JSON.stringify(videoSummaries, null, 2)}

Instructions:
1. Group videos with similar content, topics, or themes together
2. Create at least 1 niche cluster, but only if there are 3+ related videos
3. Each niche should have a clear theme or topic
4. Provide a descriptive name for each niche
5. Explain why this niche is trending
6. Suggest a unique angle someone could take to enter this niche

Return a JSON array of niche clusters in this EXACT format:
[
  {
    "name": "Niche name",
    "description": "Brief description of what this niche is about",
    "whyTrending": "Explanation of why this content is getting views",
    "videoIds": [0, 1, 5],
    "recommendedAngle": "A unique approach to stand out in this niche"
  }
]

Only return the JSON array, no other text.`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        console.log('No JSON found in response, creating default cluster');
        return this.createDefaultClusters(videos);
      }

      const clusters = JSON.parse(jsonMatch[0]);
      
      return clusters.map((cluster: any) => {
        const clusterVideos = cluster.videoIds.map((id: number) => videos[id]).filter(Boolean);
        const competitors = this.identifyCompetitors(clusterVideos);
        
        return {
          name: cluster.name,
          description: cluster.description,
          whyTrending: cluster.whyTrending,
          videos: clusterVideos,
          competitors,
          avgEngagement: this.calculateAvgEngagement(clusterVideos),
          totalViews: clusterVideos.reduce((sum: number, v: ShortVideo) => sum + v.views, 0),
          recommendedAngle: cluster.recommendedAngle
        };
      }).filter((cluster: NicheCluster) => cluster.videos.length >= config.nicheSettings.minVideosPerNiche);
      
    } catch (error) {
      console.error('Error clustering with Gemini:', error);
      return this.createDefaultClusters(videos);
    }
  }

  private createDefaultClusters(videos: ShortVideo[]): NicheCluster[] {
    const keywordGroups = new Map<string, ShortVideo[]>();
    
    videos.forEach(video => {
      const topKeywords = video.descriptionKeywords.slice(0, 3);
      topKeywords.forEach(keyword => {
        if (!keywordGroups.has(keyword)) {
          keywordGroups.set(keyword, []);
        }
        keywordGroups.get(keyword)!.push(video);
      });
    });

    const clusters: NicheCluster[] = [];
    keywordGroups.forEach((groupVideos, keyword) => {
      if (groupVideos.length >= config.nicheSettings.minVideosPerNiche) {
        clusters.push({
          name: `${keyword.charAt(0).toUpperCase() + keyword.slice(1)} Content`,
          description: `Videos focused on ${keyword}`,
          whyTrending: 'High engagement and viral potential',
          videos: groupVideos,
          competitors: this.identifyCompetitors(groupVideos),
          avgEngagement: this.calculateAvgEngagement(groupVideos),
          totalViews: groupVideos.reduce((sum, v) => sum + v.views, 0),
          recommendedAngle: `Create unique ${keyword} content with a fresh perspective`
        });
      }
    });

    return clusters.slice(0, 5);
  }

  private identifyCompetitors(videos: ShortVideo[]): CompetitorInfo[] {
    const channelStats = new Map<string, { count: number; totalEngagement: number }>();
    
    videos.forEach(video => {
      if (!channelStats.has(video.channel)) {
        channelStats.set(video.channel, { count: 0, totalEngagement: 0 });
      }
      const stats = channelStats.get(video.channel)!;
      stats.count++;
      stats.totalEngagement += video.engagementRate;
    });

    return Array.from(channelStats.entries())
      .map(([channel, stats]) => ({
        channelName: channel,
        videoCount: stats.count,
        avgEngagement: stats.totalEngagement / stats.count
      }))
      .sort((a, b) => b.videoCount - a.videoCount)
      .slice(0, 5);
  }

  private calculateAvgEngagement(videos: ShortVideo[]): number {
    if (videos.length === 0) return 0;
    const total = videos.reduce((sum, v) => sum + v.engagementRate, 0);
    return total / videos.length;
  }
}
