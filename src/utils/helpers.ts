export function randomDelay(min: number, max: number): Promise<void> {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, delay));
}

export function parseViews(viewsText: string): number {
  if (!viewsText) return 0;
  
  const text = viewsText.toLowerCase().replace(/,/g, '');
  const match = text.match(/([\d.]+)\s*([kmb])?/);
  
  if (!match) return 0;
  
  const num = parseFloat(match[1]);
  const suffix = match[2];
  
  if (suffix === 'k') return Math.floor(num * 1000);
  if (suffix === 'm') return Math.floor(num * 1000000);
  if (suffix === 'b') return Math.floor(num * 1000000000);
  
  return Math.floor(num);
}

export function parseTimeAgo(timeText: string): number {
  if (!timeText) return 999;
  
  const text = timeText.toLowerCase();
  const match = text.match(/(\d+)\s*(second|minute|hour|day|week|month|year)/);
  
  if (!match) return 999;
  
  const num = parseInt(match[1]);
  const unit = match[2];
  
  switch (unit) {
    case 'second': return num / 3600;
    case 'minute': return num / 60;
    case 'hour': return num;
    case 'day': return num * 24;
    case 'week': return num * 24 * 7;
    case 'month': return num * 24 * 30;
    case 'year': return num * 24 * 365;
    default: return 999;
  }
}

export function calculateEngagementRate(likes: number, comments: number, views: number): number {
  if (views === 0) return 0;
  return (likes + comments) / views;
}

export function calculateVelocity(views: number, hoursSincePost: number): number {
  if (hoursSincePost === 0) return 0;
  return views / hoursSincePost;
}

export function extractHashtags(text: string): string[] {
  if (!text) return [];
  const matches = text.match(/#[\w]+/g);
  return matches ? matches.map(tag => tag.toLowerCase()) : [];
}

export function extractKeywords(text: string): string[] {
  if (!text) return [];
  
  const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'be', 'this', 'that', 'it', 'i', 'you', 'we', 'they']);
  
  const words = text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2 && !stopWords.has(word));
  
  return [...new Set(words)];
}

export function sanitizeFilename(name: string): string {
  return name.replace(/[^a-z0-9_-]/gi, '_').toLowerCase();
}
