import { WandSparkles } from 'lucide-react';

type Props = {
  size?: number;
  className?: string;
};

/** Lucide `wand-sparkles` (ISC). https://lucide.dev/icons/wand-sparkles */
export function WandSparklesIcon({ size = 20, className }: Props) {
  return (
    <WandSparkles
      size={size}
      strokeWidth={1.75}
      className={className}
      aria-hidden
    />
  );
}