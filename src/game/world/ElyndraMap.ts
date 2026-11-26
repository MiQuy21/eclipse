import { EnemyTypeId, RegionId } from '../../types/game';

export const TILE_SIZE = 32;
export const MAP_COLS = 80;
export const MAP_ROWS = 56;
export const WORLD_WIDTH = MAP_COLS * TILE_SIZE; // 2560
export const WORLD_HEIGHT = MAP_ROWS * TILE_SIZE; // 1792

export enum TileType {
  GRASS = 0,
  PATH = 1,
  WATER = 2,
  BRIDGE = 3,
  COBBLESTONE = 4,
  RUIN_FLOOR = 5,
  WALL_TREE = 6,
  WALL_ROCK = 7,
  WALL_RUIN = 8,
  ARENA_FLOOR = 9,
}

export type PropKind =
  | 'tree'
  | 'crystal_tree'
  | 'rock'
  | 'house'
  | 'tavern'
  | 'forge'
  | 'stall'
  | 'well'
  | 'pillar'
  | 'broken_pillar'
  | 'statue'
  | 'shrine'
  | 'lantern'
  | 'torch'
  | 'mushroom'
  | 'crystal_cluster';

export interface PropSpawn {
  id: string;
  kind: PropKind;
  tx: number;
  ty: number;
  solid: boolean;
  radius?: number;
  hasOcclusionTop?: boolean;
}

export interface GroundDetailSpawn {
  id: string;
  kind: 'flower_blue' | 'flower_gold' | 'clover' | 'pebbles' | 'moss' | 'rune_decal';
  tx: number;
  ty: number;
}

export interface WaterfallSpawn {
  id: string;
  tx: number;
  ty: number;
}

export interface TrapSpawn {
  id: string;
  tx: number;
  ty: number;
  damage: number;
}

export interface ChestSpawn {
  id: string;
  tx: number;
  ty: number;
  label: string;
  hidden?: boolean;
  expReward?: number;
  items: { itemId: string; quantity: number }[];
  gold: number;
}

export interface CollectibleSpawn {
  id: string;
  tx: number;
  ty: number;
  itemId: string;
  quantity: number;
  expReward?: number;
  visual: 'crystal' | 'herb' | 'ore' | 'sunstone' | 'void' | 'starherb';
}

export interface EnemySpawn {
  id: string;
  type: EnemyTypeId;
  tx: number;
  ty: number;
}

export interface NpcSpawn {
  id: string;
  tx: number;
  ty: number;
}

export interface GateSpawn {
  id: string;
  tx: number;
  ty: number;
  widthTiles: number;
  heightTiles: number;
  requiredItemId: string;
  label: string;
}

export interface PortalSpawn {
  id: string;
  tx: number;
  ty: number;
  label: string;
}

export interface ElyndraWorldLayout {
  tiles: TileType[][];
  groundDetails: GroundDetailSpawn[];
  waterfalls: WaterfallSpawn[];
  traps: TrapSpawn[];
  props: PropSpawn[];
  chests: ChestSpawn[];
  collectibles: CollectibleSpawn[];
  enemies: EnemySpawn[];
  npcs: NpcSpawn[];
  gates: GateSpawn[];
  portal: PortalSpawn;
  fountain: { tx: number; ty: number };
  dungeonShrine: { tx: number; ty: number };
}

export function getRegionAtWorldPos(x: number, y: number): RegionId {
  const tx = Math.floor(x / TILE_SIZE);
  const ty = Math.floor(y / TILE_SIZE);
  if (tx >= 56 && ty >= 3 && ty <= 52) return 'dungeon';
  if (tx >= 41) return 'ruins';
  if (ty <= 23 && tx <= 39) return 'village';
  return 'forest';
}

export function isPlayerInBossArena(x: number, y: number): boolean {
  const tx = x / TILE_SIZE;
  const ty = y / TILE_SIZE;
  return tx >= 57.5 && tx <= 77 && ty >= 14 && ty <= 41;
}

