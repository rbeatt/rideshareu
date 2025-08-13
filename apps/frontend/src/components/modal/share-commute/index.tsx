'use client';

import { Button } from '@components/common/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@components/common/dialog';
import { Input } from '@components/common/input';
import { Label } from '@components/common/label';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@components/common/tooltip';
import type { CommuteDetails } from '@lib/types/commute-combined';
import { cn } from '@lib/utils';
import { Check, Copy, Share2 } from 'lucide-react';
import { useState } from 'react';
import { SiFacebook, SiWhatsapp, SiX } from 'react-icons/si';

interface ShareCommuteModalProps {
  commute: CommuteDetails;
}

export function ShareCommuteModal({ commute }: ShareCommuteModalProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const url = `${window.location.origin}/dashboard?commuteId=${commute.commuteId}`;
  const encodedUrl = encodeURIComponent(url);

  const shareOptions = [
    {
      name: 'WhatsApp',
      icon: SiWhatsapp,
      color:
        'border border-transparent bg-gradient-to-r from-[#25D366] to-[#25D366] text-white transition-all duration-300 hover:shadow-lg',
      hoverEffect: 'hover:scale-105 hover:text-white hover:brightness-110',
      url: `https://api.whatsapp.com/send?text=${encodedUrl}`,
    },
    {
      name: 'Facebook',
      icon: SiFacebook,
      color:
        'border border-transparent bg-gradient-to-r from-[#1877F2] to-[#0e5bb9] text-white transition-all duration-300 hover:shadow-lg',
      hoverEffect: 'hover:scale-105 hover:text-white hover:brightness-110',
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
    {
      name: 'X (Twitter)',
      icon: SiX,
      color:
        'border border-transparent bg-gradient-to-r from-[#14171A] to-[#1c2733] text-white transition-all duration-300 hover:shadow-lg',
      hoverEffect: 'hover:scale-105 hover:text-white hover:brightness-110',
      url: `https://x.com/intent/post?url=${encodedUrl}`,
    },
  ];

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = (shareUrl: string) => {
    window.open(shareUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full transition-colors duration-300 hover:bg-slate-100"
        >
          <Share2 className="h-4 w-4" />
          <span className="sr-only">Share</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">Share this commute</DialogTitle>
          <DialogDescription>
            Share this commute with your friends and family.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center space-x-2 py-4">
          <div className="grid flex-1 gap-2">
            <Label htmlFor="link" className="sr-only">
              Link
            </Label>
            <Input id="link" defaultValue={url} readOnly className="h-9" />
          </div>
          <Button
            type="submit"
            size="sm"
            className="bg-green-600 px-3 transition-all duration-200 hover:bg-green-700"
            onClick={handleCopy}
          >
            {copied ? (
              <Check className="h-4 w-4" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            <span className="sr-only">Copy</span>
          </Button>
        </div>
        <div className="mt-2">
          <h3 className="mb-3 text-sm font-medium">Share via</h3>
          <div className="flex gap-2">
            {shareOptions.map((option) => (
              <TooltipProvider key={option.name}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className={cn(
                        'size-12 rounded-full p-0',
                        option.color,
                        option.hoverEffect,
                      )}
                      onClick={() => handleShare(option.url)}
                    >
                      <option.icon
                        className={cn(
                          'size-5',
                          option.name === 'X (Twitter)' && 'size-5',
                        )}
                      />
                      <span className="sr-only">{option.name}</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    <p>{option.name}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
