import { toast } from 'sonner';

type EntityMutationOptions<T> = {
  onSaveStart: () => void;
  onReload: () => void | Promise<void>;
  onSaveEnd: () => void;
  mutate: () => Promise<T | null | undefined>;
  errorMessage: string;
  successMessage?: string;
};

/** Wraps campaign entity CRUD with save indicators, reload, and error toasts. */
export async function runEntityMutation<T>({
  onSaveStart,
  onReload,
  onSaveEnd,
  mutate,
  errorMessage,
  successMessage,
}: EntityMutationOptions<T>): Promise<T | null> {
  onSaveStart();
  let reloaded = false;
  try {
    const result = await mutate();
    if (result == null) {
      toast.error(errorMessage);
      return null;
    }
    await onReload();
    reloaded = true;
    if (successMessage) {
      toast.success(successMessage);
    }
    return result;
  } catch (error) {
    console.error(errorMessage, error);
    toast.error(errorMessage);
    return null;
  } finally {
    if (!reloaded) {
      onSaveEnd();
    }
  }
}
