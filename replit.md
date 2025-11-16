# YouTube Shorts Niche Finder

## Project Overview

An AI-powered automation tool that discovers viral YouTube Shorts niches by:
- Automatically scrolling through YouTube Shorts in incognito mode
- Detecting viral candidates based on engagement metrics
- Using Gemini AI to cluster videos into niches
- Generating comprehensive reports with competitor analysis

## Recent Changes (November 16, 2025)

### Initial Project Setup
- Created TypeScript project structure with proper configuration
- Installed dependencies: Puppeteer, csv-writer, @google/generative-ai, TypeScript, tsx
- Set up Gemini API integration for AI-powered niche clustering
- Configured browser automation with anti-detection measures

### Project Architecture
- **src/index.ts**: Main entry point
- **src/orchestrator.ts**: Coordinates browser automation, scraping, and AI analysis
- **src/scraper/**: Browser control and video data extraction
- **src/ai/**: Gemini AI integration for niche clustering
- **src/reports/**: Multi-format report generation (JSON, CSV, Markdown)
- **src/utils/**: Helper functions for parsing and calculations
- **src/config.ts**: Centralized configuration

## User Preferences

None specified yet.

## Technical Stack

- **Runtime**: Node.js with TypeScript
- **Browser Automation**: Puppeteer (headless Chrome)
- **AI Model**: Google Gemini 1.5 Flash via @google/generative-ai
- **Data Export**: csv-writer for CSV generation
- **Execution**: tsx for TypeScript execution without compilation

## Key Features

1. **Automated YouTube Shorts Navigation**: Incognito browsing with human-like scrolling
2. **Viral Detection Logic**: Engagement rate, velocity, and view count analysis
3. **Multi-Tab Management**: Opens up to 10 promising videos for deeper analysis
4. **AI Clustering**: Groups videos into niches using Gemini AI
5. **Competitor Identification**: Tracks channels appearing frequently in niches
6. **Comprehensive Reporting**: JSON, CSV, and Markdown exports with full analytics

## Configuration

All settings are in `src/config.ts`:
- Viral criteria (views, engagement rate, time window)
- Browser behavior (scroll settings, delays)
- Tab limits
- Output directory
- Gemini model selection

## Environment Variables

- **GEMINI_API_KEY**: Google Gemini API key (stored in Replit Secrets)

## Running the Project

```bash
npm start
```

Output reports are generated in the `output/` directory.
