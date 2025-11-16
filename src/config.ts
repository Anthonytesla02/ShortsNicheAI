import { ViralCriteria } from './types';

export const config = {
  viralCriteria: {
    minViews: 50000,
    minEngagementRate: 0.05,
    maxHoursSincePost: 72,
    minHoursSincePost: 1
  } as ViralCriteria,
  
  maxTabs: 10,
  
  scrollSettings: {
    maxScrolls: 20,
    minDelay: 2000,
    maxDelay: 5000,
    scrollDistance: 600
  },
  
  humanBehavior: {
    minMouseMoveDelay: 100,
    maxMouseMoveDelay: 500,
    minTypingDelay: 50,
    maxTypingDelay: 150
  },
  
  nicheSettings: {
    minVideosPerNiche: 3,
    similarityThreshold: 0.3
  },
  
  outputDir: './output',
  
  geminiModel: 'gemini-1.5-flash-latest'
};
