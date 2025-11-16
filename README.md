# YouTube Shorts Niche Finder 🎯

An AI-powered automation tool that discovers viral YouTube Shorts niches using browser automation and Gemini AI.

## Features

- **Automated Discovery**: Launches YouTube Shorts in incognito mode and scrolls automatically
- **Viral Detection**: Identifies high-engagement videos based on views, likes, and velocity metrics
- **Smart Analysis**: Opens promising videos in multiple tabs (up to 10) for deeper analysis
- **AI Clustering**: Uses Gemini AI to group videos into meaningful niche clusters
- **Competitor Tracking**: Identifies top channels in each niche
- **Multi-Format Reports**: Exports findings as JSON, CSV, and Markdown

## How It Works

1. Opens YouTube Shorts in incognito browser
2. Scrolls through the feed with human-like behavior
3. Detects viral candidates based on:
   - Views (minimum 50,000)
   - Engagement rate (likes + comments / views > 5%)
   - Published within last 72 hours
4. Opens promising videos in new tabs (max 10)
5. Analyzes related videos from each opened video
6. Uses Gemini AI to cluster videos into niches
7. Identifies competitors and generates comprehensive reports

## Setup

### Prerequisites

- Node.js 18+ installed
- Gemini API key (get it from [Google AI Studio](https://aistudio.google.com/app/apikey))

### Installation

The dependencies are already installed in this Replit environment.

### Configuration

Your Gemini API key is already set in Replit Secrets. The system will automatically use it.

### Customization

Edit `src/config.ts` to adjust:

- **Viral criteria**: Minimum views, engagement rate, time window
- **Max tabs**: Number of concurrent browser tabs (default: 10)
- **Scroll settings**: Number of scrolls, delays, scroll distance
- **Niche settings**: Minimum videos per niche, similarity threshold

## Usage

Run the niche finder:

```bash
npm start
```

The tool will:
1. Launch a headless browser
2. Navigate to YouTube Shorts
3. Scroll and analyze videos
4. Generate reports in the `output/` directory

## Output

After completion, find your reports in the `output/` directory:

- `niche-report-[timestamp].json` - Complete data in JSON format
- `videos-[timestamp].csv` - All videos with metrics in CSV
- `niche-report-[timestamp].md` - Human-readable markdown report

## Report Contents

Each report includes:

### Summary
- Total videos analyzed
- Number of niches found
- Top recommended niche

### For Each Niche
- **Description**: What the niche is about
- **Why it's trending**: Analysis of viral factors
- **Metrics**: Total views, average engagement
- **Top videos**: Best performing shorts with full details
- **Competitors**: Channels dominating this niche
- **Recommended angle**: Unique approach to enter the niche

## Configuration Options

### Viral Criteria (src/config.ts)

```typescript
viralCriteria: {
  minViews: 50000,              // Minimum views to qualify
  minEngagementRate: 0.05,      // 5% engagement rate
  maxHoursSincePost: 72,        // Max 3 days old
  minHoursSincePost: 1          // At least 1 hour old
}
```

### Scroll Settings

```typescript
scrollSettings: {
  maxScrolls: 20,               // Maximum scroll iterations
  minDelay: 2000,               // Min delay between scrolls (ms)
  maxDelay: 5000,               // Max delay between scrolls (ms)
  scrollDistance: 600           // Pixels to scroll each time
}
```

## Architecture

- **src/index.ts** - Main entry point
- **src/orchestrator.ts** - Coordinates all modules
- **src/scraper/** - Browser automation and data extraction
  - `browserManager.ts` - Puppeteer browser control
  - `videoScraper.ts` - Video data extraction
- **src/ai/** - AI-powered analysis
  - `geminiClient.ts` - Niche clustering with Gemini
- **src/reports/** - Report generation
  - `reportGenerator.ts` - JSON, CSV, Markdown exports
- **src/utils/** - Helper functions
- **src/types.ts** - TypeScript interfaces
- **src/config.ts** - Configuration settings

## Bot Detection Avoidance

The tool includes several anti-detection measures:

- Randomized delays between actions
- Human-like mouse movements
- Random scroll intervals
- Incognito mode browsing
- User agent spoofing
- Webdriver property masking

## Troubleshooting

**Browser won't launch**: Make sure Puppeteer dependencies are installed (they're included in this environment)

**No videos found**: Try adjusting the viral criteria in `src/config.ts` to be less strict

**API errors**: Verify your GEMINI_API_KEY is set correctly in Replit Secrets

**Rate limiting**: Add longer delays in scroll settings to avoid YouTube rate limits

## Example Output

```
═══════════════════════════════════════════════════════
  YouTube Shorts Niche Finder - AI-Powered Discovery  
═══════════════════════════════════════════════════════

🚀 Starting YouTube Shorts Niche Finder...
Launching browser in incognito mode...
Browser launched successfully
Navigating to YouTube Shorts...

📜 Scrolling through Shorts feed...
Scroll 1/20
  ✨ Viral candidate found: "Amazing Life Hack..."
     Views: 125,000, Engagement: 7.5%

...

📊 Analysis complete! Found 15 videos
🤖 Clustering videos into niches with AI...
Found 3 niche clusters

✓ JSON report: ./output/niche-report-2024-...json
✓ CSV report: ./output/videos-2024-...csv
✓ Markdown report: ./output/niche-report-2024-...md

✅ Niche discovery completed successfully!
```

## License

ISC

## Notes

- This tool is for educational and research purposes
- Respect YouTube's Terms of Service
- Use reasonable delays to avoid overloading YouTube's servers
- The tool runs in headless mode for efficiency
