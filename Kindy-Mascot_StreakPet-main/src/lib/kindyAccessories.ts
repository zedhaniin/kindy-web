export type AccessorySlot = 'head' | 'face' | 'neck' | 'outfit' | 'hand';

export type HeadAccessoryId =
  | 'beanie'
  | 'headphones'
  | 'beret'
  | 'crown'
  | 'sprout'
  | 'bucket_hat'
  | 'halo_cloud';

export type FaceAccessoryId = 'glasses' | 'bandaid' | 'star_shades' | 'heart_stickers';

export type NeckAccessoryId = 'scarf' | 'bowtie' | 'star_necklace';

export type OutfitAccessoryId =
  | 'tuxedo'
  | 'dress'
  | 'soccer_jersey'
  | 'basketball_jersey';

export type HandAccessoryId =
  | 'mini_plush'
  | 'star_wand'
  | 'journal_book'
  | 'clover_umbrella'
  | 'glow_lantern'
  | 'lollipop'
  | 'ice_cream';

export type AccessoryId =
  | HeadAccessoryId
  | FaceAccessoryId
  | NeckAccessoryId
  | OutfitAccessoryId
  | HandAccessoryId;

export interface EquippedAccessories {
  head: HeadAccessoryId | null;
  face: FaceAccessoryId | null;
  neck: NeckAccessoryId | null;
  outfit: OutfitAccessoryId | null;
  hand: HandAccessoryId | null;
}

export interface AccessoryItem {
  id: AccessoryId;
  slot: AccessorySlot;
  label: string;
  vibe: string;
}

export const ACCESSORY_STORAGE_KEY = 'kindy_equipped_accessories_v1';

export const EMPTY_EQUIPPED: EquippedAccessories = {
  head: null,
  face: null,
  neck: null,
  outfit: null,
  hand: null,
};

export const SLOT_SECTIONS: { slot: AccessorySlot; label: string; hint: string }[] = [
  { slot: 'outfit', label: 'Baju', hint: '4 pilihan' },
  { slot: 'hand', label: 'Pegang Tangan', hint: '7 pilihan' },
  { slot: 'head', label: 'Kepala', hint: '7 pilihan' },
  { slot: 'face', label: 'Wajah', hint: '4 pilihan' },
  { slot: 'neck', label: 'Leher', hint: '3 pilihan' },
];

export const KINDY_ACCESSORIES: AccessoryItem[] = [
  // Baju (4)
  { id: 'tuxedo', slot: 'outfit', label: 'Tuxedo Rapi', vibe: 'Elegan klasik' },
  { id: 'dress', slot: 'outfit', label: 'Dress Pastel', vibe: 'Cozy manis' },
  { id: 'soccer_jersey', slot: 'outfit', label: 'Jersey Sepak Bola', vibe: 'Biru-putih juara' },
  { id: 'basketball_jersey', slot: 'outfit', label: 'Jersey Basket #2', vibe: 'Merah-kuning #2' },
  // Pegang Tangan (7)
  { id: 'mini_plush', slot: 'hand', label: 'Boneka Awan', vibe: 'Cozy peluk' },
  { id: 'star_wand', slot: 'hand', label: 'Tongkat Bintang', vibe: 'Playful ajaib' },
  { id: 'journal_book', slot: 'hand', label: 'Buku Jurnal', vibe: 'Cozy harian' },
  { id: 'clover_umbrella', slot: 'hand', label: 'Payung Daun', vibe: 'Playful segar' },
  { id: 'glow_lantern', slot: 'hand', label: 'Lentera Bulan', vibe: 'Cozy malam' },
  { id: 'lollipop', slot: 'hand', label: 'Lolipop Swirl', vibe: 'Playful manis' },
  { id: 'ice_cream', slot: 'hand', label: 'Es Krim Cone', vibe: 'Playful segar' },
  // Kepala (7)
  { id: 'beanie', slot: 'head', label: 'Beanie Rajut', vibe: 'Cozy harian' },
  { id: 'headphones', slot: 'head', label: 'Headphone Cozy', vibe: 'Chill musik' },
  { id: 'beret', slot: 'head', label: 'Topi Baret', vibe: 'Playful santai' },
  { id: 'crown', slot: 'head', label: 'Mahkota Mini', vibe: 'Playful cerah' },
  { id: 'sprout', slot: 'head', label: 'Tunas Daun', vibe: 'Cozy segar' },
  { id: 'bucket_hat', slot: 'head', label: 'Bucket Hat Awan', vibe: 'Cozy santai' },
  { id: 'halo_cloud', slot: 'head', label: 'Awan Melayang', vibe: 'Playful lembut' },
  // Wajah (4)
  { id: 'glasses', slot: 'face', label: 'Kacamata Bulat', vibe: 'Cozy harian' },
  { id: 'bandaid', slot: 'face', label: 'Plester Pipi', vibe: 'Playful imut' },
  { id: 'star_shades', slot: 'face', label: 'Kacamata Bintang', vibe: 'Playful cerah' },
  { id: 'heart_stickers', slot: 'face', label: 'Stiker Pipi Hati', vibe: 'Playful manis' },
  // Leher (3)
  { id: 'scarf', slot: 'neck', label: 'Syal Hangat', vibe: 'Cozy harian' },
  { id: 'bowtie', slot: 'neck', label: 'Dasi Kupu-Kupu', vibe: 'Playful rapi' },
  { id: 'star_necklace', slot: 'neck', label: 'Kalung Bintang', vibe: 'Pastel lembut' },
];

