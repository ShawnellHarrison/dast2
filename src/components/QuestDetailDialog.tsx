'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import type { Quest } from './QuestList';

interface QuestDetailDialogProps {
  quest: Quest | null;
  onOpenChange: (open: boolean) => void;
  onSave: (details: string) => void;
}

export function QuestDetailDialog({
  quest,
  onOpenChange,
  onSave,
}: QuestDetailDialogProps) {
  const [details, setDetails] = useState('');

  useEffect(() => {
    if (quest) {
      setDetails(quest.details || '');
    }
  }, [quest]);

  const handleSave = () => {
    onSave(details);
  };

  const open = !!quest;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass text-white" onClick={(e) => e.stopPropagation()}>
        <DialogHeader>
          <DialogTitle>{quest?.title}</DialogTitle>
          <DialogDescription className="text-white/70">
            Add or edit details for your quest.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Add details like notes, links, or sub-tasks..."
            className="bg-white/10 border-white/20 min-h-[150px] text-base"
            aria-label="Quest details"
          />
        </div>
        <DialogFooter>
          <Button
            variant="ghost"
            className="hover:bg-white/20"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            className="bg-pink-500 hover:bg-pink-600"
            onClick={handleSave}
          >
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
