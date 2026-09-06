import { useRef } from 'react';

import { AncestryForm, type AncestryFormData } from '@/components/homebrew';
import { SaveToLibraryButton } from '@/components/shared/save-to-library-button';
import type { HomebrewAncestry } from '@/lib/schemas/identity';

interface HomebrewAncestryFormProps {
  homebrew: HomebrewAncestry | null;
  onChange: (homebrew: HomebrewAncestry) => void;
  onSave?: (homebrew: HomebrewAncestry) => void;
  hideSaveButton?: boolean;
  /** Advanced creation only: save the current draft to the homebrew library. */
  onSaveToLibrary?: (content: AncestryFormData) => void;
  saveToLibraryPending?: boolean;
}

/**
 * Converts AncestryFormData to the character page HomebrewAncestry type.
 */
function formDataToHomebrewAncestry(data: AncestryFormData): HomebrewAncestry {
  return {
    name: data.name,
    description: data.description,
    heightRange: data.heightRange,
    lifespan: data.lifespan,
    physicalCharacteristics: data.physicalCharacteristics,
    primaryFeature: {
      name: data.primaryFeature.name,
      description: data.primaryFeature.description,
      type: 'primary',
      modifiers: data.primaryFeature.modifiers,
    },
    secondaryFeature: {
      name: data.secondaryFeature.name,
      description: data.secondaryFeature.description,
      type: 'secondary',
      modifiers: data.secondaryFeature.modifiers,
    },
  };
}

/**
 * Converts HomebrewAncestry to AncestryFormData for the form.
 */
function homebrewAncestryToFormData(
  ancestry: HomebrewAncestry
): AncestryFormData {
  return {
    name: ancestry.name,
    description: ancestry.description,
    heightRange: ancestry.heightRange,
    lifespan: ancestry.lifespan,
    physicalCharacteristics: ancestry.physicalCharacteristics,
    primaryFeature: {
      name: ancestry.primaryFeature.name,
      description: ancestry.primaryFeature.description,
      type: 'primary',
      modifiers: ancestry.primaryFeature.modifiers,
    },
    secondaryFeature: {
      name: ancestry.secondaryFeature.name,
      description: ancestry.secondaryFeature.description,
      type: 'secondary',
      modifiers: ancestry.secondaryFeature.modifiers,
    },
    isHomebrew: true,
  };
}

export function HomebrewAncestryForm({
  homebrew,
  onChange,
  onSaveToLibrary,
  saveToLibraryPending = false,
}: HomebrewAncestryFormProps) {
  // Latest workshop-shaped data (AncestryForm auto-notifies on mount + change).
  const latestDataRef = useRef<AncestryFormData | null>(
    homebrew ? homebrewAncestryToFormData(homebrew) : null
  );

  const handleChange = (data: AncestryFormData) => {
    latestDataRef.current = data;
    onChange(formDataToHomebrewAncestry(data));
  };

  return (
    <div className="space-y-3">
      <AncestryForm
        initialData={
          homebrew ? homebrewAncestryToFormData(homebrew) : undefined
        }
        onChange={handleChange}
        showActions={false}
      />
      {onSaveToLibrary && (
        <SaveToLibraryButton
          onSave={() => {
            if (latestDataRef.current) onSaveToLibrary(latestDataRef.current);
          }}
          pending={saveToLibraryPending}
          disabled={!homebrew?.name.trim()}
        />
      )}
    </div>
  );
}
