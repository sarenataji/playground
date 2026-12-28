export type Spot = { x: number; y: number; size: number; turn?: number; squash?: number };

export type SpotName = "bough" | "inkRiver" | "disc" | "wheel" | "riverLeaf" | "bowl" | "boat";

export const spots: Partial<Record<SpotName, Spot>> = {};

export const leafHeld = { current: false };
