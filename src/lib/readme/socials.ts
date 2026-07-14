// Logo slugs are Simple Icons identifiers, verified against shields.io's badge
// endpoint directly (a slug that shields doesn't recognize silently renders a
// plain badge with no icon, so each of these was checked to actually embed a
// logo). LinkedIn and a plain "Website" link have no `logo` — LinkedIn's icon
// was pulled from Simple Icons at their request and shields.io no longer
// renders it under any known slug; those two still work as plain colored
// badges, just without a glyph.
export interface SocialPlatform {
  id: string;
  label: string;
  logo?: string;
  color: string;
  placeholder: string;
  urlTemplate?: (handle: string) => string;
}

export const SOCIAL_PLATFORMS: SocialPlatform[] = [
  { id: 'github', label: 'GitHub', logo: 'github', color: '181717', placeholder: 'your-username', urlTemplate: (h) => `https://github.com/${h}` },
  { id: 'linkedin', label: 'LinkedIn', color: '0077B5', placeholder: 'your-profile-id', urlTemplate: (h) => `https://linkedin.com/in/${h}` },
  { id: 'x', label: 'X (Twitter)', logo: 'x', color: '000000', placeholder: 'your-handle', urlTemplate: (h) => `https://x.com/${h}` },
  { id: 'instagram', label: 'Instagram', logo: 'instagram', color: 'FF0069', placeholder: 'your-handle', urlTemplate: (h) => `https://instagram.com/${h}` },
  { id: 'youtube', label: 'YouTube', logo: 'youtube', color: 'FF0000', placeholder: 'channel handle', urlTemplate: (h) => `https://youtube.com/@${h}` },
  { id: 'twitch', label: 'Twitch', logo: 'twitch', color: '9146FF', placeholder: 'your-username', urlTemplate: (h) => `https://twitch.tv/${h}` },
  { id: 'discord', label: 'Discord', logo: 'discord', color: '5865F2', placeholder: 'invite code or full URL', urlTemplate: (h) => `https://discord.gg/${h}` },
  { id: 'devto', label: 'Dev.to', logo: 'devdotto', color: '0A0A0A', placeholder: 'your-username', urlTemplate: (h) => `https://dev.to/${h}` },
  { id: 'mastodon', label: 'Mastodon', logo: 'mastodon', color: '6364FF', placeholder: 'full profile URL' },
  { id: 'reddit', label: 'Reddit', logo: 'reddit', color: 'FF4500', placeholder: 'your-username', urlTemplate: (h) => `https://reddit.com/u/${h}` },
  { id: 'tiktok', label: 'TikTok', logo: 'tiktok', color: '000000', placeholder: 'your-handle', urlTemplate: (h) => `https://tiktok.com/@${h}` },
  { id: 'facebook', label: 'Facebook', logo: 'facebook', color: '0866FF', placeholder: 'your-username', urlTemplate: (h) => `https://facebook.com/${h}` },
  { id: 'telegram', label: 'Telegram', logo: 'telegram', color: '26A5E4', placeholder: 'your-username', urlTemplate: (h) => `https://t.me/${h}` },
  { id: 'medium', label: 'Medium', logo: 'medium', color: '000000', placeholder: 'your-username', urlTemplate: (h) => `https://medium.com/@${h}` },
  { id: 'stackoverflow', label: 'Stack Overflow', logo: 'stackoverflow', color: 'F58025', placeholder: 'full profile URL' },
  { id: 'email', label: 'Email', logo: 'gmail', color: 'EA4335', placeholder: 'you@example.com', urlTemplate: (h) => `mailto:${h}` },
  { id: 'threads', label: 'Threads', logo: 'threads', color: '000000', placeholder: 'your-handle', urlTemplate: (h) => `https://threads.net/@${h}` },
  { id: 'bluesky', label: 'Bluesky', logo: 'bluesky', color: '1185FE', placeholder: 'handle.bsky.social', urlTemplate: (h) => `https://bsky.app/profile/${h}` },
  { id: 'website', label: 'Website / Portfolio', color: '5A8EF0', placeholder: 'full URL' },
];

export function getSocialPlatform(id: string): SocialPlatform | undefined {
  return SOCIAL_PLATFORMS.find((p) => p.id === id);
}

export function resolveSocialUrl(platform: SocialPlatform, rawValue: string): string {
  const value = rawValue.trim();
  if (!value) return '';
  if (/^https?:\/\//i.test(value) || value.startsWith('mailto:')) return value;
  return platform.urlTemplate ? platform.urlTemplate(value.replace(/^@/, '')) : value;
}

export function socialBadgeUrl(platform: SocialPlatform, style: string): string {
  const encode = (s: string) => s.trim().replace(/-/g, '--').replace(/\s+/g, '_');
  const params = new URLSearchParams({ style, logoColor: 'white' });
  if (platform.logo) params.set('logo', platform.logo);
  return `https://img.shields.io/badge/${encode(platform.label)}-${platform.color}?${params.toString()}`;
}

export interface SocialEntry {
  platformId: string;
  value: string;
}

export function encodeSocialEntries(entries: SocialEntry[]): string {
  return entries
    .filter((e) => e.value.trim())
    .map((e) => `${e.platformId}:${encodeURIComponent(e.value.trim())}`)
    .join(',');
}

export function decodeSocialEntries(raw: string): SocialEntry[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((pair) => {
      const idx = pair.indexOf(':');
      if (idx === -1) return null;
      return { platformId: pair.slice(0, idx), value: decodeURIComponent(pair.slice(idx + 1)) };
    })
    .filter((e): e is SocialEntry => e !== null);
}
