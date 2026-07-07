/**
 * Entity picker modals — Location picker.
 *
 * Select an existing location or create a new one (with type). Supports
 * single- and multi-select via the shared `useEntityPickerState` hook.
 */
import { ChevronRight, Map, MapPin, Search } from 'lucide-react';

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
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { CampaignLocation } from '@/lib/schemas/campaign';

import { LOCATION_TYPE_OPTIONS } from './entity-modals-constants';
import {
  excludeSelected,
  filterByName,
  useEntityPickerState,
} from './use-entity-picker-state';

interface LocationPickerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locations: CampaignLocation[];
  selectedLocationIds: string[];
  onSelectLocation: (locationId: string) => void;
  onCreateLocation: (
    name: string,
    type: CampaignLocation['type']
  ) => Promise<string>;
  title?: string;
  description?: string;
  multiSelect?: boolean;
  onSelectMultiple?: (locationIds: string[]) => void;
}

export function LocationPickerModal({
  open,
  onOpenChange,
  locations,
  selectedLocationIds,
  onSelectLocation,
  onCreateLocation,
  title = 'Add Location',
  description = 'Select an existing location or create a new one',
  multiSelect = false,
  onSelectMultiple,
}: LocationPickerModalProps) {
  const {
    searchQuery,
    setSearchQuery,
    newName,
    setNewName,
    newType,
    setNewType,
    selectedIds,
    isCreating,
    handleClose,
    handleToggleSelection,
    handleConfirmMultiple,
    createAndAdd,
  } = useEntityPickerState<CampaignLocation['type']>({
    multiSelect,
    onSelectSingle: onSelectLocation,
    onSelectMultiple,
    onClose: () => onOpenChange(false),
    defaultType: 'other',
  });

  const availableLocations = excludeSelected(
    filterByName(locations, searchQuery),
    selectedLocationIds
  );

  const handleCreateAndAdd = () =>
    createAndAdd(() => onCreateLocation(newName.trim(), newType ?? 'other'));

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Map className="h-5 w-5" />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="select" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="select">Select Existing</TabsTrigger>
            <TabsTrigger value="create">Create New</TabsTrigger>
          </TabsList>

          <TabsContent value="select" className="space-y-4">
            <div className="relative">
              <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
              <Input
                aria-label="Search locations"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search locations..."
                className="pl-10"
              />
            </div>

            <ScrollArea className="h-[200px] rounded-md border p-2">
              {availableLocations.length === 0 ? (
                <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
                  {locations.length === 0
                    ? 'No locations created yet'
                    : 'No matching locations'}
                </div>
              ) : (
                <div className="space-y-2">
                  {availableLocations.map(location => {
                    const typeInfo = LOCATION_TYPE_OPTIONS.find(
                      t => t.value === location.type
                    );
                    const TypeIcon = typeInfo?.Icon ?? MapPin;
                    const isSelected =
                      multiSelect && selectedIds.includes(location.id);

                    return (
                      <button
                        key={location.id}
                        type="button"
                        onClick={() => handleToggleSelection(location.id)}
                        className={`flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors ${
                          isSelected
                            ? 'bg-primary text-primary-foreground'
                            : 'hover:bg-muted'
                        }`}
                      >
                        <TypeIcon className="h-5 w-5 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="font-medium">{location.name}</div>
                          <div className="text-sm capitalize opacity-80">
                            {location.type}
                          </div>
                        </div>
                        {!multiSelect && (
                          <ChevronRight className="h-4 w-4 opacity-50" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </ScrollArea>

            {multiSelect && selectedIds.length > 0 && (
              <div className="flex justify-end">
                <Button onClick={handleConfirmMultiple}>
                  Add {selectedIds.length} Location
                  {selectedIds.length > 1 ? 's' : ''}
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="create" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Location Name</Label>
                <Input
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Enter location name..."
                />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={newType}
                  onValueChange={v => setNewType(v as CampaignLocation['type'])}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LOCATION_TYPE_OPTIONS.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex items-center gap-2">
                          <option.Icon className="h-4 w-4" />
                          {option.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                onClick={handleCreateAndAdd}
                disabled={!newName.trim() || isCreating}
              >
                {isCreating ? 'Creating...' : 'Create & Add'}
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
