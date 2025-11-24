import { AspectRatioOption, ImageSize } from './types';

export const ARTISTIC_STYLES = [
  "None",
  "Photorealistic",
  "Cinematic",
  "Anime",
  "Digital Art",
  "Oil Painting",
  "Watercolor",
  "Cyberpunk",
  "Steampunk",
  "Retro/Vintage",
  "Noir",
  "3D Render",
  "Sketch",
  "Pixel Art",
  "Origami",
];

export const ASPECT_RATIOS: AspectRatioOption[] = [
  { label: "1:1 Square Format", value: "1:1", apiValue: "1:1" },
  { label: "4:3 Standard Landscape", value: "4:3", apiValue: "4:3" },
  { label: "3:4 Standard Portrait", value: "3:4", apiValue: "3:4" },
  { label: "16:9 Widescreen", value: "16:9", apiValue: "16:9" },
  { label: "9:16 Vertical Full Screen", value: "9:16", apiValue: "9:16" },
  { label: "21:9 Cinematic Ultra-Wide", value: "21:9", apiValue: "16:9" }, // Map to closest
  { label: "5:4 Common Portrait", value: "5:4", apiValue: "1:1" }, // Map to closest
  { label: "4:5 Tall Post", value: "4:5", apiValue: "1:1" }, // Map to closest
  { label: "2.39:1 Cinematic Scope", value: "2.39:1", apiValue: "16:9" }, // Map to closest
];

export const IMAGE_SIZES = [
  ImageSize.SIZE_1K,
  ImageSize.SIZE_2K,
  ImageSize.SIZE_4K,
];