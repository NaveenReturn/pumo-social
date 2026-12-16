import type { PlatformType } from '../types';
import { HintAbbr } from './HintAbbr';

export function PlatformBadge({
  platform,
  size = 'sm',
}: {
  platform: PlatformType;
  size?: 'xs' | 'sm';
}) {
  const styles: Record<PlatformType, { bg: string; label: string; dot: string; hint: string }> = {
    FACEBOOK: {
      bg: 'bg-[#1877F2]/10 text-[#1877F2] border-[#1877F2]/25',
      label: 'Facebook',
      dot: 'bg-[#1877F2]',
      hint: 'Facebook Pages (Meta Graph API) — supports text, link, single/multi-photo, and video posts.',
    },
    INSTAGRAM: {
      bg: 'bg-gradient-to-r from-pink-500/10 to-purple-500/10 text-pink-700 border-pink-200',
      label: 'Instagram',
      dot: 'bg-gradient-to-r from-pink-500 to-purple-600',
      hint: 'Instagram Professional Account (Business/Creator) — requires image or video media.',
    },
    LINKEDIN: {
      bg: 'bg-[#0A66C2]/10 text-[#0A66C2] border-[#0A66C2]/25',
      label: 'LinkedIn',
      dot: 'bg-[#0A66C2]',
      hint: 'LinkedIn Organization Page (Community Management API) — supports text, image, multi-image, and video.',
    },
  };

  const cfg = styles[platform] || styles.FACEBOOK;
  const pad = size === 'xs' ? 'px-2 py-0.5 text-[10.5px]' : 'px-2.5 py-0.5 text-xs';

  return (
    <HintAbbr title={cfg.hint}>
      <span className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${cfg.bg} ${pad}`}>
        <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
        {cfg.label}
      </span>
    </HintAbbr>
  );
}
