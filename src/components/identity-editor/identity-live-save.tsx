import { useEffect, useRef } from 'react';

import type {
  BackgroundQAPair,
  Connection,
  IdentityFormValues,
} from '@/lib/schemas/character-state';
import { normalizeIdentityFormValues } from '@/lib/utils/identity-background';

export function IdentityLiveSave({
  values,
  connections,
  backgroundAnswers,
  onSubmit,
}: {
  values: IdentityFormValues;
  connections: Connection[];
  backgroundAnswers: BackgroundQAPair[];
  onSubmit: (values: IdentityFormValues) => void;
}) {
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const timer = setTimeout(() => {
      onSubmit(
        normalizeIdentityFormValues({
          ...values,
          connections,
          backgroundAnswers,
        })
      );
    }, 400);
    return () => clearTimeout(timer);
  }, [values, connections, backgroundAnswers, onSubmit]);

  return null;
}
