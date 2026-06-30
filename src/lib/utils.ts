import clsx, { type ClassValue } from 'clsx';
import { toast } from 'sonner';
import { twMerge } from 'tailwind-merge';

/** Merge Tailwind classes with conflict resolution. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Generates a stable unique ID using the Web Crypto API. */
export function generateId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, ch => {
    const rand = Math.floor(Math.random() * 16);
    const value = ch === 'x' ? rand : (rand & 0x3) | 0x8;
    return value.toString(16);
  });
}

/**
 * Normalize unicode minus signs and various dash characters to standard hyphen-minus.
 * Handles unicode minus (\u2212), en-dash (\u2013), and em-dash (\u2014).
 */
export function normalizeMinusSigns(text: string): string {
  return text.replace(/[\u2212\u2013\u2014]/g, '-');
}

/**
 * Toggle an item in an array - adds if not present, removes if present.
 * Useful for managing selection state.
 */
export function toggleArrayItem<T>(array: T[], item: T): T[] {
  return array.includes(item)
    ? array.filter(i => i !== item)
    : [...array, item];
}

/**
 * Copy text to the clipboard with standardised toast feedback.
 */
export async function copyToClipboard(
  text: string,
  successMessage = 'Copied to clipboard!'
): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(successMessage);
  } catch {
    toast.error('Failed to copy — try selecting the text manually');
  }
}

/**
 * Scroll a container to the top. Smooth scroll can stall when content height
 * shifts mid-animation (virtual lists, content-visibility). Snaps to 0 after.
 */
export function scrollContainerToTop(
  element: HTMLElement,
  behavior: ScrollBehavior = 'smooth'
): void {
  element.scrollTo({ top: 0, behavior });

  const snapToTop = () => {
    if (element.scrollTop > 0) {
      element.scrollTop = 0;
    }
  };

  element.addEventListener('scrollend', snapToTop, { once: true });
  window.setTimeout(snapToTop, behavior === 'smooth' ? 400 : 0);
}
