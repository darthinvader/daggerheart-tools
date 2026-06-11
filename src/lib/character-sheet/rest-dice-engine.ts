import type { DiceBoxRollResult } from '@3d-dice/dice-box-threejs';

import { playRestDiceCinematic } from '@/lib/character-sheet/rest-dice-cinematic';
import {
  applyRestDiceLighting,
  paintRestDiceFrame,
} from '@/lib/character-sheet/rest-dice-lighting';
import {
  enhanceRestDiceMaterials,
  restDiceMaterialStageKey,
} from '@/lib/character-sheet/rest-dice-materials';
import { applyRestDicePhysics } from '@/lib/character-sheet/rest-dice-physics';
import {
  prefetchRestDiceAssets,
  prefetchRestDiceModule,
} from '@/lib/character-sheet/rest-dice-prefetch';
import {
  normalizeRestDicePreferences,
  resolveRestDiceBoxConfig,
  resolveRestDicePixelRatio,
  resolveRestDiceSceneBackground,
  restDiceAnimationSpeed,
  type RestDiceBoxConfig,
  type RestDiceMaterial,
  type RestDicePreferences,
} from '@/lib/character-sheet/rest-dice-prefs';
import {
  applyRestDiceRevealGlowTheme,
  clearRestDiceRevealGlowTheme,
  resolveRestDiceStudioPreset,
} from '@/lib/character-sheet/rest-dice-themes';

export const REST_DICE_STAGE_ID = 'rest-dice-stage';
export const REST_DICE_BACKDROP_ID = 'rest-dice-backdrop';
export const REST_DICE_UI_MOUNT_ID = 'rest-dice-ui-mount';
export const REST_DICE_ENGINE_HOST_ID = 'rest-dice-engine-host';
const ROLL_TIMEOUT_MS = 12_000;
export const REST_DICE_SETTLE_MS = 500;

type DiceBox = import('@3d-dice/dice-box-threejs').default;

export interface RestDiceRollHooks {
  onPresentationComplete?: () => void;
}

function viewportSize() {
  return {
    width: Math.max(window.innerWidth, 320),
    height: Math.max(window.innerHeight, 480),
  };
}

export function restDiceWarmKey(
  prefs?: Partial<RestDicePreferences> | null
): string | null {
  const normalized = normalizeRestDicePreferences(prefs);
  if (!normalized.enabled) return null;
  return configSignature(resolveRestDiceBoxConfig(normalized));
}

function configSignature(config: RestDiceBoxConfig): string {
  return JSON.stringify({
    colorset: config.theme_colorset,
    material: config.theme_material,
    texture: config.theme_texture,
    surface: config.theme_surface,
    custom: config.theme_customColorset,
    shadows: config.shadows,
    strength: config.strength,
    baseScale: config.baseScale,
    light: config.light_intensity,
    spotlight: config.color_spotlight,
    framerate: config.framerate,
    sounds: config.sounds,
    volume: config.volume,
    dieMaterial: config.sound_dieMaterial,
    gravity: config.gravity_multiplier,
    throw: config.strength,
    assetPath: config.assetPath,
  });
}

function removeCanvas(box: DiceBox | null) {
  const canvas = box?.renderer?.domElement;
  if (canvas?.parentNode) {
    canvas.parentNode.removeChild(canvas);
  }
}

/**
 * Singleton physics stage — canvas + UI share one fixed stacking context.
 */
class RestDiceEngine {
  private stage: HTMLDivElement | null = null;
  private backdrop: HTMLDivElement | null = null;
  private uiMount: HTMLDivElement | null = null;
  private host: HTMLDivElement | null = null;
  private box: DiceBox | null = null;
  private initPromise: Promise<DiceBox> | null = null;
  private warmPromise: Promise<void> | null = null;
  private warmSignature: string | null = null;
  private signature: string | null = null;
  private presentLoopId: number | null = null;
  private lastViewportWidth = 0;
  private lastViewportHeight = 0;
  private rollGeneration = 0;
  private stageMaterial: RestDiceMaterial = 'plastic';
  private stageDiceShader: string | undefined;
  private stageColorset = 'white';
  private stagePrefs: RestDicePreferences | null = null;
  private stageConfig: RestDiceBoxConfig | null = null;
  private lastMaterialKey: string | null = null;

