import { Page } from 'puppeteer';
import { ShortVideo } from '../types';
import { parseViews, parseTimeAgo, calculateEngagementRate, calculateVelocity, extractHashtags, extractKeywords } from '../utils/helpers';
import { randomDelay } from '../utils/helpers';

export class VideoScraper {
  async extractVideoData(page: Page): Promise<ShortVideo | null> {
    try {
      await randomDelay(1000, 2000);
      
      const videoData = await page.evaluate(() => {
        const getTextContent = (selector: string): string => {
          const element = document.querySelector(selector);
          return element?.textContent?.trim() || '';
        };

        const title = getTextContent('h2.title yt-formatted-string') || 
                      getTextContent('#title h2') ||
                      getTextContent('ytd-reel-player-overlay-renderer h2');
        
        const channel = getTextContent('#channel-name a') ||
                        getTextContent('ytd-channel-name a') ||
                        getTextContent('#text.ytd-channel-name');
        
        const viewsText = getTextContent('#info-text span:first-child') ||
                          getTextContent('.view-count');
        
        const likesButton = document.querySelector('like-button-view-model button');
        const likesText = likesButton?.getAttribute('aria-label') || '';
        
        const timeAgoText = getTextContent('#info-text span:nth-child(2)') ||
                            getTextContent('.ytd-reel-player-overlay-renderer time');
        
        const description = getTextContent('#description') ||
                            getTextContent('.ytd-reel-player-overlay-renderer #description-text');
        
        const audioElement = document.querySelector('a[href*="/hashtag/"]');
        const audioName = audioElement?.textContent?.trim() || '';
        
        const url = window.location.href;
        
        return {
          title,
          channel,
          viewsText,
          likesText,
          timeAgoText,
          description,
          audioName,
          url
        };
      });

      if (!videoData.title) {
        return null;
      }

      const views = parseViews(videoData.viewsText);
      const likesMatch = videoData.likesText.match(/[\d,]+/);
      const likes = likesMatch ? parseInt(likesMatch[0].replace(/,/g, '')) : 0;
      const hoursSincePost = parseTimeAgo(videoData.timeAgoText);
      
      const comments = 0;
      
      const engagementRate = calculateEngagementRate(likes, comments, views);
      const velocity = calculateVelocity(views, hoursSincePost);
      
      const hashtags = extractHashtags(videoData.description);
      const keywords = extractKeywords(videoData.title + ' ' + videoData.description);

      return {
        title: videoData.title,
        channel: videoData.channel,
        views,
        likes,
        comments,
        publishDate: videoData.timeAgoText,
        videoUrl: videoData.url,
        engagementRate,
        velocity,
        audioName: videoData.audioName,
        hashtags,
        descriptionKeywords: keywords
      };
    } catch (error) {
      console.error('Error extracting video data:', error);
      return null;
    }
  }

  async getRelatedVideos(page: Page): Promise<string[]> {
    try {
      await randomDelay(500, 1000);
      
      const urls = await page.evaluate(() => {
        const links: string[] = [];
        const relatedElements = document.querySelectorAll('a[href*="/shorts/"]');
        
        relatedElements.forEach((element) => {
          const href = (element as HTMLAnchorElement).href;
          if (href && !links.includes(href)) {
            links.push(href);
          }
        });
        
        return links.slice(0, 10);
      });
      
      return urls;
    } catch (error) {
      console.error('Error getting related videos:', error);
      return [];
    }
  }

  isViralCandidate(video: ShortVideo, criteria: any): boolean {
    const hoursSincePost = parseTimeAgo(video.publishDate);
    
    const isRecentEnough = hoursSincePost >= criteria.minHoursSincePost && 
                          hoursSincePost <= criteria.maxHoursSincePost;
    const hasEnoughViews = video.views >= criteria.minViews;
    const hasGoodEngagement = video.engagementRate >= criteria.minEngagementRate;
    
    return isRecentEnough && (hasEnoughViews || hasGoodEngagement);
  }
}
