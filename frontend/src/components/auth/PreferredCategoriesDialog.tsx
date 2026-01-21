'use client';

import { useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type PreferredCategoriesDialogProps = {
  open: boolean;
  onOpenChangeAction: (open: boolean) => void;
  categories: string[];
  maxSelect?: number;
  onConfirmAction: (selected: string[]) => Promise<void> | void;
  title?: string;
  description?: string;
};

export function PreferredCategoriesDialog({
  open,
  onOpenChangeAction,
  categories,
  maxSelect = 3,
  onConfirmAction,
  title = 'Pick your top 3 movie categories',
  description = 'These will be used to personalize recommendations.',
}: PreferredCategoriesDialogProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const selectedSet = useMemo(() => new Set(selected), [selected]);

  const toggle = (c: string) => {
    setSelected((prev) => {
      const exists = prev.includes(c);
      if (exists) return prev.filter((x) => x !== c);
      if (prev.length >= maxSelect) return prev; // do nothing
      return [...prev, c];
    });
  };

  const canConfirm = selected.length === maxSelect && !saving;

  const handleConfirm = async () => {
    if (!canConfirm) return;
    setSaving(true);
    try {
      await onConfirmAction(selected);
      onOpenChangeAction(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        // Prevent closing while saving
        if (saving) return;
        onOpenChangeAction(next);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap gap-2">
          {categories.map((c) => {
            const active = selectedSet.has(c);
            const disabled = !active && selected.length >= maxSelect;

            return (
              <button
                key={c}
                type="button"
                onClick={() => toggle(c)}
                disabled={disabled}
                className={cn(
                  'rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background',
                  disabled && 'opacity-50 cursor-not-allowed'
                )}
              >
                <Badge
                  className={cn(
                    active
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-secondary-foreground'
                  )}
                >
                  {c}
                </Badge>
              </button>
            );
          })}
        </div>

        <div className="text-sm text-muted-foreground">
          Selected: <span className="font-medium text-foreground">{selected.length}</span> / {maxSelect}
        </div>

        <DialogFooter>
          <Button
            variant="secondary"
            type="button"
            onClick={() => {
              if (saving) return;
              setSelected([]);
            }}
            disabled={saving}
          >
            Clear
          </Button>
          <Button type="button" onClick={handleConfirm} disabled={!canConfirm}>
            {saving ? 'Saving…' : 'Save preferences'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
