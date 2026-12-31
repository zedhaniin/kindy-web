export type AccessorySlot = 'head' | 'face' | 'neck';

export type HeadAccessoryId = 'beanie' | 'headphones' | 'beret' | 'crown' | 'sprout';
export type FaceAccessoryId = 'glasses' | 'bandaid';
export type NeckAccessoryId = 'scarf' | 'bowtie' | 'star_necklace';

export type AccessoryId = HeadAccessoryId | FaceAccessoryId | NeckAccessoryId;

export interface EquippedAccessories {
  head: HeadAccessoryId | null;
  face: FaceAccessoryId | null;
  neck: NeckAccessoryId | null;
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
};

export const SLOT_SECTIONS: { slot: AccessorySlot; label: string; hint: string }[] = [
  { slot: 'head', label: 'Kepala', hint: '5 pilihan' },
  { slot: 'face', label: 'Wajah', hint: '2 pilihan' },
  { slot: 'neck', label: 'Leher', hint: '3 pilihan' },
];

export const KINDY_ACCESSORIES: AccessoryItem[] = [
  // Kepala (5)
  { id: 'beanie', slot: 'head', label: 'Beanie Rajut', vibe: 'Cozy harian' },
  { id: 'headphones', slot: 'head', label: 'Headphone Cozy', vibe: 'Chill musik' },
  { id: 'beret', slot: 'head', label: 'Topi Baret', vibe: 'Playful santai' },
  { id: 'crown', slot: 'head', label: 'Mahkota Mini', vibe: 'Playful cerah' },
  { id: 'sprout', slot: 'head', label: 'Tunas Daun', vibe: 'Cozy segar' },
  // Wajah (2)
  { id: 'glasses', slot: 'face', label: 'Kacamata Bulat', vibe: 'Cozy harian' },
  { id: 'bandaid', slot: 'face', label: 'Plester Pipi', vibe: 'Playful imut' },
  // Leher (3)
  { id: 'scarf', slot: 'neck', label: 'Syal Hangat', vibe: 'Cozy harian' },
  { id: 'bowtie', slot: 'neck', label: 'Dasi Kupu-Kupu', vibe: 'Playful rapi' },
  { id: 'star_necklace', slot: 'neck', label: 'Kalung Bintang', vibe: 'Pastel lembut' },
];

const VALID_HEAD = new Set<string>(['beanie', 'headphones', 'beret', 'crown', 'sprout']);
const VALID_FACE = new Set<string>(['glasses', 'bandaid']);
const VALID_NECK = new Set<string>(['scarf', 'bowtie', 'star_necklace']);

export function readStoredAccessories(): EquippedAccessories {
  try {
    const raw = window.localStorage.getItem(ACCESSORY_STORAGE_KEY);
    if (!raw) return EMPTY_EQUIPPED;
    const parsed = JSON.parse(raw) as Partial<EquippedAccessories>;
    return {
      head: typeof parsed.head === 'string' && VALID_HEAD.has(parsed.head) ? (parsed.head as HeadAccessoryId) : null,
      face: typeof parsed.face === 'string' && VALID_FACE.has(parsed.face) ? (parsed.face as FaceAccessoryId) : null,
      neck: typeof parsed.neck === 'string' && VALID_NECK.has(parsed.neck) ? (parsed.neck as NeckAccessoryId) : null,
    };
  } catch {
    return EMPTY_EQUIPPED;
  }
}

export function countEquipped(equipped: EquippedAccessories): number {
  return (equipped.head ? 1 : 0) + (equipped.face ? 1 : 0) + (equipped.neck ? 1 : 0);
}

export function pickRandomOutfit(current: EquippedAccessories): EquippedAccessories {
  const heads: HeadAccessoryId[] = ['beanie', 'headphones', 'beret', 'crown', 'sprout'];
  const faces: (FaceAccessoryId | null)[] = ['glasses', 'bandaid', null];
  const necks: NeckAccessoryId[] = ['scarf', 'bowtie', 'star_necklace'];

  const headPool = heads.filter((id) => id !== current.head);
  const neckPool = necks.filter((id) => id !== current.neck);

  const nextHead = headPool[Math.floor(Math.random() * headPool.length)] ?? 'beanie';
  const nextFace = faces[Math.floor(Math.random() * faces.length)] ?? 'glasses';
  const nextNeck = neckPool[Math.floor(Math.random() * neckPool.length)] ?? 'scarf';

  return {
    head: nextHead,
    face: nextFace,
    neck: nextNeck,
  };
}