  private ensureStage(): HTMLDivElement {
    if (typeof document === 'undefined') {
      throw new Error('Rest dice engine requires a browser document');
    }

    let stage = document.getElementById(
      REST_DICE_STAGE_ID
    ) as HTMLDivElement | null;

    if (!stage) {
      stage = document.createElement('div');
      stage.id = REST_DICE_STAGE_ID;
      stage.className = 'rest-dice-stage';
      stage.setAttribute('aria-hidden', 'true');

      const backdrop = document.createElement('div');
      backdrop.id = REST_DICE_BACKDROP_ID;
      backdrop.className = 'rest-dice-backdrop';

      const uiMount = document.createElement('div');
      uiMount.id = REST_DICE_UI_MOUNT_ID;
      uiMount.className = 'rest-dice-ui-mount';

      const host = document.createElement('div');
      host.id = REST_DICE_ENGINE_HOST_ID;
      host.className = 'rest-dice-engine-host';

      stage.appendChild(backdrop);
      stage.appendChild(uiMount);
      stage.appendChild(host);
      document.body.appendChild(stage);
    } else if (!stage.querySelector(`#${REST_DICE_BACKDROP_ID}`)) {
      const backdrop = document.createElement('div');
      backdrop.id = REST_DICE_BACKDROP_ID;
      backdrop.className = 'rest-dice-backdrop';
      stage.insertBefore(backdrop, stage.firstChild);
    }

    this.stage = stage;
    this.backdrop = stage.querySelector(
      `#${REST_DICE_BACKDROP_ID}`
    ) as HTMLDivElement;
    this.uiMount = stage.querySelector(
      `#${REST_DICE_UI_MOUNT_ID}`
    ) as HTMLDivElement;
    this.host = stage.querySelector(
      `#${REST_DICE_ENGINE_HOST_ID}`
    ) as HTMLDivElement;
    return stage;
  }

  private applySceneBackground(prefs?: Partial<RestDicePreferences> | null) {
    if (!this.backdrop) return;
    this.backdrop.style.background = resolveRestDiceSceneBackground(prefs);
  }

  /** Portal target for result chrome — sits below the WebGL layer in the same stage. */
  getUiMount(): HTMLElement {
    return this.ensureStage().querySelector(
      `#${REST_DICE_UI_MOUNT_ID}`
    ) as HTMLElement;
  }

  private applyStageSize() {
    if (!this.stage) return;
    const { width, height } = viewportSize();
    this.stage.style.width = `${width}px`;
    this.stage.style.height = `${height}px`;
  }

  private isStageVisible(): boolean {
    return this.stage?.classList.contains('rest-dice-stage--visible') ?? false;
  }

  private setVisible(visible: boolean) {
    if (!this.stage) return;
    this.stage.classList.toggle('rest-dice-stage--visible', visible);
    this.stage.setAttribute('aria-hidden', visible ? 'false' : 'true');
  }

  private setPhase(phase: 'rolling' | 'reveal' | 'settled' | null) {
    if (!this.stage) return;
    this.stage.classList.toggle(
      'rest-dice-stage--rolling',
      phase === 'rolling'
    );
    this.stage.classList.toggle('rest-dice-stage--reveal', phase === 'reveal');
    this.stage.classList.toggle(
      'rest-dice-stage--settled',
      phase === 'settled'
    );
  }

  private stopPresentLoop() {
    if (this.presentLoopId != null) {
      cancelAnimationFrame(this.presentLoopId);
      this.presentLoopId = null;
    }
  }

  private startPresentLoop(generation: number) {
    this.stopPresentLoop();
    const tick = () => {
      if (this.rollGeneration !== generation) return;
      if (this.box && this.isStageVisible()) {
        this.paintStage(this.box);
      }
      if (this.rollGeneration === generation) {
        this.presentLoopId = requestAnimationFrame(tick);
      }
    };
    this.presentLoopId = requestAnimationFrame(tick);
  }

  private applyRendererQuality(
    box: DiceBox,
    quality: RestDicePreferences['quality']
  ) {
    box.renderer.setPixelRatio(resolveRestDicePixelRatio(quality));
    const { width, height } = viewportSize();
    if (
      width !== this.lastViewportWidth ||
      height !== this.lastViewportHeight
    ) {
      box.setDimensions({ x: width, y: height });
      this.lastViewportWidth = width;
      this.lastViewportHeight = height;
    }
  }

  private ensureCanvasMounted(box: DiceBox, host: HTMLDivElement) {
    const canvas = box.renderer.domElement;
    canvas.style.filter = 'none';
    canvas.style.pointerEvents = 'none';
    canvas.style.opacity = '1';
    canvas.style.visibility = 'visible';
    canvas.style.display = 'block';
    if (canvas.parentElement !== host) {
      host.appendChild(canvas);
    }
  }

  private applyStageLighting(
    box: DiceBox,
    prefs: RestDicePreferences,
    config: RestDiceBoxConfig
  ) {
    applyRestDiceLighting(
      box,
      prefs,
      config.light_intensity,
      config.color_spotlight
    );
  }

