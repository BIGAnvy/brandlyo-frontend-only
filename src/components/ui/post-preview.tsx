'use client';

import { useState } from 'react';
import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal, ThumbsUp, Send } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface PostPreviewProps {
  brandName: string;
  brandAvatar?: string;
  content: string;
  imageUrl?: string;
  platform?: 'instagram' | 'telegram' | 'vk';
  className?: string;
}

export function PostPreview({
  brandName,
  brandAvatar,
  content,
  imageUrl,
  platform = 'instagram',
  className,
}: PostPreviewProps) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);

  if (platform === 'telegram') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn(
          'max-w-sm bg-[#17212b] rounded-2xl overflow-hidden shadow-xl',
          className
        )}
      >
        {/* Telegram Message */}
        <div className="p-4">
          <div className="bg-[#2b5278] rounded-2xl rounded-tl-sm p-3 text-white">
            {imageUrl && (
              <div className="mb-2 -mx-3 -mt-3">
                <img
                  src={imageUrl}
                  alt="Post"
                  className="w-full h-48 object-cover rounded-t-2xl rounded-tl-sm"
                />
              </div>
            )}
            <p className="text-sm whitespace-pre-wrap">{content}</p>
            <div className="flex items-center justify-end mt-2 gap-1">
              <span className="text-[10px] text-white/60">12:34</span>
              <span className="text-[10px] text-white/60">✓✓</span>
            </div>
          </div>
        </div>
        {/* Channel info */}
        <div className="px-4 pb-4 flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={brandAvatar} />
            <AvatarFallback className="bg-blue-500 text-white text-sm">
              {brandName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-white font-medium text-sm">{brandName}</p>
            <p className="text-white/50 text-xs">2.4K подписчиков</p>
          </div>
        </div>
      </motion.div>
    );
  }

  if (platform === 'vk') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn(
          'max-w-sm bg-white dark:bg-zinc-900 rounded-xl overflow-hidden shadow-xl border border-border',
          className
        )}
      >
        {/* VK Header */}
        <div className="p-3 flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={brandAvatar} />
            <AvatarFallback className="bg-blue-600 text-white text-sm">
              {brandName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <p className="font-medium text-sm text-blue-600 dark:text-blue-400">{brandName}</p>
            <p className="text-xs text-muted-foreground">сегодня в 12:34</p>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
        {/* Content */}
        <div className="px-3 pb-3">
          <p className="text-sm whitespace-pre-wrap">{content}</p>
        </div>
        {/* Image */}
        {imageUrl && (
          <img src={imageUrl} alt="Post" className="w-full h-52 object-cover" />
        )}
        {/* VK Actions */}
        <div className="p-3 flex items-center justify-between border-t border-border">
          <div className="flex items-center gap-4">
            <button
              className={cn(
                'flex items-center gap-1.5 text-sm transition-colors',
                liked ? 'text-red-500' : 'text-muted-foreground hover:text-red-500'
              )}
              onClick={() => setLiked(!liked)}
            >
              <Heart className={cn('h-5 w-5', liked && 'fill-current')} />
              <span>{liked ? '124' : '123'}</span>
            </button>
            <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
              <MessageCircle className="h-5 w-5" />
              <span>12</span>
            </button>
            <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
              <Share2 className="h-5 w-5" />
              <span>5</span>
            </button>
          </div>
          <span className="text-xs text-muted-foreground">1.2K просмотров</span>
        </div>
      </motion.div>
    );
  }

  // Instagram (default)
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        'max-w-sm bg-white dark:bg-zinc-900 rounded-xl overflow-hidden shadow-xl border border-border',
        className
      )}
    >
      {/* Instagram Header */}
      <div className="p-3 flex items-center gap-3">
        <div className="p-0.5 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500">
          <Avatar className="h-8 w-8 border-2 border-white dark:border-zinc-900">
            <AvatarImage src={brandAvatar} />
            <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-xs">
              {brandName.charAt(0)}
            </AvatarFallback>
          </Avatar>
        </div>
        <div className="flex-1">
          <p className="font-semibold text-sm">{brandName}</p>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </div>
      {/* Image */}
      {imageUrl && (
        <img src={imageUrl} alt="Post" className="w-full aspect-square object-cover" />
      )}
      {/* Instagram Actions */}
      <div className="p-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-4">
            <button onClick={() => setLiked(!liked)}>
              <Heart
                className={cn(
                  'h-6 w-6 transition-all',
                  liked ? 'fill-red-500 text-red-500 scale-110' : 'hover:text-muted-foreground'
                )}
              />
            </button>
            <button>
              <MessageCircle className="h-6 w-6 hover:text-muted-foreground" />
            </button>
            <button>
              <Send className="h-6 w-6 hover:text-muted-foreground" />
            </button>
          </div>
          <button onClick={() => setSaved(!saved)}>
            <Bookmark
              className={cn(
                'h-6 w-6 transition-all',
                saved ? 'fill-current' : 'hover:text-muted-foreground'
              )}
            />
          </button>
        </div>
        <p className="text-sm font-semibold mb-1">{liked ? '1,234' : '1,233'} отметок "Нравится"</p>
        <p className="text-sm">
          <span className="font-semibold">{brandName}</span>{' '}
          <span className="whitespace-pre-wrap">{content.slice(0, 100)}{content.length > 100 && '...'}</span>
        </p>
        {content.length > 100 && (
          <button className="text-sm text-muted-foreground mt-1">ещё</button>
        )}
        <p className="text-xs text-muted-foreground mt-2 uppercase">2 часа назад</p>
      </div>
    </motion.div>
  );
}

// Platform selector tabs
interface PlatformSelectorProps {
  value: 'instagram' | 'telegram' | 'vk';
  onChange: (platform: 'instagram' | 'telegram' | 'vk') => void;
}

export function PlatformSelector({ value, onChange }: PlatformSelectorProps) {
  const platforms = [
    { id: 'instagram' as const, label: 'Instagram', color: 'from-purple-500 to-pink-500' },
    { id: 'telegram' as const, label: 'Telegram', color: 'from-blue-400 to-blue-600' },
    { id: 'vk' as const, label: 'ВКонтакте', color: 'from-blue-500 to-blue-700' },
  ];

  return (
    <div className="flex gap-2 p-1 bg-secondary rounded-lg">
      {platforms.map((p) => (
        <button
          key={p.id}
          onClick={() => onChange(p.id)}
          className={cn(
            'px-4 py-2 rounded-md text-sm font-medium transition-all',
            value === p.id
              ? `bg-gradient-to-r ${p.color} text-white shadow-md`
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}
