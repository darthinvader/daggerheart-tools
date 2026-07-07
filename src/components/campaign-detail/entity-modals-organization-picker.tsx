/**
 * Entity picker modals — Organization picker.
 *
 * Select an existing organization/faction or create a new one (with type).
 * Supports single- and multi-select via the shared `useEntityPickerState`.
 */
import { Building2, ChevronRight, Search, Users } from 'lucide-react';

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
import type { CampaignOrganization } from '@/lib/schemas/campaign';

import { ORGANIZATION_TYPE_OPTIONS } from './entity-modals-constants';
import {
  excludeSelected,
  filterByName,
  useEntityPickerState,
} from './use-entity-picker-state';

interface OrganizationPickerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  organizations: CampaignOrganization[];
  selectedOrganizationIds: string[];
  onSelectOrganization: (organizationId: string) => void;
  onCreateOrganization: (
    name: string,
    type: CampaignOrganization['type']
  ) => Promise<string>;
  title?: string;
  description?: string;
  multiSelect?: boolean;
  onSelectMultiple?: (organizationIds: string[]) => void;
}

export function OrganizationPickerModal({
  open,
  onOpenChange,
  organizations,
  selectedOrganizationIds,
  onSelectOrganization,
  onCreateOrganization,
  title = 'Add Organization',
  description = 'Select an existing organization or create a new one',
  multiSelect = false,
  onSelectMultiple,
}: OrganizationPickerModalProps) {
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
  } = useEntityPickerState<CampaignOrganization['type']>({
    multiSelect,
    onSelectSingle: onSelectOrganization,
    onSelectMultiple,
    onClose: () => onOpenChange(false),
    defaultType: 'other',
  });

  const availableOrganizations = excludeSelected(
    filterByName(organizations, searchQuery),
    selectedOrganizationIds
  );

  const handleCreateAndAdd = () =>
    createAndAdd(() =>
      onCreateOrganization(newName.trim(), newType ?? 'other')
    );

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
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
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search organizations..."
                className="pl-10"
              />
            </div>

            <ScrollArea className="h-[200px] rounded-md border p-2">
              {availableOrganizations.length === 0 ? (
                <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
                  {organizations.length === 0
                    ? 'No organizations created yet'
                    : 'No matching organizations'}
                </div>
              ) : (
                <div className="space-y-2">
                  {availableOrganizations.map(org => {
                    const typeInfo = ORGANIZATION_TYPE_OPTIONS.find(
                      t => t.value === org.type
                    );
                    const TypeIcon = typeInfo?.Icon ?? Users;
                    const isSelected =
                      multiSelect && selectedIds.includes(org.id);

                    return (
                      <button
                        key={org.id}
                        type="button"
                        onClick={() => handleToggleSelection(org.id)}
                        className={`flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors ${
                          isSelected
                            ? 'bg-primary text-primary-foreground'
                            : 'hover:bg-muted'
                        }`}
                      >
                        <TypeIcon className="h-5 w-5 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="font-medium">{org.name}</div>
                          <div className="text-sm capitalize opacity-80">
                            {org.type}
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
                  Add {selectedIds.length} Organization
                  {selectedIds.length > 1 ? 's' : ''}
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="create" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Organization Name</Label>
                <Input
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Enter organization name..."
                />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={newType}
                  onValueChange={v =>
                    setNewType(v as CampaignOrganization['type'])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ORGANIZATION_TYPE_OPTIONS.map(option => (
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
