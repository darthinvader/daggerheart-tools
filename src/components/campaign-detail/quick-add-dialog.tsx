import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface QuickAddDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  label: string;
  fieldLabel?: string;
  placeholder?: string;
  defaultName?: string;
  description?: string;
  onConfirm: (name: string) => void | Promise<void>;
}

export function QuickAddDialog({
  open,
  onOpenChange,
  title,
  label,
  fieldLabel = 'Name',
  placeholder = '',
  defaultName = 'Untitled',
  description,
  onConfirm,
}: QuickAddDialogProps) {
  const [value, setValue] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClose = (nextOpen: boolean) => {
    setValue('');
    onOpenChange(nextOpen);
  };

  const resolvedName = value.trim() || defaultName;

  const handleConfirm = async (name: string) => {
    setIsSubmitting(true);
    try {
      await onConfirm(name);
      setValue('');
      onOpenChange(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? (
            <DialogDescription>{description}</DialogDescription>
          ) : null}
        </DialogHeader>
        <div className="space-y-2 py-1">
          <Label htmlFor="quick-add-name">{fieldLabel}</Label>
          <Input
            id="quick-add-name"
            value={value}
            onChange={e => setValue(e.target.value)}
            placeholder={placeholder}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void handleConfirm(resolvedName);
              }
            }}
            autoFocus
          />
          {!value.trim() ? (
            <p className="text-muted-foreground text-xs">
              Leave blank to use &ldquo;{defaultName}&rdquo;
            </p>
          ) : null}
        </div>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleClose(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => void handleConfirm(resolvedName)}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Adding…' : label}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
