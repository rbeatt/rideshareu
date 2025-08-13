'use client';

import { Button } from '@components/common/button';
import { Dialog, DialogContent, DialogTitle } from '@components/common/dialog';
import { Skeleton } from '@components/common/skeleton';
import Notifications from '@lib/constants/messages';
import { useToast } from '@lib/context/toast-context';
import { ToastType } from '@lib/types/toast';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { Download, X, ZoomIn, ZoomOut } from 'lucide-react';
import Image from 'next/image';
import {
  type MouseEvent,
  type TouchEvent,
  useEffect,
  useRef,
  useState,
  type WheelEvent,
} from 'react';

interface ImagePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  imageWidth?: number;
  imageHeight?: number;
}

const ImagePreviewModal = ({
  isOpen,
  onClose,
  imageUrl,
  imageWidth,
  imageHeight,
}: ImagePreviewModalProps) => {
  const { addToast } = useToast();
  const [scale, setScale] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [lastTouchDistance, setLastTouchDistance] = useState<number | null>(
    null,
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const skeletonRef = useRef<HTMLDivElement>(null);

  const aspectRatio =
    imageHeight && imageWidth ? imageWidth / imageHeight : 16 / 9;

  const handleZoomIn = () => {
    setScale((prev) => {
      const newScale = Math.min(prev + 0.25, 5);
      if (prev === 1 && newScale > 1) {
        setPosition({ x: 0, y: 0 });
      }
      return newScale;
    });
  };

  const handleZoomOut = () => {
    setScale((prev) => {
      const newScale = Math.max(prev - 0.25, 1);
      if (prev > 1 && newScale === 1) {
        setPosition({ x: 0, y: 0 });
      }
      return newScale;
    });
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(imageUrl, { mode: 'cors' });
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      const fileName = imageUrl.split('/').pop() || 'image';
      const sanitizedFileName = fileName.replace(/^\d+-/, '');

      link.href = blobUrl;
      link.download = sanitizedFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Error downloading image:', error);
      addToast(Notifications.MESSAGES.DOWNLOAD_IMAGE_ERROR, ToastType.ERROR);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setScale(1);
      setPosition({ x: 0, y: 0 });
      setIsLoading(true);
    }
  }, [isOpen]);

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    if (scale > 1) {
      e.preventDefault();
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (isDragging && scale > 1) {
      const newX = e.clientX - dragStart.x;
      const newY = e.clientY - dragStart.y;

      if (containerRef.current && imageRef.current) {
        const containerRect = containerRef.current.getBoundingClientRect();
        const imageRect = imageRef.current.getBoundingClientRect();

        const maxX = Math.max(0, (imageRect.width - containerRect.width) / 2);
        const maxY = Math.max(0, (imageRect.height - containerRect.height) / 2);

        const boundedX = Math.min(Math.max(newX, -maxX), maxX);
        const boundedY = Math.min(Math.max(newY, -maxY), maxY);

        setPosition({ x: boundedX, y: boundedY });
      } else {
        setPosition({ x: newX, y: newY });
      }
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    handleDoubleTap(e);
    if (scale > 1) {
      e.preventDefault();
      setIsDragging(true);
      const touch = e.touches[0];
      setDragStart({
        x: touch.clientX - position.x,
        y: touch.clientY - position.y,
      });
    }
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (isDragging && scale > 1) {
      const touch = e.touches[0];
      const newX = touch.clientX - dragStart.x;
      const newY = touch.clientY - dragStart.y;

      if (containerRef.current && imageRef.current) {
        const containerRect = containerRef.current.getBoundingClientRect();
        const imageRect = imageRef.current.getBoundingClientRect();

        const maxX = Math.max(0, (imageRect.width - containerRect.width) / 2);
        const maxY = Math.max(0, (imageRect.height - containerRect.height) / 2);

        const boundedX = Math.min(Math.max(newX, -maxX), maxX);
        const boundedY = Math.min(Math.max(newY, -maxY), maxY);

        setPosition({ x: boundedX, y: boundedY });
      } else {
        setPosition({ x: newX, y: newY });
      }
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    setLastTouchDistance(null);
  };

  const handleTouchZoom = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      e.preventDefault();

      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const distance = Math.hypot(
        touch2.clientX - touch1.clientX,
        touch2.clientY - touch1.clientY,
      );

      if (lastTouchDistance !== null) {
        const delta = distance - lastTouchDistance;
        if (Math.abs(delta) > 5) {
          if (delta > 0) {
            setScale((prev) => Math.min(prev + 0.05, 5));
          } else {
            setScale((prev) => Math.max(prev - 0.05, 1));
          }
        }
      }

      setLastTouchDistance(distance);
    }
  };

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      handleZoomIn();
    } else {
      handleZoomOut();
    }
  };

  useEffect(() => {
    const preventDefaultTouchBehavior = (e: globalThis.TouchEvent) => {
      if (scale > 1) {
        e.preventDefault();
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('touchmove', preventDefaultTouchBehavior, {
        passive: false,
      });
    }

    return () => {
      if (container) {
        container.removeEventListener('touchmove', preventDefaultTouchBehavior);
      }
    };
  }, [scale]);

  useEffect(() => {
    const metaViewport = document.querySelector('meta[name=viewport]');
    const originalContent = metaViewport?.getAttribute('content') || '';

    if (isOpen) {
      metaViewport?.setAttribute(
        'content',
        'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no',
      );
    }

    return () => {
      if (metaViewport && originalContent) {
        metaViewport.setAttribute('content', originalContent);
      }
    };
  }, [isOpen]);

  const handleDoubleTap = (() => {
    let lastTap = 0;
    let timeout: NodeJS.Timeout;

    return (e: TouchEvent<HTMLDivElement>) => {
      const currentTime = new Date().getTime();
      const tapLength = currentTime - lastTap;
      clearTimeout(timeout);
      if (tapLength < 300 && tapLength > 0) {
        e.preventDefault();
        if (scale > 1) {
          setScale(1);
          setPosition({ x: 0, y: 0 });
        } else {
          const touch = e.touches[0];
          const containerRect = containerRef.current?.getBoundingClientRect();
          if (containerRect) {
            const centerX =
              touch.clientX - containerRect.left - containerRect.width / 2;
            const centerY =
              touch.clientY - containerRect.top - containerRect.height / 2;
            setScale(2);
            setPosition({ x: -centerX, y: -centerY });
          } else {
            setScale(2);
          }
        }
      } else {
        timeout = setTimeout(() => {}, 300);
      }
      lastTap = currentTime;
    };
  })();

  const getSkeletonDimensions = () => {
    const viewportWidth =
      typeof window !== 'undefined' ? window.innerWidth : 1200;
    const viewportHeight =
      typeof window !== 'undefined' ? window.innerHeight : 800;

    const defaultHeight = viewportHeight * 0.7;
    const defaultWidth = defaultHeight * aspectRatio;

    const constrainedWidth = Math.min(defaultWidth, viewportWidth * 0.9);
    const constrainedHeight = constrainedWidth / aspectRatio;

    return {
      width: `${constrainedWidth}px`,
      height: `${constrainedHeight}px`,
      aspectRatio,
    };
  };

  const skeletonDimensions = getSkeletonDimensions();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-background/95 max-h-[90vh] max-w-[95vw] overflow-hidden p-0 backdrop-blur-sm sm:max-h-[85vh] sm:max-w-[80vw] md:max-w-4xl lg:max-w-5xl [&>button:last-child]:hidden">
        <VisuallyHidden>
          <DialogTitle>Image Preview</DialogTitle>
        </VisuallyHidden>
        <div className="relative flex h-full flex-col">
          <div className="bg-background/80 flex items-center justify-between border-b p-2 backdrop-blur-sm sm:p-3">
            <div className="flex items-center gap-1 sm:gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={handleZoomOut}
                disabled={scale <= 1}
                className="h-9 w-9 rounded-full sm:h-8 sm:w-8"
              >
                <ZoomOut className="h-5 w-5 sm:h-4 sm:w-4" />
                <span className="sr-only">Zoom out</span>
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={handleZoomIn}
                disabled={scale >= 5}
                className="h-9 w-9 rounded-full sm:h-8 sm:w-8"
              >
                <ZoomIn className="h-5 w-5 sm:h-4 sm:w-4" />
                <span className="sr-only">Zoom in</span>
              </Button>
              <span className="text-muted-foreground ml-1 text-xs sm:text-xs">
                {Math.round(scale * 100)}%
              </span>
            </div>
            <div className="flex items-center gap-1 sm:gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={handleDownload}
                className="h-9 w-9 rounded-full sm:h-8 sm:w-8"
              >
                <Download className="h-5 w-5 sm:h-4 sm:w-4" />
                <span className="sr-only">Download image</span>
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={onClose}
                className="h-9 w-9 rounded-full sm:h-8 sm:w-8"
              >
                <X className="h-5 w-5 sm:h-4 sm:w-4" />
                <span className="sr-only">Close</span>
              </Button>
            </div>
          </div>
          <div
            ref={containerRef}
            className="relative flex flex-1 items-center justify-center overflow-hidden p-2 sm:p-4"
            style={{
              cursor:
                scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default',
              minHeight: skeletonDimensions.height,
            }}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseLeave}
            onTouchStart={handleTouchStart}
            onTouchMove={(e) => {
              handleTouchMove(e);
              handleTouchZoom(e);
            }}
            onTouchEnd={handleTouchEnd}
          >
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div
                  ref={skeletonRef}
                  className="flex items-center justify-center"
                >
                  <Skeleton
                    style={{
                      width: skeletonDimensions.width,
                      height: skeletonDimensions.height,
                      aspectRatio: skeletonDimensions.aspectRatio,
                    }}
                  />
                </div>
              </div>
            )}
            <div
              ref={imageRef}
              className="transition-transform duration-200 ease-out"
              style={{
                transform: `scale(${scale}) translate(${position.x / scale}px, ${position.y / scale}px)`,
                transformOrigin: 'center',
                willChange: 'transform',
                visibility: isLoading ? 'hidden' : 'visible',
              }}
            >
              <Image
                src={imageUrl || '/placeholder.svg'}
                alt="Image Preview"
                width={imageWidth || 1200}
                height={imageHeight || 1200}
                className="max-h-[80vh] w-auto select-none object-contain sm:max-h-[70vh]"
                unoptimized
                priority
                onLoad={() => setIsLoading(false)}
                draggable={false}
              />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ImagePreviewModal;
