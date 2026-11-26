export type GameScreen = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER' | 'VICTORY';

export type ActiveModal =
  | 'NONE'
  | 'INVENTORY'
  | 'CHARACTER'
  | 'QUESTS'
  | 'DIALOGUE'
  | 'BLACKSMITH'
  | 'MERCHANT';

export type ItemCategory =
  | 'weapon'
  | 'armor'
  | 'accessory'
  | 'consumable'
  | 'material'
  | 'quest';

export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic';

export interface ItemStats {
  attack?: number;
  defense?: number;
  maxHp?: number;
  maxMp?: number;
  critRate?: number; // percentage e.g. 5 = 5%
  critDamage?: number; // percentage e.g. 20 = +20%
  moveSpeed?: number;
  healHp?: number;
  healMp?: number;
}

export interface ItemDefinition {
  id: string;
  name: string;
  description: string;
  category: ItemCategory;
  rarity: ItemRarity;
  iconKey: string;
  stackable: boolean;
  maxStack: number;
  price: number;
  sellPrice: number;
  stats?: ItemStats;
}

export interface InventoryItem {
  itemId: string;
  quantity: number;
  upgradeLevel?: number;
}

export interface EquipmentState {
  weapon: InventoryItem | null;
  armor: InventoryItem | null;
  accessory: InventoryItem | null;
}

export type StatAllocationKey = 'strength' | 'vitality' | 'wisdom';

export interface AllocatedStats {
  strength: number;
  vitality: number;
  wisdom: number;
}

export type Direction8 = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export type CardinalDir = 'north' | 'south' | 'east' | 'west';

export type PlayerAnimAction =
  | 'idle'
  | 'walk'
  | 'run'
  | 'dodge'
  | 'attack'
  | 'heavy_attack'
  | 'skill'
  | 'hurt'
  | 'death'
  | 'interact';

export interface BasePlayerAttributes {
  level: number;
  exp: number;
  expToNext: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  stamina: number;
  maxStamina: number;
  baseAttack: number;
  baseDefense: number;
  baseCritRate: number;
  baseCritDamage: number;
  baseMoveSpeed: number;
  gold: number;
  statPoints: number;
  allocatedStats: AllocatedStats;
}

export interface ComputedPlayerStats {
  level: number;
  exp: number;
  expToNext: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  stamina: number;
  maxStamina: number;
  attack: number;
  defense: number;
  critRate: number;
  critDamage: number;
  moveSpeed: number;
  gold: number;
  statPoints: number;
  allocatedStats: AllocatedStats;
}

export type QuestStatus = 'LOCKED' | 'ACTIVE' | 'READY_TO_TURN_IN' | 'COMPLETED';

export interface QuestObjective {
  id: string;
  description: string;
  type: 'reach_region' | 'talk_npc' | 'kill_enemies' | 'collect_item' | 'defeat_boss';
  targetId: string;
  current: number;
  required: number;
}

export interface QuestReward {
  exp: number;
  gold: number;
  items?: { itemId: string; quantity: number }[];
}

export interface QuestDefinition {
  id: string;
  title: string;
  isSideQuest?: boolean;
  giverNpcId?: string;
  description: string;
  objectives: QuestObjective[];
  rewards: QuestReward;
  nextQuestId?: string;
}

export interface QuestProgressState {
  id: string;
  status: QuestStatus;
  objectives: QuestObjective[];
}

export type EnemyTypeId =
  | 'corrupted_wolf'
  | 'crimson_alpha_wolf'
  | 'forest_goblin'
  | 'arcane_skeleton'
  | 'shadow_knight'
  | 'void_stalker'
  | 'ancient_guardian';

export interface EnemyConfig {
  id: EnemyTypeId;
  name: string;
  isBoss?: boolean;
  isElite?: boolean;
  maxHp: number;
  attack: number;
  defense: number;
  speed: number;
  detectionRange: number;
  attackRange: number;
  attackCooldown: number; // ms
  expReward: number;
  goldMin: number;
  goldMax: number;
  drops: { itemId: string; chance: number; quantity: number }[];
}

export type NpcRole = 'elder' | 'blacksmith' | 'merchant';

export interface NpcDialogueTopic {
  label: string;
  text: string;
}

export interface NpcDefinition {
  id: string;
  name: string;
  title: string;
  role: NpcRole;
  portraitUrl?: string;
  greeting: string;
  loreLines: string[];
  dialogueTopics?: NpcDialogueTopic[];
}

export interface DialogueOption {
  label: string;
  action:
    | 'next'
    | 'topic'
    | 'accept_quest'
    | 'complete_quest'
    | 'open_blacksmith'
    | 'open_merchant'
    | 'close';
  questId?: string;
  topicIndex?: number;
}

export interface DialogueState {
  npcId: string;
  npcName: string;
  npcTitle: string;
  portraitUrl?: string;
  text: string;
  options: DialogueOption[];
}

export type RegionId = 'forest' | 'village' | 'ruins' | 'dungeon';

export interface PickupToast {
  id: string;
  title: string;
  subtitle?: string;
  rarity: ItemRarity | 'quest' | 'system';
  createdAt: number;
}

export interface CooldownState {
  dodgeRemaining: number;
  dodgeMax: number;
  skillRemaining: number;
  skillMax: number;
  heavyRemaining: number;
  heavyMax: number;
}

export interface BossHudState {
  active: boolean;
  name: string;
  subtitle: string;
  hp: number;
  maxHp: number;
  phase: 1 | 2;
}

export interface InteractPrompt {
  label: string;
  sublabel?: string;
}

export interface MiniMapEntity {
  id: string;
  x: number;
  y: number;
  kind: 'player' | 'npc' | 'enemy' | 'boss' | 'chest' | 'portal';
}

export interface AudioSettings {
  muted: boolean;
  volume: number; // 0 to 1
}

export interface SaveData {
  version: number;
  savedAt: string;
  playerPosition: { x: number; y: number };
  currentRegion: RegionId;
  attributes: BasePlayerAttributes;
  inventory: InventoryItem[];
  equipment: EquipmentState;
  quests: Record<string, QuestProgressState>;
  openedChests: string[];
  collectedNodes: string[];
  unlockedGates: string[];
  bossDefeated: boolean;
  enemiesDefeatedTotal: number;
  audioSettings: AudioSettings;
}