export function buildElyndraMap(): ElyndraWorldLayout {
  const tiles: TileType[][] = Array.from({ length: MAP_ROWS }, () =>
    Array.from({ length: MAP_COLS }, () => TileType.GRASS)
  );

  const fillRect = (x0: number, y0: number, x1: number, y1: number, type: TileType) => {
    for (let y = Math.max(0, y0); y <= Math.min(MAP_ROWS - 1, y1); y++) {
      for (let x = Math.max(0, x0); x <= Math.min(MAP_COLS - 1, x1); x++) {
        tiles[y][x] = type;
      }
    }
  };

  // World Border walls
  fillRect(0, 0, MAP_COLS - 1, 1, TileType.WALL_TREE);
  fillRect(0, MAP_ROWS - 2, MAP_COLS - 1, MAP_ROWS - 1, TileType.WALL_TREE);
  fillRect(0, 0, 1, MAP_ROWS - 1, TileType.WALL_TREE);
  fillRect(MAP_COLS - 2, 0, MAP_COLS - 1, MAP_ROWS - 1, TileType.WALL_RUIN);

  // River separating Ancient Forest (south) & Abandoned Village (north)
  fillRect(2, 24, 38, 26, TileType.WATER);
  // River flowing east-south border between Village & Ruins
  fillRect(38, 2, 39, 25, TileType.WATER);

  // Wooden bridge connecting Forest -> Village
  fillRect(16, 24, 19, 26, TileType.BRIDGE);

  // Stone wall dividing Forest/Village from Ancient Ruins (with gate at y=28..30)
  fillRect(40, 2, 40, 27, TileType.WALL_RUIN);
  fillRect(40, 31, 40, MAP_ROWS - 3, TileType.WALL_RUIN);

  // Village Plaza (cobblestone) & stone roads
  fillRect(10, 8, 28, 20, TileType.COBBLESTONE);
  fillRect(16, 21, 19, 23, TileType.PATH);
  fillRect(9, 14, 10, 16, TileType.PATH);
  // Hidden northeast village trail
  fillRect(29, 7, 35, 9, TileType.PATH);

  // Ancient Forest winding mossy paths
  fillRect(7, 40, 13, 44, TileType.PATH); // Start clearing
  fillRect(12, 33, 18, 42, TileType.PATH);
  fillRect(16, 27, 19, 34, TileType.PATH); // North to bridge
  fillRect(18, 34, 34, 37, TileType.PATH); // East forest road
  fillRect(33, 28, 39, 37, TileType.PATH); // Approach to Ancient Ruins Gate
  // Hidden path south-west to Forest Alcove
  fillRect(5, 45, 9, 50, TileType.PATH);
  // Hidden path south-east to Forest Shrine (holds Ancient Key!)
  fillRect(24, 38, 26, 47, TileType.PATH);
  fillRect(26, 45, 36, 49, TileType.PATH);

  // Ancient Ruins Floors (x: 41..56)
  fillRect(41, 6, 56, 49, TileType.RUIN_FLOOR);
  // Ruin inner walls creating atmospheric corridors & chambers
  fillRect(44, 6, 44, 18, TileType.WALL_RUIN);
  fillRect(44, 37, 44, 49, TileType.WALL_RUIN);
  fillRect(51, 6, 51, 20, TileType.WALL_RUIN);
  fillRect(51, 35, 51, 49, TileType.WALL_RUIN);

  // --- MULTI-WING DUNGEON COMPLEX (x: 56..77, y: 3..52) ---
  fillRect(57, 14, 77, 41, TileType.ARENA_FLOOR); // Central Boss Arena
  fillRect(58, 4, 75, 12, TileType.RUIN_FLOOR); // Northern Dungeon Crypt
  fillRect(58, 43, 75, 52, TileType.RUIN_FLOOR); // Southern Void Sanctum

  fillRect(56, 2, 77, 3, TileType.WALL_RUIN);
  fillRect(56, 53, 77, 54, TileType.WALL_RUIN);
  fillRect(57, 4, 57, 13, TileType.WALL_RUIN);
  fillRect(57, 42, 57, 52, TileType.WALL_RUIN);
  fillRect(76, 4, 77, 13, TileType.WALL_RUIN);
  fillRect(76, 42, 77, 52, TileType.WALL_RUIN);
  fillRect(77, 14, 77, 41, TileType.WALL_RUIN);

  // Walls separating Arena from North Crypt (doorway x: 65..67)
  fillRect(56, 12, 64, 13, TileType.WALL_RUIN);
  fillRect(68, 12, 77, 13, TileType.WALL_RUIN);
  fillRect(65, 12, 67, 13, TileType.ARENA_FLOOR);

  // Walls separating Arena from South Sanctum (doorway x: 65..67)
  fillRect(56, 42, 64, 43, TileType.WALL_RUIN);
  fillRect(68, 42, 77, 43, TileType.WALL_RUIN);
  fillRect(65, 42, 67, 43, TileType.ARENA_FLOOR);

  // West Arena entrance from Ruins (doorway y: 25..30)
  fillRect(56, 14, 56, 24, TileType.WALL_RUIN);
  fillRect(56, 31, 56, 41, TileType.WALL_RUIN);

  const props: PropSpawn[] = [];
  let propCounter = 0;
  const addProp = (
    kind: PropKind,
    tx: number,
    ty: number,
    solid = true,
    radius = 12,
    hasOcclusionTop = false
  ) => {
    props.push({ id: `prop_${propCounter++}`, kind, tx, ty, solid, radius, hasOcclusionTop });
  };

  // Forest trees & crystal trees (Y-sorted with occlusion canopies!)
  const treeCoords: [number, number, boolean][] = [
    [5, 36, false], [5, 43, true], [9, 32, false], [11, 47, false],
    [15, 46, true], [20, 42, false], [21, 30, false], [24, 29, true],
    [28, 31, false], [31, 41, false], [35, 40, true], [28, 42, false],
    [6, 29, true], [11, 28, false], [29, 28, false], [35, 22, true],
    [14, 31, false], [22, 39, true], [33, 39, false], [8, 36, false],
    // Village outskirts trees
    [6, 6, false], [7, 14, true], [6, 20, false], [31, 5, false],
    [33, 12, true], [32, 19, false], [23, 5, false], [13, 5, true],
    // Hidden shrine crystal trees
    [37, 44, true], [37, 50, true], [28, 51, false], [4, 51, true],
  ];
  for (const [tx, ty, crystal] of treeCoords) {
    addProp(crystal ? 'crystal_tree' : 'tree', tx, ty, true, 12, true);
  }

  // Mossy rocks
  const rockCoords: [number, number][] = [
    [14, 39], [22, 37], [30, 39], [37, 34], [22, 48], [32, 43],
    [9, 21], [29, 21], [35, 16], [10, 46], [30, 48],
  ];
  for (const [tx, ty] of rockCoords) {
    addProp('rock', tx, ty, true, 12, false);
  }

  // Luminous Forest Mushrooms & Glowing Crystal Clusters (decorative magic accents)
  const mushroomCoords: [number, number][] = [
    [8, 40], [13, 45], [7, 48], [23, 41], [32, 45], [35, 48], [15, 29], [28, 33],
  ];
  for (const [tx, ty] of mushroomCoords) {
    addProp('mushroom', tx, ty, false, 8, false);
  }

  const crystalClusterCoords: [number, number][] = [
    [36, 48], [42, 16], [42, 39], [49, 10], [53, 38], [58, 22], [58, 33], [74, 21], [74, 34],
  ];
  for (const [tx, ty] of crystalClusterCoords) {
    addProp('crystal_cluster', tx, ty, true, 11, false);
  }

  // Village Architecture (Houses & Tavern have separate occluded roof tops!)
  addProp('house', 11, 10, true, 26, true);
  addProp('house', 25, 10, true, 26, true);
  addProp('tavern', 11, 16, false, 0, false); // keep clear around blacksmith
  props.pop(); // replace cleanly with tavern in north-west village
  addProp('tavern', 20, 9, true, 26, true);
  addProp('forge', 12, 17, true, 20, false); // Near Blacksmith Kael
  addProp('stall', 25, 17, true, 18, false); // Near Merchant Lyra
  addProp('well', 15, 13, true, 14, false); // Village Stone Well
  addProp('shrine', 18, 12, true, 16, false); // Village Healing Fountain

  // Dungeon Healing Shrine inside Northern Crypt entrance
  addProp('shrine', 60, 10, true, 15, false);

  // Village Lanterns
  const lanterns: [number, number][] = [
    [15, 22], [20, 22], [15, 15], [21, 15], [14, 19], [23, 19], [28, 13], [10, 13],
  ];
  for (const [tx, ty] of lanterns) {
    addProp('lantern', tx, ty, false, 6, false);
  }

  // Dungeon & Ruins Torches (flickering fire + smoke!)
  const torches: [number, number][] = [
    [42, 26], [42, 31], [55, 25], [55, 30],
    [64, 14], [68, 14], [64, 41], [68, 41],
    [59, 6], [73, 6], [59, 50], [73, 50],
  ];
  for (const [tx, ty] of torches) {
    addProp('torch', tx, ty, false, 6, false);
  }

  // Ruins & Dungeon Pillars, Broken Pillars & Ruined Statues
  const pillars: [number, number][] = [
    [46, 22], [46, 33], [49, 22], [49, 33],
    [61, 19], [61, 36], [71, 19], [71, 36],
  ];
  for (const [tx, ty] of pillars) {
    addProp('pillar', tx, ty, true, 12, true);
  }

  const brokenPillars: [number, number][] = [
    [47, 11], [48, 44], [63, 6], [70, 6], [62, 46], [71, 46],
  ];
  for (const [tx, ty] of brokenPillars) {
    addProp('broken_pillar', tx, ty, true, 12, false);
  }

  const statues: [number, number][] = [
    [43, 22], [43, 34], [53, 27], [74, 27],
  ];
  for (const [tx, ty] of statues) {
    addProp('statue', tx, ty, true, 13, true);
  }

  // Ground Layer 2 Details (flowers, clover, pebbles, moss, runes)
  const groundDetails: GroundDetailSpawn[] = [];
  let gdIdx = 0;
  for (let ty = 3; ty < MAP_ROWS - 3; ty++) {
    for (let tx = 3; tx < MAP_COLS - 3; tx++) {
      const tile = tiles[ty][tx];
      const hash = (tx * 73856093) ^ (ty * 19349663);
      const r = Math.abs(hash) % 100;
      if (tile === TileType.GRASS) {
        if (r < 6) groundDetails.push({ id: `gd_${gdIdx++}`, kind: 'flower_blue', tx, ty });
        else if (r < 11) groundDetails.push({ id: `gd_${gdIdx++}`, kind: 'flower_gold', tx, ty });
        else if (r < 19) groundDetails.push({ id: `gd_${gdIdx++}`, kind: 'clover', tx, ty });
        else if (r < 23) groundDetails.push({ id: `gd_${gdIdx++}`, kind: 'moss', tx, ty });
      } else if (tile === TileType.PATH && r < 15) {
        groundDetails.push({ id: `gd_${gdIdx++}`, kind: 'pebbles', tx, ty });
      } else if ((tile === TileType.RUIN_FLOOR || tile === TileType.ARENA_FLOOR) && r < 10) {
        groundDetails.push({
          id: `gd_${gdIdx++}`,
          kind: r < 5 ? 'rune_decal' : 'moss',
          tx,
          ty,
        });
      }
    }
  }

  // Animated Waterfalls at river bends
  const waterfalls: WaterfallSpawn[] = [
    { id: 'wf_river_east', tx: 38, ty: 24 },
    { id: 'wf_river_north', tx: 38, ty: 10 },
  ];

  // Dungeon Floor Traps (clear visual spikes/runes inside North Crypt & South Sanctum)
  const traps: TrapSpawn[] = [
    { id: 'trap_crypt_1', tx: 64, ty: 9, damage: 14 },
    { id: 'trap_crypt_2', tx: 69, ty: 9, damage: 14 },
    { id: 'trap_sanctum_1', tx: 64, ty: 47, damage: 16 },
    { id: 'trap_sanctum_2', tx: 69, ty: 48, damage: 16 },
  ];

  // NPCs in Abandoned Village
  const npcs: NpcSpawn[] = [
    { id: 'elder_eldrin', tx: 18, ty: 15 },
    { id: 'blacksmith_kael', tx: 14, ty: 17 },
    { id: 'merchant_lyra', tx: 23, ty: 17 },
  ];

  // Treasure Chests & Hidden Treasures (exact IDs preserved for saves!)
  const chests: ChestSpawn[] = [
    {
      id: 'chest_forest_start',
      tx: 14,
      ty: 44,
      label: 'Rương Thám Hiểm Rừng',
      expReward: 25,
      gold: 40,
      items: [
        { itemId: 'small_health_potion', quantity: 2 },
        { itemId: 'forest_essence', quantity: 2 },
      ],
    },
    {
      id: 'chest_village_supply',
      tx: 27,
      ty: 13,
      label: 'Rương Tiếp Tế Ngôi Làng',
      expReward: 25,
      gold: 55,
      items: [
        { itemId: 'mana_potion', quantity: 2 },
        { itemId: 'iron_ore', quantity: 3 },
      ],
    },
    {
      id: 'chest_shrine_key',
      tx: 34,
      ty: 47,
      label: 'Rương Đền Rừng Bí Ẩn',
      expReward: 45,
      gold: 90,
      items: [
        { itemId: 'ancient_key', quantity: 1 },
        { itemId: 'sapphire_ring', quantity: 1 },
        { itemId: 'healing_elixir', quantity: 1 },
      ],
    },
    {
      id: 'chest_ruins_moonsteel',
      tx: 47,
      ty: 13,
      label: 'Rương Kho Báu Tàn Tích',
      expReward: 50,
      gold: 130,
      items: [
        { itemId: 'moonsteel_blade', quantity: 1 },
        { itemId: 'ancient_fragment', quantity: 2 },
        { itemId: 'magic_crystal', quantity: 2 },
      ],
    },
    {
      id: 'hidden_chest_forest_grove',
      tx: 6,
      ty: 49,
      label: 'Kho Báu Ẩn Góc Rừng Tây Nam',
      hidden: true,
      expReward: 55,
      gold: 110,
      items: [
        { itemId: 'forest_ranger_cloak', quantity: 1 },
        { itemId: 'starlight_herb', quantity: 2 },
        { itemId: 'small_health_potion', quantity: 2 },
      ],
    },
    {
      id: 'hidden_chest_village_north',
      tx: 34,
      ty: 6,
      label: 'Kho Báu Ẩn Sau Rặng Cây Làng Cổ',
      hidden: true,
      expReward: 55,
      gold: 120,
      items: [
        { itemId: 'bloodstone_pendant', quantity: 1 },
        { itemId: 'starlight_tonic', quantity: 1 },
        { itemId: 'iron_ore', quantity: 2 },
      ],
    },
    {
      id: 'hidden_chest_ruins_vault',
      tx: 54,
      ty: 9,
      label: 'Kho Báu Ẩn Mật Phòng Tàn Tích',
      hidden: true,
      expReward: 75,
      gold: 180,
      items: [
        { itemId: 'solar_astrolabe', quantity: 1 },
        { itemId: 'sunfire_greatsword', quantity: 1 },
        { itemId: 'sunstone_shard', quantity: 2 },
      ],
    },
    {
      id: 'hidden_chest_ruins_altar',
      tx: 47,
      ty: 47,
      label: 'Kho Báu Ẩn Tế Đàn Nam Tàn Tích',
      hidden: true,
      expReward: 70,
      gold: 165,
      items: [
        { itemId: 'eclipse_tablet', quantity: 1 },
        { itemId: 'sunstone_shard', quantity: 2 },
        { itemId: 'healing_elixir', quantity: 1 },
      ],
    },
    {
      id: 'hidden_chest_dungeon_crypt',
      tx: 72,
      ty: 7,
      label: 'Kho Báu Bắc Mật Thất Hầm Ngục',
      hidden: true,
      expReward: 95,
      gold: 220,
      items: [
        { itemId: 'lunar_prism', quantity: 1 },
        { itemId: 'astral_archmage_robe', quantity: 1 },
        { itemId: 'void_heart', quantity: 2 },
      ],
    },
    {
      id: 'hidden_chest_dungeon_sanctum',
      tx: 73,
      ty: 48,
      label: 'Kho Báu Tế Đàn Hư Không Hầm Ngục',
      hidden: true,
      expReward: 120,
      gold: 260,
      items: [
        { itemId: 'astral_claymore', quantity: 1 },
        { itemId: 'void_heart', quantity: 2 },
        { itemId: 'starlight_tonic', quantity: 2 },
      ],
    },
  ];

  const collectibles: CollectibleSpawn[] = [
    { id: 'node_essence_1', tx: 10, ty: 38, itemId: 'forest_essence', quantity: 1, expReward: 12, visual: 'herb' },
    { id: 'node_essence_2', tx: 21, ty: 35, itemId: 'forest_essence', quantity: 1, expReward: 12, visual: 'herb' },
    { id: 'node_starherb_1', tx: 8, ty: 50, itemId: 'starlight_herb', quantity: 1, expReward: 22, visual: 'starherb' },
    { id: 'node_starherb_2', tx: 35, ty: 8, itemId: 'starlight_herb', quantity: 1, expReward: 22, visual: 'starherb' },
    { id: 'node_starherb_3', tx: 62, ty: 10, itemId: 'starlight_herb', quantity: 2, expReward: 26, visual: 'starherb' },
    { id: 'node_ore_1', tx: 29, ty: 34, itemId: 'iron_ore', quantity: 2, expReward: 14, visual: 'ore' },
    { id: 'node_ore_2', tx: 26, ty: 44, itemId: 'iron_ore', quantity: 2, expReward: 14, visual: 'ore' },
    { id: 'node_sunstone_1', tx: 53, ty: 14, itemId: 'sunstone_shard', quantity: 1, expReward: 28, visual: 'sunstone' },
    { id: 'node_sunstone_2', tx: 60, ty: 7, itemId: 'sunstone_shard', quantity: 2, expReward: 32, visual: 'sunstone' },
    { id: 'node_crystal_1', tx: 36, ty: 46, itemId: 'magic_crystal', quantity: 1, expReward: 18, visual: 'crystal' },
    { id: 'node_crystal_2', tx: 46, ty: 43, itemId: 'magic_crystal', quantity: 2, expReward: 22, visual: 'crystal' },
    { id: 'node_fragment_1', tx: 48, ty: 10, itemId: 'ancient_fragment', quantity: 2, expReward: 26, visual: 'crystal' },
    { id: 'node_void_1', tx: 60, ty: 49, itemId: 'void_heart', quantity: 1, expReward: 38, visual: 'void' },
  ];

  const enemies: EnemySpawn[] = [
    { id: 'enemy_wolf_1', type: 'corrupted_wolf', tx: 16, ty: 37 },
    { id: 'enemy_wolf_2', type: 'corrupted_wolf', tx: 24, ty: 35 },
    { id: 'enemy_goblin_1', type: 'forest_goblin', tx: 28, ty: 36 },
    { id: 'enemy_goblin_2', type: 'forest_goblin', tx: 34, ty: 32 },
    { id: 'enemy_wolf_3', type: 'corrupted_wolf', tx: 26, ty: 42 },
    { id: 'enemy_alpha_wolf_1', type: 'crimson_alpha_wolf', tx: 31, ty: 46 },
    { id: 'enemy_skel_1', type: 'arcane_skeleton', tx: 46, ty: 26 },
    { id: 'enemy_skel_2', type: 'arcane_skeleton', tx: 48, ty: 30 },
    { id: 'enemy_alpha_wolf_2', type: 'crimson_alpha_wolf', tx: 46, ty: 18 },
    { id: 'enemy_shadow_1', type: 'shadow_knight', tx: 47, ty: 43 },
    { id: 'enemy_skel_3', type: 'arcane_skeleton', tx: 53, ty: 24 },
    { id: 'enemy_shadow_2', type: 'shadow_knight', tx: 59, ty: 27 },
    { id: 'enemy_void_1', type: 'void_stalker', tx: 66, ty: 8 },
    { id: 'enemy_shadow_3', type: 'shadow_knight', tx: 63, ty: 47 },
    { id: 'enemy_void_2', type: 'void_stalker', tx: 70, ty: 47 },
    { id: 'boss_ancient_guardian', type: 'ancient_guardian', tx: 69, ty: 27 },
  ];

  const gates: GateSpawn[] = [
    {
      id: 'gate_ancient_ruins',
      tx: 40,
      ty: 28,
      widthTiles: 1,
      heightTiles: 3,
      requiredItemId: 'ancient_key',
      label: 'Cổng Phong Ấn Tàn Tích',
    },
  ];

  const portal: PortalSpawn = {
    id: 'dungeon_portal',
    tx: 75,
    ty: 27,
    label: 'Lối Vào Hầm Ngục Vĩnh Hằng',
  };

  return {
    tiles,
    groundDetails,
    waterfalls,
    traps,
    props,
    chests,
    collectibles,
    enemies,
    npcs,
    gates,
    portal,
    fountain: { tx: 18, ty: 12 },
    dungeonShrine: { tx: 60, ty: 10 },
  };
}
