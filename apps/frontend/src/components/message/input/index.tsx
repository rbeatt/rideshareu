'use client';

import { Button } from '@components/common/button';
import { Input } from '@components/common/input';
import Notifications from '@lib/constants/messages';
import { useToast } from '@lib/context/toast-context';
import { ToastType } from '@lib/types/toast';
import { ArrowLeft, ImageIcon, Send } from 'lucide-react';
import Image from 'next/image';
import { ChangeEvent, KeyboardEvent, useRef } from 'react';

interface MessageInputProps {
  disabled: boolean;
  inputValue: string;
  onInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
  attachmentPreview: string;
  attachmentName: string;
  onAttachmentPreviewChange: (previewUrl: string) => void;
  onAttachmentFileChange: (file: File | null) => void;
  onClearAttachment: () => void;
  onSend: () => void;
}

const MessageInput = ({
  disabled,
  inputValue,
  onInputChange,
  attachmentPreview,
  attachmentName,
  onAttachmentPreviewChange,
  onAttachmentFileChange,
  onClearAttachment,
  onSend,
}: MessageInputProps) => {
  const { addToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClearAttachment = () => {
    onClearAttachment();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSendMessage = () => {
    onSend();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onClearAttachment();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleImageIconClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      addToast(Notifications.MESSAGES.INVALID_FILE_TO_UPLOAD, ToastType.ERROR);
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    onAttachmentPreviewChange(previewUrl);
    onAttachmentFileChange(file);
  };

  return (
    <div id="message-input" className="bg-background border-t">
      {disabled ? (
        <div
          id="message-input-disabled"
          className="bg-muted text-muted-foreground px-4 py-3 text-center text-sm"
        >
          This commute has ended, you can no longer send messages.
        </div>
      ) : (
        <>
          {attachmentPreview && (
            <div
              id="attachment-preview-container"
              className="bg-muted/50 border-border/50 m-3 flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"
            >
              <Image
                src={attachmentPreview || '/placeholder.svg'}
                alt="Attachment preview"
                height={40}
                width={40}
                className="size-10 rounded-md object-cover shadow-sm"
              />
              <span id="attachment-name" className="truncate font-medium">
                {attachmentName}
              </span>
              <Button
                id="clear-attachment-button"
                variant="ghost"
                size="icon"
                className="hover:bg-background/80 ml-auto size-6 rounded-full"
                onClick={handleClearAttachment}
              >
                <ArrowLeft className="size-3.5" />
                <span className="sr-only">Remove attachment</span>
              </Button>
            </div>
          )}
          <div id="message-input-controls" className="flex gap-2 p-3">
            <Button
              variant="outline"
              size="icon"
              className="border-muted-foreground/20 hover:bg-muted/50 shrink-0 rounded-full"
              onClick={handleImageIconClick}
              title="Attach image"
            >
              <ImageIcon className="size-4" />
              <span className="sr-only">Attach image</span>
            </Button>
            <Input
              id="message-input-field"
              placeholder="Type a message..."
              className="border-muted-foreground/20 bg-muted/30 focus-visible:ring-primary/20 flex-1"
              value={inputValue}
              onChange={onInputChange}
              onKeyDown={handleKeyDown}
            />
            <Button
              id="send-message-button"
              size="icon"
              className="shrink-0 rounded-full"
              onClick={handleSendMessage}
              disabled={!inputValue.trim() && !attachmentPreview}
              title="Send message"
            >
              <Send className="size-4" />
              <span className="sr-only">Send message</span>
            </Button>
            <input
              id="file-upload-input"
              type="file"
              accept="image/*"
              ref={fileInputRef}
              style={{ display: 'none' }}
              onChange={handleFileChange}
              aria-label="Upload image"
            />
          </div>
        </>
      )}
    </div>
  );
};

export default MessageInput;
