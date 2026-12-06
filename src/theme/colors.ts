import { useColorScheme } from 'react-native';

// İznik çinisinden: kobalt, turkuaz, mercan, safran.
type Tile = { bg: string; fg: string };
type Palette = [Tile, Tile, Tile, Tile];

const light = {
  background: '#F3F4F8',
  paper: '#FFFFFF',
  text: '#141826',
  muted: '#697085',
  primary: '#2352D9',
  onPrimary: '#FFFFFF',
  success: '#0E8F83',
  danger: '#D93C25',
  border: '#E1E4EC',
  tiles: [
    { bg: '#2352D9', fg: '#FFFFFF' },
    { bg: '#0E8F83', fg: '#FFFFFF' },
    { bg: '#E4492F', fg: '#FFFFFF' },
    { bg: '#F4B72E', fg: '#2A1D00' },
  ] as Palette,
};
const dark: typeof light = {
  background: '#0E1018',
  paper: '#191C27',
  text: '#F1F3F9',
  muted: '#9AA1B6',
  primary: '#7B9BFF',
  onPrimary: '#0E1018',
  success: '#3FCFBF',
  danger: '#FF7B63',
  border: '#292D3C',
  tiles: [
    { bg: '#3C65E8', fg: '#FFFFFF' },
    { bg: '#16A394', fg: '#FFFFFF' },
    { bg: '#E85A41', fg: '#FFFFFF' },
    { bg: '#F4B72E', fg: '#2A1D00' },
  ] as Palette,
};
type Colors = typeof light;
export const useAppColors = (): Colors => (useColorScheme() === 'dark' ? dark : light);

// Aynı kelime her zaman aynı rengi alır.
export const tileFor = (colors: Colors, key: string): Tile => {
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return colors.tiles[hash % colors.tiles.length] ?? colors.tiles[0];
};