  private applyStageMaterials(box: DiceBox) {
    if (
      enhanceRestDiceMaterials(
        box,
        this.stageMaterial,
        this.stageColorset,
        this.stagePrefs ?? undefined,
        this.stageDiceShader
      )
    ) {
      const diceCount =
        (box as unknown as { diceList?: unknown[] }).diceList?.length ?? 0;
      this.lastMaterialKey = restDiceMaterialStageKey(
        this.stageMaterial,
        this.stageColorset,
        diceCount,
        this.stageDiceShader,
        this.stagePrefs ?? undefined
      );
    }
  }

  private paintStage(box: DiceBox) {
    const diceCount =
      (box as unknown as { diceList?: unknown[] }).diceList?.length ?? 0;
    const materialKey = restDiceMaterialStageKey(
      this.stageMaterial,
      this.stageColorset,
      diceCount,
      this.stageDiceShader,
      this.stagePrefs ?? undefined
    );
    if (diceCount > 0 && materialKey !== this.lastMaterialKey) {
      this.applyStageMaterials(box);
      if (this.stagePrefs && this.stageConfig) {
        this.applyStageLighting(box, this.stagePrefs, this.stageConfig);
      }
    }
    paintRestDiceFrame(box);
  }

  private bindStageLook(
    normalized: RestDicePreferences,
    config: RestDiceBoxConfig
  ) {
    this.stageMaterial = normalized.material;
    this.stageDiceShader = config.theme_material;
    this.stageColorset = config.theme_colorset;
    this.stagePrefs = normalized;
    this.stageConfig = config;
    this.lastMaterialKey = null;
  }

  private async destroyBox() {
    if (this.box) {
      try {
        this.box.clearDice?.();
      } catch {
        /* ignore */
      }
      removeCanvas(this.box);
      this.box = null;
    }
    this.initPromise = null;
    this.signature = null;
    this.lastViewportWidth = 0;
    this.lastViewportHeight = 0;
  }

  private ensureHost(): HTMLDivElement {
    return this.ensureStage().querySelector(
      `#${REST_DICE_ENGINE_HOST_ID}`
    ) as HTMLDivElement;
  }

  private async createBox(
    config: RestDiceBoxConfig,
    quality: RestDicePreferences['quality']
  ): Promise<DiceBox> {
    const host = this.ensureHost();
    this.applyStageSize();

    const DiceBoxCtor = (await prefetchRestDiceModule()).default;
    const { width, height } = viewportSize();

    const tryInitialize = async (
      boxConfig: RestDiceBoxConfig
    ): Promise<DiceBox> => {
      const instance = new DiceBoxCtor(
        `#${REST_DICE_ENGINE_HOST_ID}`,
        boxConfig
      );
      await instance.initialize();
      this.lastViewportWidth = 0;
      this.lastViewportHeight = 0;
      this.applyRendererQuality(instance, quality);
      this.ensureCanvasMounted(instance, host);
      instance.setDimensions({ x: width, y: height });
      this.lastViewportWidth = width;
      this.lastViewportHeight = height;
      return instance;
    };

    try {
      return await tryInitialize(config);
    } catch (primaryError) {
      if (config.sounds) {
        console.warn(
          'Rest dice sounds failed to load; continuing muted.',
          primaryError
        );
        try {
          return await tryInitialize({ ...config, sounds: false });
        } catch {
          /* try theme fallback next */
        }
      }
      if (config.theme_colorset === 'white') throw primaryError;
      console.warn(
        `Rest dice theme "${config.theme_colorset}" failed; falling back to white.`,
        primaryError
      );
      return tryInitialize({
        ...config,
        theme_colorset: 'white',
        sounds: false,
      });
    }
  }

  private async ensureBox(
    config: RestDiceBoxConfig,
    quality: RestDicePreferences['quality']
  ): Promise<DiceBox> {
    const signature = configSignature(config);

    if (this.box && this.signature === signature) {
      this.applyStageSize();
      this.applyRendererQuality(this.box, quality);
      if (this.host) this.ensureCanvasMounted(this.box, this.host);
      return this.box;
    }

    if (this.initPromise && this.signature === signature) {
      return this.initPromise;
    }

    await this.destroyBox();
    this.signature = signature;

    this.initPromise = this.createBox(config, quality)
      .then(box => {
        if (this.signature !== signature) {
          removeCanvas(box);
          throw new Error('Rest dice init superseded');
        }
        this.box = box;
        return box;
      })
      .finally(() => {
        this.initPromise = null;
      });

    return this.initPromise;
  }

