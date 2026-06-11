declare module '@3d-dice/dice-box-threejs' {
  export interface DiceBoxConfig {
    assetPath?: string;
    framerate?: number;
    sounds?: boolean;
    volume?: number;
    color_spotlight?: number;
    shadows?: boolean;
    theme_surface?: string;
    sound_dieMaterial?: string;
    theme_customColorset?: unknown;
    theme_colorset?: string;
    theme_texture?: string;
    theme_material?: string;
    gravity_multiplier?: number;
    light_intensity?: number;
    baseScale?: number;
    strength?: number;
    iterationLimit?: number;
    onRollComplete?: (results: unknown) => void;
    onRerollComplete?: (results: unknown) => void;
    onAddDiceComplete?: (results: unknown) => void;
    onRemoveDiceComplete?: (results: unknown) => void;
  }

  export interface DiceBoxRollResult {
    total: number;
    notation: string;
    sets: Array<{
      total: number;
      rolls: Array<{ value: number }>;
    }>;
  }

  export default class DiceBox {
    constructor(selector: string, config?: DiceBoxConfig);
    container: HTMLElement;
    initialized: boolean;
    renderer: {
      domElement: HTMLCanvasElement;
      setPixelRatio: (ratio: number) => void;
      setSize: (width: number, height: number) => void;
      render: (scene: unknown, camera: unknown) => void;
    };
    initialize(): Promise<void>;
    updateConfig?(config?: Partial<DiceBoxConfig>): Promise<void>;
    roll(notation: string): Promise<DiceBoxRollResult>;
    swapDiceFace(die: unknown, value: number): void;
    clearDice(): void;
    setDimensions(dimensions?: { x: number; y: number }): void;
    resizeWorld(): void;
  }
}
