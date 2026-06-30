export interface ExperienceItem {
  id: string;
  name: string;
  value: number;
}

export interface ExperiencesState {
  items: ExperienceItem[];
}