const VALID_HEAD = new Set<string>([
  'beanie',
  'headphones',
  'beret',
  'crown',
  'sprout',
  'bucket_hat',
  'halo_cloud',
]);
const VALID_FACE = new Set<string>(['glasses', 'bandaid', 'star_shades', 'heart_stickers']);
const VALID_NECK = new Set<string>(['scarf', 'bowtie', 'star_necklace']);
const VALID_OUTFIT = new Set<string>(['tuxedo', 'dress', 'soccer_jersey', 'basketball_jersey']);
const VALID_HAND = new Set<string>([
  'mini_plush',
  'star_wand',
  'journal_book',
  'clover_umbrella',
  'glow_lantern',
  'lollipop',
  'ice_cream',
]);

export function readStoredAccessories(): EquippedAccessories {
  try {
    const raw = window.localStorage.getItem(ACCESSORY_STORAGE_KEY);
    if (!raw) return EMPTY_EQUIPPED;
    const parsed = JSON.parse(raw) as Partial<EquippedAccessories>;
    return {
      head:
        typeof parsed.head === 'string' && VALID_HEAD.has(parsed.head)
          ? (parsed.head as HeadAccessoryId)
          : null,
      face:
        typeof parsed.face === 'string' && VALID_FACE.has(parsed.face)
          ? (parsed.face as FaceAccessoryId)
          : null,
      neck:
        typeof parsed.neck === 'string' && VALID_NECK.has(parsed.neck)
          ? (parsed.neck as NeckAccessoryId)
          : null,
      outfit:
        typeof parsed.outfit === 'string' && VALID_OUTFIT.has(parsed.outfit)
          ? (parsed.outfit as OutfitAccessoryId)
          : null,
      hand:
        typeof parsed.hand === 'string' && VALID_HAND.has(parsed.hand)
          ? (parsed.hand as HandAccessoryId)
          : null,
    };
  } catch {
    return EMPTY_EQUIPPED;
  }
}

export function countEquipped(equipped: EquippedAccessories): number {
  return (
    (equipped.head ? 1 : 0) +
    (equipped.face ? 1 : 0) +
    (equipped.neck ? 1 : 0) +
    (equipped.outfit ? 1 : 0) +
    (equipped.hand ? 1 : 0)
  );
}

export function pickRandomOutfit(current: EquippedAccessories): EquippedAccessories {
  const heads: HeadAccessoryId[] = [
    'beanie',
    'headphones',
    'beret',
    'crown',
    'sprout',
    'bucket_hat',
    'halo_cloud',
  ];
  const faces: (FaceAccessoryId | null)[] = ['glasses', 'bandaid', 'star_shades', 'heart_stickers', null];
  const necks: (NeckAccessoryId | null)[] = ['scarf', 'bowtie', 'star_necklace', null];
  const outfits: OutfitAccessoryId[] = ['tuxedo', 'dress', 'soccer_jersey', 'basketball_jersey'];
  const hands: HandAccessoryId[] = [
    'mini_plush',
    'star_wand',
    'journal_book',
    'clover_umbrella',
    'glow_lantern',
    'lollipop',
    'ice_cream',
  ];

  const headPool = heads.filter((id) => id !== current.head);
  const outfitPool = outfits.filter((id) => id !== current.outfit);
  const handPool = hands.filter((id) => id !== current.hand);

  const nextHead = headPool[Math.floor(Math.random() * headPool.length)] ?? 'beanie';
  const nextFace = faces[Math.floor(Math.random() * faces.length)] ?? 'glasses';
  const nextNeck = necks[Math.floor(Math.random() * necks.length)] ?? null;
  const nextOutfit = outfitPool[Math.floor(Math.random() * outfitPool.length)] ?? 'soccer_jersey';
  const nextHand = handPool[Math.floor(Math.random() * handPool.length)] ?? 'lollipop';

  return {
    head: nextHead,
    face: nextFace,
    neck: nextNeck,
    outfit: nextOutfit,
    hand: nextHand,
  };
}
