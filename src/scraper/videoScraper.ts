import { Page } from 'puppeteer';
import { ShortVideo } from '../types';
import { parseViews, parseTimeAgo, calculateEngagementRate, calculateVelocity, extractHashtags, extractKeywords } from '../utils/helpers';
import { randomDelay } from '../utils/helpers';

export class VideoScraper {
  async extractVideoData(page: Page): Promise<ShortVideo | null> {
    try {
      await randomDelay(1000, 2000);
      
      const videoData: any = await page.evaluate(`(function() {
        function getText(selector) {
          var element = document.querySelector(selector);
          return element && element.textContent ? element.textContent.trim() : '';
        }

        var title = getText('h2.title yt-formatted-string') || 
                      getText('#title h2') ||
                      getText('ytd-reel-player-overlay-renderer h2');
        
        var channel = getText('#channel-name a') ||
                        getText('ytd-channel-name a') ||
                        getText('#text.ytd-channel-name');
        
        var viewsText = getText('#info-text span:first-child') ||
                          getText('.view-count');
        
        var likesButton = document.querySelector('like-button-view-model button');
        var likesText = likesButton ? (likesButton.getAttribute('aria-label') || '') : '';
        
        var timeAgoText = getText('#info-text span:nth-child(2)') ||
                            getText('.ytd-reel-player-overlay-renderer time');
        
        var description = getText('#description') ||
                            getText('.ytd-reel-player-overlay-renderer #description-text');
        
        var audioElement = document.querySelector('a[href*="/hashtag/"]');
        var audioName = audioElement && audioElement.textContent ? audioElement.textContent.trim() : '';
        
        var url = window.location.href;
        
        return {
          title: title,
          channel: channel,
          viewsText: viewsText,
          likesText: likesText,
          timeAgoText: timeAgoText,
          description: description,
          audioName: audioName,
          url: url
        };
      })()`);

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
      
      const urls: string[] = await page.evaluate(`(function() {
        var links = [];
        var relatedElements = document.querySelectorAll('a[href*="/shorts/"]');
        
        relatedElements.forEach(function(element) {
          var href = element.href;
          if (href && links.indexOf(href) === -1) {
            links.push(href);
          }
        });
        
        return links.slice(0, 10);
      })()`);
      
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
