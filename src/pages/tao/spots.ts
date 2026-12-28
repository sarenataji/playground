export type Spot = { x: number; y: number; size: number; turn?: number; flat?: number; hold?: number };

export type SpotName = "bough" | "ink" | "inkMouth" | "disc" | "wheel" | "rim" | "riverLeaf" | "bowl" | "boat";

export const spots: Partial<Record<SpotName, Spot>> = {};

export const leafHeld = { current: false };
