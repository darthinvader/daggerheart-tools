import { Dialog, DialogContent } from '@/components/ui/dialog';

import {
  LevelUpFlow,
  type LevelUpFlowProps,
  useLevelUpFlow,
} from './level-up-flow';

export type { LevelUpResult } from './level-up-flow';

export function LevelUpModal({
  isOpen,
  ...props
}: LevelUpFlowProps & { isOpen: boolean }) {
  const { body, subModals, mainVisible, handleClose } = useLevelUpFlow(props);

  return (
    <>
      <Dialog
        open={isOpen && mainVisible}
        onOpenChange={open => !open && handleClose()}
      >
        <DialogContent
          aria-describedby={undefined}
          className="grid h-full w-full grid-rows-[auto_1fr_auto] gap-0 overflow-hidden p-0 sm:h-auto sm:max-h-[90vh] sm:w-[98vw] sm:max-w-4xl"
        >
          {body}
        </DialogContent>
      </Dialog>
      {subModals}
    </>
  );
}

export function LevelUpInline(props: LevelUpFlowProps & { isOpen: boolean }) {
  if (!props.isOpen) return null;
  return <LevelUpFlow {...props} />;
}
