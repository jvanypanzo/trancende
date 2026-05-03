import { cn } from '../../lib/utils';

interface MusicWavesProps {
  isPlaying: boolean;
  className?: string;
  barClassName?: string;
}

export function MusicWaves({ isPlaying, className, barClassName }: MusicWavesProps) {
  return (
    <div className={cn('flex items-end gap-[2px]', className)}>
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className={cn(
            'w-[3px] rounded-full bg-primary origin-bottom',
            isPlaying ? 'animate-music-wave' : 'h-[4px]',
            barClassName
          )}
          style={isPlaying ? { animationDelay: `${i * 0.18}s` } : undefined}
        />
      ))}
    </div>
  );
}
