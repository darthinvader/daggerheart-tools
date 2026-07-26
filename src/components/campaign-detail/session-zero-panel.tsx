// Session Zero Panel - Comprehensive CATS Method and Safety Tools interface
// Based on Chapter 3: Session Zero and Safety Tools from the Daggerheart rulebook.
// Editors live in session-zero-panel.parts.tsx + session-zero-panel-editors.tsx;
// larger section bodies in session-zero-panel-sections.tsx.

import {
  CheckCircle2,
  Globe,
  HelpCircle,
  Link2,
  MessageSquare,
  Settings,
  Shield,
  Users,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { SessionZero } from '@/lib/schemas/session-zero';

import { OptionalRulesSection } from './optional-rules-section';
import {
  CharacterConnectionsEditor,
  TableAgreementsEditor,
  WorldbuildingNotesEditor,
} from './session-zero-panel-editors';
import {
  CatsSectionContent,
  SafetyToolsSectionContent,
  SessionDetailsCard,
  SessionZeroProgressCard,
} from './session-zero-panel-sections';
import {
  CollapsibleSection,
  SessionZeroChecklist,
} from './session-zero-panel.parts';
import { useSessionZeroPanelState } from './use-session-zero-panel-state';

interface SessionZeroPanelProps {
  sessionZero: SessionZero | undefined;
  onChange: (sessionZero: SessionZero) => void;
  onBlur: () => void;
}

export function SessionZeroPanel({
  sessionZero,
  onChange,
  onBlur,
}: SessionZeroPanelProps) {
  const {
    data,
    openSections,
    toggleSection,
    update,
    updateAndBlur,
    progress,
    hasOptionalRules,
  } = useSessionZeroPanelState(sessionZero, onChange, onBlur);

  return (
    <div className="space-y-4">
      <SessionZeroProgressCard
        data={data}
        update={update}
        onBlur={onBlur}
        progress={progress}
      />

      {/* CATS Section */}
      <CollapsibleSection
        id="cats"
        icon={MessageSquare}
        iconColor="text-blue-500"
        title="CATS Method"
        afterTitle={
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-4 w-4" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  <strong>C</strong>oncept, <strong>A</strong>im,{' '}
                  <strong>T</strong>one, <strong>S</strong>ubject - the
                  framework from Chapter 3 for Session Zero discussions.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        }
        description="Define your campaign concept, goals, tone, and content"
        isOpen={openSections.has('cats')}
        onToggle={toggleSection}
      >
        <CatsSectionContent
          data={data}
          update={update}
          onBlur={onBlur}
          updateAndBlur={updateAndBlur}
        />
      </CollapsibleSection>

      {/* Safety Tools */}
      <CollapsibleSection
        id="safety"
        icon={Shield}
        iconColor="text-amber-500"
        title="Safety Tools"
        badge={
          data.safetyToolsReviewed ? (
            <Badge variant="outline" className="text-green-500">
              Reviewed
            </Badge>
          ) : undefined
        }
        description="Lines, Veils, and the X-Card for content safety"
        isOpen={openSections.has('safety')}
        onToggle={toggleSection}
      >
        <SafetyToolsSectionContent
          data={data}
          update={update}
          onBlur={onBlur}
          updateAndBlur={updateAndBlur}
        />
      </CollapsibleSection>

      {/* Table Agreements */}
      <CollapsibleSection
        id="agreements"
        icon={Users}
        iconColor="text-green-500"
        title="Table Agreements"
        badge={
          data.tableAgreements.length > 0 ? (
            <Badge variant="outline">{data.tableAgreements.length}</Badge>
          ) : undefined
        }
        description="Social contract for scheduling, communication, and gameplay"
        isOpen={openSections.has('agreements')}
        onToggle={toggleSection}
      >
        <CardContent>
          <TableAgreementsEditor
            agreements={data.tableAgreements}
            onChange={updateAndBlur('tableAgreements')}
          />
        </CardContent>
      </CollapsibleSection>

      {/* Character Connections */}
      <CollapsibleSection
        id="connections"
        icon={Link2}
        iconColor="text-purple-500"
        title="Character Connections"
        badge={
          data.characterConnections.length > 0 ? (
            <Badge variant="outline">{data.characterConnections.length}</Badge>
          ) : undefined
        }
        description="How the party members know each other"
        isOpen={openSections.has('connections')}
        onToggle={toggleSection}
      >
        <CardContent>
          <CharacterConnectionsEditor
            connections={data.characterConnections}
            onChange={updateAndBlur('characterConnections')}
          />
        </CardContent>
      </CollapsibleSection>

      {/* Worldbuilding */}
      <CollapsibleSection
        id="worldbuilding"
        icon={Globe}
        iconColor="text-emerald-500"
        title="Worldbuilding Notes"
        badge={
          data.worldbuildingNotes.length > 0 ? (
            <Badge variant="outline">{data.worldbuildingNotes.length}</Badge>
          ) : undefined
        }
        description="Collaborative worldbuilding from session zero"
        isOpen={openSections.has('worldbuilding')}
        onToggle={toggleSection}
      >
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Worldbuilding Summary</Label>
            <Textarea
              value={data.worldbuildingSummary}
              onChange={e => update({ worldbuildingSummary: e.target.value })}
              onBlur={onBlur}
              placeholder="Summary of collaborative worldbuilding..."
              rows={3}
            />
          </div>
          <WorldbuildingNotesEditor
            notes={data.worldbuildingNotes}
            onChange={updateAndBlur('worldbuildingNotes')}
          />
        </CardContent>
      </CollapsibleSection>

      {/* Optional Rules */}
      <CollapsibleSection
        id="optional-rules"
        icon={Settings}
        iconColor="text-orange-500"
        title="Optional Rules"
        badge={
          hasOptionalRules ? (
            <Badge variant="outline" className="text-green-500">
              Configured
            </Badge>
          ) : undefined
        }
        description="Tune risk and pacing with optional rules from Chapter 3"
        isOpen={openSections.has('optional-rules')}
        onToggle={toggleSection}
      >
        <CardContent>
          <OptionalRulesSection
            optionalRules={data.optionalRules}
            onChange={updateAndBlur('optionalRules')}
            onBlur={onBlur}
          />
        </CardContent>
      </CollapsibleSection>

      {/* Session Zero Checklist */}
      <CollapsibleSection
        id="checklist"
        icon={CheckCircle2}
        iconColor="text-cyan-500"
        title="Session Zero Checklist"
        description="Track progress through the session zero agenda"
        isOpen={openSections.has('checklist')}
        onToggle={toggleSection}
      >
        <CardContent>
          <SessionZeroChecklist
            completedSteps={data.completedSteps}
            onChange={updateAndBlur('completedSteps')}
          />
        </CardContent>
      </CollapsibleSection>

      <SessionDetailsCard data={data} update={update} onBlur={onBlur} />
    </div>
  );
}
