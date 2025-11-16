export interface ShortVideo {
  title: string;
  channel: string;
  views: number;
  likes: number;
  comments: number;
  publishDate: string;
  videoUrl: string;
  engagementRate: number;
  velocity: number;
  audioName: string;
  hashtags: string[];
  descriptionKeywords: string[];
}

export interface NicheCluster {
  name: string;
  description: string;
  whyTrending: string;
  videos: ShortVideo[];
  competitors: CompetitorInfo[];
  avgEngagement: number;
  totalViews: number;
  recommendedAngle: string;
}

export interface CompetitorInfo {
  channelName: string;
  videoCount: number;
  avgEngagement: number;
  subscriberCount?: number;
}

export interface NicheReport {
  summary: {
    totalVideosAnalyzed: number;
    totalNichesFound: number;
    topNiche: string;
    analysisDate: string;
  };
  niches: NicheCluster[];
}

export interface ViralCriteria {
  minViews: number;
  minEngagementRate: number;
  maxHoursSincePost: number;
  minHoursSincePost: number;
}
