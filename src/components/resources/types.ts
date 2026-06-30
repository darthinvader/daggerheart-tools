export interface ResourceValue {
  current: number;
  max: number;
}

export interface ResourcesState {
  hp: ResourceValue;
  stress: ResourceValue;
  hope: ResourceValue;
  armorScore: ResourceValue;
  autoCalculateHp?: boolean;
  autoCalculateEvasion?: boolean;
  autoCalculateArmorScore?: boolean;
  autoCalculateStress?: boolean;
  autoCalculateThresholds?: boolean;
  autoCalculateHopeMax?: boolean;
  /** Legacy field kept for backward compatibility */
  autoCalculateArmor?: boolean;
}

export interface AutoCalculateContext {
  classHp?: number;
  classEvasion?: number;
  classTier?: number;
  armorScore?: number;
  armorEvasionModifier?: number;
  armorThresholdsMajor?: number;
  armorThresholdsSevere?: number;
  level?: number;
  equipmentFeatureModifiers?: {
    evasion: number;
    proficiency: number;
    armorScore: number;
    majorThreshold: number;
    severeThreshold: number;
  };
}
