import { useMemo } from 'react';

import type { TabProps } from '@/components/demo/demo-types';
import {
  DomainLoadoutHub,
  DomainVaultHub,
} from '@/components/domain/domain-loadout-studio-parts';
import {
  DomainEditTrailing,
  DomainStudioBody,
  DomainVaultEditTrailing,
} from '@/components/domain/domain-studio-parts';
import { useDomainLoadoutStudioCore } from '@/components/domain/use-domain-loadout-studio-core';
import { useLoadoutBuildModel } from '@/components/loadout-selector/use-loadout-build-model';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  StudioPanelRoot,
  StudioPanelShell,
} from '@/components/shared/studio-panel-shell';

import { CombatPanel } from './combat-panel-ui';

function DomainActivePanelBody({
  model,
  studio,
  onEditActive,
  surface,
  classDomains,
  level,
}: {
  model: ReturnType<typeof useLoadoutBuildModel>;
  studio: ReturnType<typeof useDomainLoadoutStudioCore>;
  onEditActive?: () => void;
  surface?: RestStudioSurface;
  classDomains: string[];
  level: number;
}) {
  if (studio.isEditingActive) {
    return (
      <StudioPanelRoot surface={surface}>
        <StudioPanelShell
          namespace="domain"
          subsection="active"
          surface={surface}
          scrollClassName="domain-studio-scroll"
          dataTierAttr="data-domain-tier"
        >
          <DomainLoadoutHub
            model={model}
            studio={studio}
            classDomains={classDomains}
            level={level}
            onEdit={onEditActive}
          />
        </StudioPanelShell>
      </StudioPanelRoot>
    );
  }

  return (
    <StudioPanelRoot surface={surface}>
      <StudioPanelShell
        namespace="domain"
        subsection="active"
        surface={surface}
        scrollClassName="domain-studio-scroll"
        dataTierAttr="data-domain-tier"
      >
        <DomainStudioBody
          subsection="active"
          surface={surface}
          trailing={
            onEditActive ? <DomainEditTrailing onEdit={onEditActive} /> : null
          }
        >
          <DomainLoadoutHub
            model={model}
            studio={studio}
            classDomains={classDomains}
            level={level}
            onEdit={onEditActive}
          />
        </DomainStudioBody>
      </StudioPanelShell>
    </StudioPanelRoot>
  );
}

function DomainVaultPanelBody({
  model,
  studio,
  onEditVault,
  surface,
  classDomains,
  level,
}: {
  model: ReturnType<typeof useLoadoutBuildModel>;
  studio: ReturnType<typeof useDomainLoadoutStudioCore>;
  onEditVault?: () => void;
  surface?: RestStudioSurface;
  classDomains: string[];
  level: number;
}) {
  if (studio.isEditingVault) {
    return (
      <StudioPanelRoot surface={surface}>
        <StudioPanelShell
          namespace="domain"
          subsection="vault"
          surface={surface}
          scrollClassName="domain-studio-scroll"
          dataTierAttr="data-domain-tier"
        >
          <DomainVaultHub
            model={model}
            studio={studio}
            classDomains={classDomains}
            level={level}
            onEdit={onEditVault}
          />
        </StudioPanelShell>
      </StudioPanelRoot>
    );
  }

  return (
    <StudioPanelRoot surface={surface}>
      <StudioPanelShell
        namespace="domain"
        subsection="vault"
        surface={surface}
        scrollClassName="domain-studio-scroll"
        dataTierAttr="data-domain-tier"
      >
        <DomainStudioBody
          subsection="vault"
          surface={surface}
          trailing={
            onEditVault ? (
              <DomainVaultEditTrailing onEdit={onEditVault} />
            ) : null
          }
        >
          <DomainVaultHub
            model={model}
            studio={studio}
            classDomains={classDomains}
            level={level}
            onEdit={onEditVault}
          />
        </DomainStudioBody>
      </StudioPanelShell>
    </StudioPanelRoot>
  );
}

export function DomainActiveLoadoutPanel({
  model,
  studio,
  onEditActive,
  surface,
  classDomains,
  level,
}: {
  model: ReturnType<typeof useLoadoutBuildModel>;
  studio: ReturnType<typeof useDomainLoadoutStudioCore>;
  onEditActive?: () => void;
  surface?: RestStudioSurface;
  classDomains: string[];
  level: number;
}) {
  return (
    <DomainActivePanelBody
      model={model}
      studio={studio}
      onEditActive={onEditActive}
      surface={surface}
      classDomains={classDomains}
      level={level}
    />
  );
}

export function DomainVaultLoadoutPanel({
  model,
  studio,
  onEditVault,
  surface,
  classDomains,
  level,
}: {
  model: ReturnType<typeof useLoadoutBuildModel>;
  studio: ReturnType<typeof useDomainLoadoutStudioCore>;
  onEditVault?: () => void;
  surface?: RestStudioSurface;
  classDomains: string[];
  level: number;
}) {
  return (
    <DomainVaultPanelBody
      model={model}
      studio={studio}
      onEditVault={onEditVault}
      surface={surface}
      classDomains={classDomains}
      level={level}
    />
  );
}

export function useDomainLoadoutPanels(props: TabProps) {
  const tier = props.state.progression.currentTier as
    | '1'
    | '2-4'
    | '5-7'
    | '8-10';
  const level = props.state.progression.currentLevel;
  const classDomains = props.state.classSelection?.domains ?? [
    'Arcana',
    'Codex',
  ];

  const model = useLoadoutBuildModel({
    selection: props.state.loadout,
    onChange: props.handlers.setLoadout,
    tier,
    mode: 'build',
  });

  const studio = useDomainLoadoutStudioCore(model);

  const onEditActive = model.canPickCards
    ? () => studio.openEdit('active')
    : undefined;
  const onEditVault = model.canPickCards
    ? () => studio.openEdit('vault')
    : undefined;

  const panels = useMemo(
    () => ({
      active: (
        <CombatPanel className="domain-active-panel">
          <DomainActivePanelBody
            model={model}
            studio={studio}
            onEditActive={onEditActive}
            surface="grid"
            classDomains={classDomains}
            level={level}
          />
        </CombatPanel>
      ),
      vault: (
        <CombatPanel className="domain-vault-panel">
          <DomainVaultPanelBody
            model={model}
            studio={studio}
            onEditVault={onEditVault}
            surface="grid"
            classDomains={classDomains}
            level={level}
          />
        </CombatPanel>
      ),
    }),
    [classDomains, level, model, onEditActive, onEditVault, studio]
  );

  return {
    panels,
    model,
    studio,
    classDomains,
    tier,
    level,
    onEditActive,
    onEditVault,
  };
}
