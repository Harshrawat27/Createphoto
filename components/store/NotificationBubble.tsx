import { cn } from '@/lib/utils';

// Recreates the TikTok inbox bubble from the proof screenshots.
export function NotificationBubble({
  comments,
  likes,
  followers,
  className,
  style,
}: {
  comments?: number;
  likes: number;
  followers: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={style}
      className={cn(
        'relative inline-flex items-center gap-3 rounded-2xl bg-alert px-4 py-2.5 text-white shadow-[0_10px_30px_-10px_rgba(254,44,85,0.7)]',
        className
      )}
    >
      {comments !== undefined && (
        <span className='flex items-center gap-1.5 font-semibold tabular-nums'>
          <CommentIcon /> {comments}
        </span>
      )}
      <span className='flex items-center gap-1.5 font-semibold tabular-nums'>
        <HeartIcon /> {likes}
      </span>
      <span className='flex items-center gap-1.5 font-semibold tabular-nums'>
        <PersonIcon /> {followers}
      </span>
      <span
        aria-hidden
        className='absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 rounded-[2px] bg-alert'
      />
      <span className='sr-only'>
        {comments !== undefined ? `${comments} comments, ` : ''}
        {likes} likes, {followers} new followers
      </span>
    </div>
  );
}

const CommentIcon = () => (
  <svg aria-hidden width='17' height='17' viewBox='0 0 24 24' fill='currentColor'>
    <path d='M12 3C6.5 3 2 6.6 2 11c0 2.3 1.2 4.4 3.2 5.9L4.5 21l4.3-2.4c1 .3 2.1.4 3.2.4 5.5 0 10-3.6 10-8s-4.5-8-10-8Zm-4.5 9.3a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Zm4.5 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Zm4.5 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Z' />
  </svg>
);
const HeartIcon = () => (
  <svg aria-hidden width='17' height='17' viewBox='0 0 24 24' fill='currentColor'>
    <path d='M12 21s-7.5-4.6-9.6-9.3C.8 8.1 3 4 6.9 4c2.1 0 3.6 1.1 5.1 3 1.5-1.9 3-3 5.1-3 3.9 0 6.1 4.1 4.5 7.7C19.5 16.4 12 21 12 21Z' />
  </svg>
);
const PersonIcon = () => (
  <svg aria-hidden width='15' height='15' viewBox='0 0 24 24' fill='currentColor'>
    <circle cx='12' cy='7' r='4.5' />
    <path d='M3 21.5c0-4.7 4-8 9-8s9 3.3 9 8V22H3v-.5Z' />
  </svg>
);
