import { hexToRgb, type RgbColor } from './color';

export type PaletteColor = {
  id: string;
  brand: string;
  code: string;
  name: string;
  hex: string;
  rgb: RgbColor;
  aliases: string[];
  discontinued: boolean;
  sortOrder: number;
};

function color(id: string, code: string, name: string, hex: string, sortOrder: number): PaletteColor {
  return {
    id,
    brand: 'Perler',
    code,
    name,
    hex,
    rgb: hexToRgb(hex),
    aliases: [],
    discontinued: false,
    sortOrder
  };
}

export const BUILT_IN_PALETTE: PaletteColor[] = [
  color('perler-white', 'P01', 'White', '#f7f7f2', 1),
  color('perler-black', 'P18', 'Black', '#222222', 2),
  color('perler-red', 'P05', 'Red', '#f0323c', 3),
  color('perler-orange', 'P04', 'Orange', '#f58220', 4),
  color('perler-yellow', 'P03', 'Yellow', '#ffd447', 5),
  color('perler-green', 'P10', 'Green', '#2fa84f', 6),
  color('perler-blue', 'P12', 'Blue', '#2474bb', 7),
  color('perler-purple', 'P17', 'Purple', '#7d4ba8', 8),
  color('perler-pink', 'P06', 'Pink', '#f3a0bb', 9),
  color('perler-brown', 'P20', 'Brown', '#7b4b2a', 10),
  color('perler-tan', 'P21', 'Tan', '#d6ad78', 11),
  color('perler-gray', 'P19', 'Gray', '#8b8f94', 12)
];

export function getPaletteColor(id: string, palette = BUILT_IN_PALETTE): PaletteColor | undefined {
  return palette.find((entry) => entry.id === id);
}