  /**
   * Prefetch assets for the current dice settings and init the engine off-screen.
   * Safe to call repeatedly — skips when already warm; re-fetches when settings change.
   */
  warm(prefs?: Partial<RestDicePreferences> | null): void {
    if (typeof window === 'undefined') return;

    const normalized = normalizeRestDicePreferences(prefs);
    if (!normalized.enabled) return;

    const config = resolveRestDiceBoxConfig(normalized);
    const signature = configSignature(config);

    if (
      this.warmSignature === signature &&
      (this.box?.initialized || this.warmPromise)
    ) {
      return;
    }

    this.warmSignature = signature;
    this.ensureStage();
    this.applyStageSize();

    this.warmPromise = prefetchRestDiceAssets(config)
      .then(async () => {
        if (this.warmSignature !== signature) return;
        await this.ensureBox(config, normalized.quality);
      })
      .catch(error => {
        if (this.warmSignature === signature) {
          this.warmSignature = null;
        }
        console.warn('Rest dice warm-up failed:', error);
      })
      .finally(() => {
        if (this.warmSignature === signature) {
          this.warmPromise = null;
        }
      });
  }

  show(prefs?: Partial<RestDicePreferences> | null) {
    this.ensureStage();
    const normalized = normalizeRestDicePreferences(prefs);
    this.applyStageSize();
    applyRestDiceRevealGlowTheme(resolveRestDiceStudioPreset(normalized));
    this.applySceneBackground(normalized);
    this.setVisible(true);
    this.setPhase('rolling');
  }

  setRevealMode(active: boolean) {
    this.setPhase(active ? 'reveal' : 'rolling');
  }

  setSettledMode(active: boolean) {
    this.setPhase(active ? 'settled' : 'rolling');
  }

  hide() {
    this.rollGeneration += 1;
    this.stopPresentLoop();
    this.setVisible(false);
    this.setPhase(null);
    if (this.backdrop) {
      this.backdrop.style.background = 'transparent';
    }
    clearRestDiceRevealGlowTheme();
    try {
      this.box?.clearDice?.();
    } catch {
      /* ignore */
    }
  }

  /** Re-apply tint / finish on dice already on screen (e.g. from Dice settings). */
  refreshStageLook(prefs?: Partial<RestDicePreferences> | null) {
    if (!this.box || !this.isStageVisible()) return;
    const normalized = normalizeRestDicePreferences(prefs);
    const config = resolveRestDiceBoxConfig(normalized);
    this.bindStageLook(normalized, config);
    this.lastMaterialKey = null;
    this.applyStageMaterials(this.box);
    if (this.stagePrefs && this.stageConfig) {
      this.applyStageLighting(this.box, this.stagePrefs, this.stageConfig);
    }
    this.paintStage(this.box);
  }

  async roll(
    notation: string,
    prefs?: Partial<RestDicePreferences> | null,
    hooks?: RestDiceRollHooks
  ): Promise<DiceBoxRollResult> {
    const generation = ++this.rollGeneration;
    const normalized = normalizeRestDicePreferences(prefs);

    this.stopPresentLoop();
    this.show(normalized);

    const config = resolveRestDiceBoxConfig(normalized);
    this.bindStageLook(normalized, config);
    this.warm(normalized);
    if (this.warmPromise) {
      await this.warmPromise.catch(() => undefined);
    }
    const box = await this.ensureBox(config, normalized.quality);
    if (generation !== this.rollGeneration) {
      throw new Error('Rest dice roll superseded');
    }

    this.ensureCanvasMounted(box, this.ensureHost());
    applyRestDicePhysics(box, normalized);
    this.applyStageLighting(box, normalized, config);

    try {
      box.clearDice?.();
    } catch {
      /* ignore */
    }

    const rollPromise = box.roll(notation);
    const timeoutPromise = new Promise<never>((_, reject) => {
      window.setTimeout(
        () => reject(new Error('Dice roll timed out')),
        ROLL_TIMEOUT_MS
      );
    });

    const result = await Promise.race([rollPromise, timeoutPromise]);
    if (generation !== this.rollGeneration) {
      throw new Error('Rest dice roll superseded');
    }

    this.applyStageMaterials(box);
    this.applyStageLighting(box, normalized, config);

    if (normalized.cinematicReveal) {
      this.setRevealMode(true);
      await playRestDiceCinematic(box, {
        animationSpeed: restDiceAnimationSpeed(normalized),
        notation,
      });
      if (generation !== this.rollGeneration) {
        throw new Error('Rest dice roll superseded');
      }
      this.setRevealMode(false);
    } else {
      await new Promise(resolve =>
        window.setTimeout(resolve, REST_DICE_SETTLE_MS)
      );
    }

    if (generation !== this.rollGeneration) {
      throw new Error('Rest dice roll superseded');
    }

    this.setSettledMode(true);
    this.ensureCanvasMounted(box, this.ensureHost());
    this.paintStage(box);
    this.startPresentLoop(generation);
    hooks?.onPresentationComplete?.();
    return result;
  }
}

export const restDiceEngine = new RestDiceEngine();
