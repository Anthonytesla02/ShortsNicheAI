import { ShortVideo } from './types';
import { GeminiClient } from './ai/geminiClient';
import { ReportGenerator } from './reports/reportGenerator';

const mockVideos: ShortVideo[] = [
  {
    title: "10 Productivity Hacks That Changed My Life",
    channel: "ProductivityPro",
    views: 125000,
    likes: 8500,
    comments: 450,
    publishDate: "2 days ago",
    videoUrl: "https://youtube.com/shorts/mock1",
    engagementRate: 0.072,
    velocity: 2604,
    audioName: "Motivational Beat",
    hashtags: ["#productivity", "#lifehacks", "#motivation"],
    descriptionKeywords: ["productivity", "hacks", "life", "changed", "morning", "routine"]
  },
  {
    title: "My Morning Routine for Maximum Productivity",
    channel: "SuccessDaily",
    views: 95000,
    likes: 6200,
    comments: 380,
    publishDate: "1 day ago",
    videoUrl: "https://youtube.com/shorts/mock2",
    engagementRate: 0.069,
    velocity: 3958,
    audioName: "Morning Vibes",
    hashtags: ["#morningroutine", "#productivity", "#success"],
    descriptionKeywords: ["morning", "routine", "productivity", "success", "habits"]
  },
  {
    title: "Time Management Tips for Busy People",
    channel: "ProductivityPro",
    views: 110000,
    likes: 7100,
    comments: 420,
    publishDate: "3 days ago",
    videoUrl: "https://youtube.com/shorts/mock3",
    engagementRate: 0.068,
    velocity: 1527,
    audioName: "Focus Music",
    hashtags: ["#timemanagement", "#productivity", "#busy"],
    descriptionKeywords: ["time", "management", "busy", "people", "tips", "productivity"]
  },
  {
    title: "Easy Healthy Meal Prep for Beginners",
    channel: "FitKitchen",
    views: 180000,
    likes: 12000,
    comments: 650,
    publishDate: "1 day ago",
    videoUrl: "https://youtube.com/shorts/mock4",
    engagementRate: 0.070,
    velocity: 7500,
    audioName: "Cooking Beat",
    hashtags: ["#mealprep", "#healthy", "#fitness"],
    descriptionKeywords: ["meal", "prep", "healthy", "easy", "beginners", "fitness"]
  },
  {
    title: "5-Minute Meal Prep Recipes That Save Time",
    channel: "QuickMeals",
    views: 145000,
    likes: 9800,
    comments: 520,
    publishDate: "2 days ago",
    videoUrl: "https://youtube.com/shorts/mock5",
    engagementRate: 0.071,
    velocity: 3020,
    audioName: "Fast Cooking",
    hashtags: ["#mealprep", "#quickmeals", "#timesaving"],
    descriptionKeywords: ["minute", "meal", "prep", "recipes", "save", "time"]
  },
  {
    title: "Best Meal Prep Containers for the Week",
    channel: "FitKitchen",
    views: 92000,
    likes: 5900,
    comments: 310,
    publishDate: "3 days ago",
    videoUrl: "https://youtube.com/shorts/mock6",
    engagementRate: 0.067,
    velocity: 1277,
    audioName: "Organization Music",
    hashtags: ["#mealprep", "#organization", "#kitchen"],
    descriptionKeywords: ["meal", "prep", "containers", "week", "best", "organization"]
  },
  {
    title: "iPhone Hidden Features You Didn't Know",
    channel: "TechTips101",
    views: 220000,
    likes: 15000,
    comments: 890,
    publishDate: "1 day ago",
    videoUrl: "https://youtube.com/shorts/mock7",
    engagementRate: 0.072,
    velocity: 9166,
    audioName: "Tech Beat",
    hashtags: ["#iphone", "#techtips", "#apple"],
    descriptionKeywords: ["iphone", "hidden", "features", "tips", "tricks", "apple"]
  },
  {
    title: "Android vs iPhone: Which is Better in 2024?",
    channel: "TechReviews",
    views: 165000,
    likes: 10500,
    comments: 1200,
    publishDate: "2 days ago",
    videoUrl: "https://youtube.com/shorts/mock8",
    engagementRate: 0.071,
    velocity: 3437,
    audioName: "Comparison Music",
    hashtags: ["#android", "#iphone", "#techreview"],
    descriptionKeywords: ["android", "iphone", "better", "comparison", "review", "tech"]
  },
  {
    title: "Top 10 Tech Gadgets Under $50",
    channel: "BudgetTech",
    views: 135000,
    likes: 8700,
    comments: 480,
    publishDate: "3 days ago",
    videoUrl: "https://youtube.com/shorts/mock9",
    engagementRate: 0.068,
    velocity: 1875,
    audioName: "Shopping Beat",
    hashtags: ["#techgadgets", "#budget", "#shopping"],
    descriptionKeywords: ["tech", "gadgets", "budget", "cheap", "affordable", "shopping"]
  }
];

async function runDemo() {
  console.log('═══════════════════════════════════════════════════════');
  console.log('  YouTube Shorts Niche Finder - DEMO MODE              ');
  console.log('═══════════════════════════════════════════════════════\n');

  const geminiApiKey = process.env.GEMINI_API_KEY;
  
  if (!geminiApiKey) {
    console.error('❌ Error: GEMINI_API_KEY environment variable is not set');
    process.exit(1);
  }

  console.log('📊 Analyzing 9 sample viral YouTube Shorts...\n');
  
  const geminiClient = new GeminiClient(geminiApiKey);
  const reportGenerator = new ReportGenerator();

  console.log('🤖 Clustering videos into niches with AI...');
  const niches = await geminiClient.clusterVideos(mockVideos);
  console.log(`Found ${niches.length} niche clusters\n`);

  const report = {
    summary: {
      totalVideosAnalyzed: mockVideos.length,
      totalNichesFound: niches.length,
      topNiche: niches.length > 0 
        ? niches.sort((a, b) => b.totalViews - a.totalViews)[0].name
        : 'N/A',
      analysisDate: new Date().toISOString()
    },
    niches
  };

  console.log('📝 Generating reports...');
  await reportGenerator.generateReports(report);

  console.log('\n✅ Demo completed! Check the output/ directory for reports.');
  console.log('\nNote: This demo uses sample data. To run with real YouTube data,');
  console.log('use "npm start" instead of "npm run demo"');
}

runDemo().catch(console.error);
