import { ITEMS } from '../../data/items';
import { NPCS } from '../../data/npcs';
import { QUESTS, QUEST_ORDER } from '../../data/quests';
import {
  ActiveModal,
  AudioSettings,
  BasePlayerAttributes,
  BossHudState,
  ComputedPlayerStats,
  CooldownState,
  DialogueOption,
  DialogueState,
  EquipmentState,
  GameScreen,
  InteractPrompt,
  InventoryItem,
  MiniMapEntity,
  PickupToast,
  QuestProgressState,
  RegionId,
  SaveData,
  StatAllocationKey,
} from '../../types/game';
import { soundEngine } from '../audio/SoundEngine';

export const MAX_UPGRADE_LEVEL = 7;

export interface UpgradeRequirement {
  gold: number;
  materials: { itemId: string; quantity: number }[];
}

export function getUpgradeRequirement(currentLevel: number): UpgradeRequirement {
  switch (currentLevel) {
    case 0:
      return { gold: 45, materials: [{ itemId: 'iron_ore', quantity: 1 }] };
    case 1:
      return { gold: 80, materials: [{ itemId: 'iron_ore', quantity: 2 }] };
    case 2:
      return {
        gold: 125,
        materials: [
          { itemId: 'iron_ore', quantity: 2 },
          { itemId: 'magic_crystal', quantity: 1 },
        ],
      };
    case 3:
      return {
        gold: 175,
        materials: [
          { itemId: 'iron_ore', quantity: 3 },
          { itemId: 'magic_crystal', quantity: 2 },
        ],
      };
    case 4:
      return {
        gold: 240,
        materials: [
          { itemId: 'magic_crystal', quantity: 2 },
          { itemId: 'sunstone_shard', quantity: 1 },
        ],
      };
    case 5:
      return {
        gold: 320,
        materials: [
          { itemId: 'sunstone_shard', quantity: 2 },
          { itemId: 'void_heart', quantity: 1 },
        ],
      };
    default:
      return {
        gold: 420,
        materials: [
          { itemId: 'sunstone_shard', quantity: 3 },
          { itemId: 'void_heart', quantity: 2 },
        ],
      };
  }
}

export interface CraftRecipe {
  itemId: string;
  gold: number;
  materials: { itemId: string; quantity: number }[];
}

export const FORGE_RECIPES: CraftRecipe[] = [
  {
    itemId: 'sunfire_greatsword',
    gold: 160,
    materials: [
      { itemId: 'iron_ore', quantity: 3 },
      { itemId: 'sunstone_shard', quantity: 2 },
      { itemId: 'ancient_fragment', quantity: 1 },
    ],
  },
  {
    itemId: 'astral_archmage_robe',
    gold: 150,
    materials: [
      { itemId: 'magic_crystal', quantity: 2 },
      { itemId: 'ancient_fragment', quantity: 2 },
      { itemId: 'sunstone_shard', quantity: 1 },
    ],
  },
  {
    itemId: 'eclipse_talisman',
    gold: 200,
    materials: [
      { itemId: 'magic_crystal', quantity: 2 },
      { itemId: 'ancient_fragment', quantity: 2 },
      { itemId: 'void_heart', quantity: 2 },
    ],
  },
];

export const ALCHEMY_RECIPES: CraftRecipe[] = [
  {
    itemId: 'small_health_potion',
    gold: 10,
    materials: [{ itemId: 'forest_essence', quantity: 2 }],
  },
  {
    itemId: 'healing_elixir',
    gold: 25,
    materials: [
      { itemId: 'forest_essence', quantity: 2 },
      { itemId: 'small_health_potion', quantity: 1 },
    ],
  },
  {
    itemId: 'starlight_tonic',
    gold: 30,
    materials: [
      { itemId: 'starlight_herb', quantity: 1 },
      { itemId: 'mana_potion', quantity: 1 },
    ],
  },
];

const SAVE_STORAGE_KEY = 'eclipse_song_of_eternity_save_v1';

export const REGION_NAMES: Record<RegionId, string> = {
  forest: 'Khu Rừng Cổ Đại',
  village: 'Ngôi Làng Bị Bỏ Hoang',
  ruins: 'Tàn Tích Cổ Đại',
  dungeon: 'Lối Vào Hầm Ngục Nhật Thực',
};

function createInitialQuests(): Record<string, QuestProgressState> {
  const map: Record<string, QuestProgressState> = {};
  for (const id of QUEST_ORDER) {
    const def = QUESTS[id];
    map[id] = {
      id,
      status: id === 'q1_awakening' ? 'ACTIVE' : 'LOCKED',
      objectives: def.objectives.map((o) => ({ ...o })),
    };
  }
  return map;
}

function createInitialAttributes(): BasePlayerAttributes {
  return {
    level: 1,
    exp: 0,
    expToNext: 100,
    hp: 160,
    maxHp: 160,
    mp: 100,
    maxMp: 100,
    stamina: 100,
    maxStamina: 100,
    baseAttack: 20,
    baseDefense: 8,
    baseCritRate: 10,
    baseCritDamage: 155,
    baseMoveSpeed: 230,
    gold: 60,
    statPoints: 0,
    allocatedStats: {
      strength: 0,
      vitality: 0,
      wisdom: 0,
    },
  };
}

function createInitialInventory(): InventoryItem[] {
  return [
    { itemId: 'small_health_potion', quantity: 3 },
    { itemId: 'mana_potion', quantity: 2 },
    { itemId: 'iron_ore', quantity: 2 },
  ];
}

function createInitialEquipment(): EquipmentState {
  return {
    weapon: { itemId: 'apprentice_sword', quantity: 1, upgradeLevel: 0 },
    armor: { itemId: 'traveler_coat', quantity: 1, upgradeLevel: 0 },
    accessory: null,
  };
}

export interface StoreSnapshot {
  screen: GameScreen;
  activeModal: ActiveModal;
  hasSave: boolean;
  playerPosition: { x: number; y: number };
  currentRegion: RegionId;
  attributes: BasePlayerAttributes;
  computedStats: ComputedPlayerStats;
  inventory: InventoryItem[];
  equipment: EquipmentState;
  quests: Record<string, QuestProgressState>;
  openedChests: string[];
  collectedNodes: string[];
  unlockedGates: string[];
  bossDefeated: boolean;
  enemiesDefeatedTotal: number;
  toasts: PickupToast[];
  cooldowns: CooldownState;
  bossHud: BossHudState;
  interactPrompt: InteractPrompt | null;
  dialogue: DialogueState | null;
  miniMapEntities: MiniMapEntity[];
  audioSettings: AudioSettings;
  worldResetNonce: number;
  lastSavedMessage: string | null;
}

type Listener = (snapshot: StoreSnapshot) => void;

class GameStore {
  private screen: GameScreen = 'TITLE_MENU';
  private activeModal: ActiveModal = 'NONE';
  private playerPosition = { x: 304, y: 1360 };
  private currentRegion: RegionId = 'forest';
  private attributes: BasePlayerAttributes = createInitialAttributes();
  private inventory: InventoryItem[] = createInitialInventory();
  private equipment: EquipmentState = createInitialEquipment();
  private quests: Record<string, QuestProgressState> = createInitialQuests();
  private openedChests: string[] = [];
  private collectedNodes: string[] = [];
  private unlockedGates: string[] = [];
  private bossDefeated = false;
  private enemiesDefeatedTotal = 0;
  private toasts: PickupToast[] = [];
  private cooldowns: CooldownState = {
    dodgeRemaining: 0,
    dodgeMax: 850,
    skillRemaining: 0,
    skillMax: 4200,
    heavyRemaining: 0,
    heavyMax: 900,
  };
  private bossHud: BossHudState = {
    active: false,
    name: 'Vệ Thần Cổ Đại',
    subtitle: 'Kẻ Canh Gác Nhật Thực',
    hp: 980,
    maxHp: 980,
    phase: 1,
  };
  private interactPrompt: InteractPrompt | null = null;
  private dialogue: DialogueState | null = null;
  private miniMapEntities: MiniMapEntity[] = [];
  private audioSettings: AudioSettings = { muted: false, volume: 0.55 };
  private worldResetNonce = 0;
  private lastSavedMessage: string | null = null;

  private listeners = new Set<Listener>();

  constructor() {
    soundEngine.setSettings(this.audioSettings);
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((l) => l(snap));
  }

  public checkHasSave(): boolean {
    try {
      return Boolean(localStorage.getItem(SAVE_STORAGE_KEY));
    } catch {
      return false;
    }
  }

  public getComputedStats(): ComputedPlayerStats {
    const alloc = this.attributes.allocatedStats ?? { strength: 0, vitality: 0, wisdom: 0 };
    let attack = this.attributes.baseAttack + alloc.strength * 3;
    let defense = this.attributes.baseDefense + alloc.vitality * 2;
    let maxHp = this.attributes.maxHp + alloc.vitality * 20;
    let maxMp = this.attributes.maxMp + alloc.wisdom * 12;
    let critRate = this.attributes.baseCritRate + alloc.wisdom * 2;
    let critDamage = this.attributes.baseCritDamage + alloc.wisdom * 5;
    let moveSpeed = this.attributes.baseMoveSpeed;

    const slots: (InventoryItem | null)[] = [
      this.equipment.weapon,
      this.equipment.armor,
      this.equipment.accessory,
    ];

    for (const eq of slots) {
      if (!eq) continue;
      const def = ITEMS[eq.itemId];
      if (!def?.stats) continue;
      const upg = eq.upgradeLevel ?? 0;
      if (def.stats.attack) attack += def.stats.attack + upg * 5;
      if (def.stats.defense) defense += def.stats.defense + upg * 3;
      if (def.stats.maxHp) maxHp += def.stats.maxHp + upg * 15;
      if (def.stats.maxMp) maxMp += def.stats.maxMp + upg * 8;
      if (def.stats.critRate) critRate += def.stats.critRate + upg * 1;
      if (def.stats.critDamage) critDamage += def.stats.critDamage + upg * 5;
      if (def.stats.moveSpeed) moveSpeed += def.stats.moveSpeed;
    }

    const hp = Math.min(this.attributes.hp, maxHp);
    const mp = Math.min(this.attributes.mp, maxMp);
    const maxStamina = (this.attributes.maxStamina ?? 100) + alloc.vitality * 5;
    const stamina = Math.min(this.attributes.stamina ?? maxStamina, maxStamina);

    return {
      level: this.attributes.level,
      exp: this.attributes.exp,
      expToNext: this.attributes.expToNext,
      hp,
      maxHp,
      mp,
      maxMp,
      stamina,
      maxStamina,
      attack,
      defense,
      critRate: Math.min(85, critRate),
      critDamage,
      moveSpeed,
      gold: this.attributes.gold,
      statPoints: this.attributes.statPoints ?? 0,
      allocatedStats: { ...alloc },
    };
  }

  public getSnapshot(): StoreSnapshot {
    return {
      screen: this.screen,
      activeModal: this.activeModal,
      hasSave: this.checkHasSave(),
      playerPosition: { ...this.playerPosition },
      currentRegion: this.currentRegion,
      attributes: {
        ...this.attributes,
        allocatedStats: { ...(this.attributes.allocatedStats ?? { strength: 0, vitality: 0, wisdom: 0 }) },
      },
      computedStats: this.getComputedStats(),
      inventory: this.inventory.map((i) => ({ ...i })),
      equipment: {
        weapon: this.equipment.weapon ? { ...this.equipment.weapon } : null,
        armor: this.equipment.armor ? { ...this.equipment.armor } : null,
        accessory: this.equipment.accessory ? { ...this.equipment.accessory } : null,
      },
      quests: Object.fromEntries(
        Object.entries(this.quests).map(([k, q]) => [
          k,
          { ...q, objectives: q.objectives.map((o) => ({ ...o })) },
        ])
      ),
      openedChests: [...this.openedChests],
      collectedNodes: [...this.collectedNodes],
      unlockedGates: [...this.unlockedGates],
      bossDefeated: this.bossDefeated,
      enemiesDefeatedTotal: this.enemiesDefeatedTotal,
      toasts: [...this.toasts],
      cooldowns: { ...this.cooldowns },
      bossHud: { ...this.bossHud },
      interactPrompt: this.interactPrompt ? { ...this.interactPrompt } : null,
      dialogue: this.dialogue ? { ...this.dialogue } : null,
      miniMapEntities: this.miniMapEntities,
      audioSettings: { ...this.audioSettings },
      worldResetNonce: this.worldResetNonce,
      lastSavedMessage: this.lastSavedMessage,
    };
  }

  // Lifecycle & Screens
  public startNewGame(): void {
    this.attributes = createInitialAttributes();
    this.inventory = createInitialInventory();
    this.equipment = createInitialEquipment();
    this.quests = createInitialQuests();
    this.playerPosition = { x: 304, y: 1360 };
    this.currentRegion = 'forest';
    this.openedChests = [];
    this.collectedNodes = [];
    this.unlockedGates = [];
    this.bossDefeated = false;
    this.enemiesDefeatedTotal = 0;
    this.toasts = [];
    this.bossHud.active = false;
    this.interactPrompt = null;
    this.dialogue = null;
    this.activeModal = 'NONE';
    this.screen = 'PLAYING';
    this.worldResetNonce += 1;
    // Ensure initial HP/MP/Stamina matches equipment bonuses
    const stats = this.getComputedStats();
    this.attributes.hp = stats.maxHp;
    this.attributes.mp = stats.maxMp;
    this.attributes.stamina = stats.maxStamina;
    this.pushToast('Hành trình mới bắt đầu', 'Khám phá Khu Rừng Cổ Đại', 'system');
    this.emit();
  }

  public continueGame(): boolean {
    const ok = this.loadGame();
    if (ok) {
      this.screen = 'PLAYING';
      this.activeModal = 'NONE';
      this.worldResetNonce += 1;
      this.pushToast('Đã tiếp tục hành trình', `Vị trí: ${REGION_NAMES[this.currentRegion]}`, 'system');
      this.emit();
    }
    return ok;
  }

  public setScreen(screen: GameScreen): void {
    this.screen = screen;
    if (screen !== 'PLAYING') {
      this.activeModal = 'NONE';
    }
    this.emit();
  }

  public toggleModal(modal: ActiveModal): void {
    if (this.screen !== 'PLAYING') return;
    soundEngine.playUiClick();
    this.activeModal = this.activeModal === modal ? 'NONE' : modal;
    if (this.activeModal === 'NONE') {
      this.dialogue = null;
    }
    this.emit();
  }

  public closeModal(): void {
    this.activeModal = 'NONE';
    this.dialogue = null;
    this.emit();
  }

  public isGameplayPaused(): boolean {
    return this.screen !== 'PLAYING' || this.activeModal !== 'NONE';
  }

  // Audio
  public setAudioSettings(partial: Partial<AudioSettings>): void {
    this.audioSettings = { ...this.audioSettings, ...partial };
    soundEngine.setSettings(this.audioSettings);
    this.emit();
  }

  // Toast Notifications
  public pushToast(title: string, subtitle?: string, rarity: PickupToast['rarity'] = 'system'): void {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    this.toasts = [...this.toasts.slice(-3), { id, title, subtitle, rarity, createdAt: Date.now() }];
    this.emit();
    setTimeout(() => {
      this.toasts = this.toasts.filter((t) => t.id !== id);
      this.emit();
    }, 3400);
  }

  // Player Runtime Sync
  public setPlayerPosition(x: number, y: number): void {
    this.playerPosition = { x, y };
  }

  public setCooldowns(partial: Partial<CooldownState>): void {
    this.cooldowns = { ...this.cooldowns, ...partial };
    this.emit();
  }

  public setInteractPrompt(prompt: InteractPrompt | null): void {
    const prev = this.interactPrompt;
    if (prev?.label === prompt?.label && prev?.sublabel === prompt?.sublabel) return;
    this.interactPrompt = prompt;
    this.emit();
  }

  public setMiniMapEntities(entities: MiniMapEntity[]): void {
    this.miniMapEntities = entities;
    this.emit();
  }

  public setBossHud(bossHud: BossHudState): void {
    this.bossHud = bossHud;
    this.emit();
  }

  // Combat, HP, MP, EXP
  public spendMp(amount: number): boolean {
    if (this.attributes.mp < amount) return false;
    this.attributes.mp = Math.max(0, this.attributes.mp - amount);
    this.emit();
    return true;
  }

  public regenMp(amount: number): void {
    const maxMp = this.getComputedStats().maxMp;
    if (this.attributes.mp < maxMp) {
      this.attributes.mp = Math.min(maxMp, this.attributes.mp + amount);
      this.emit();
    }
  }

  public setStamina(value: number): void {
    const maxStamina = this.getComputedStats().maxStamina;
    this.attributes.stamina = Math.max(0, Math.min(maxStamina, value));
  }

  public spendStamina(amount: number): boolean {
    if (this.attributes.stamina < amount) return false;
    this.attributes.stamina = Math.max(0, this.attributes.stamina - amount);
    this.emit();
    return true;
  }

  public regenStamina(amount: number): void {
    const maxStamina = this.getComputedStats().maxStamina;
    if (this.attributes.stamina < maxStamina) {
      this.attributes.stamina = Math.min(maxStamina, this.attributes.stamina + amount);
    }
  }

  public healPlayer(hpAmount: number, mpAmount = 0): void {
    const stats = this.getComputedStats();
    this.attributes.hp = Math.min(stats.maxHp, this.attributes.hp + hpAmount);
    this.attributes.mp = Math.min(stats.maxMp, this.attributes.mp + mpAmount);
    this.attributes.stamina = stats.maxStamina;
    this.emit();
  }

  public damagePlayer(rawDamage: number): number {
    const stats = this.getComputedStats();
    const mitigated = Math.max(2, Math.round(rawDamage - stats.defense * 0.55));
    this.attributes.hp = Math.max(0, this.attributes.hp - mitigated);
    if (this.attributes.hp <= 0) {
      this.screen = 'GAME_OVER';
      this.activeModal = 'NONE';
      this.bossHud.active = false;
    }
    this.emit();
    return mitigated;
  }

  public reviveAtVillage(): void {
    const stats = this.getComputedStats();
    this.attributes.hp = stats.maxHp;
    this.attributes.mp = stats.maxMp;
    this.attributes.stamina = stats.maxStamina;
    this.playerPosition = { x: 592, y: 560 }; // Village square (32px tile grid)
    this.currentRegion = 'village';
    this.bossHud.active = false;
    this.screen = 'PLAYING';
    this.activeModal = 'NONE';
    this.worldResetNonce += 1;
    this.pushToast('Hồi sinh tại Ngôi Làng', 'Sinh lực và Năng lượng đã được khôi phục', 'system');
    this.emit();
  }

  public gainGold(amount: number): void {
    if (amount <= 0) return;
    this.attributes.gold += amount;
    this.emit();
  }

  public gainExp(amount: number): boolean {
    if (amount <= 0) return false;
    this.attributes.exp += amount;
    let leveledUp = false;
    while (this.attributes.exp >= this.attributes.expToNext) {
      this.attributes.exp -= this.attributes.expToNext;
      this.attributes.level += 1;
      this.attributes.expToNext = Math.round(this.attributes.expToNext * 1.35 + 40);
      this.attributes.maxHp += 26;
      this.attributes.maxMp += 14;
      this.attributes.baseAttack += 4;
      this.attributes.baseDefense += 2;
      this.attributes.baseCritRate = Math.min(40, this.attributes.baseCritRate + 1);
      this.attributes.statPoints = (this.attributes.statPoints ?? 0) + 2;
      const newStats = this.getComputedStats();
      this.attributes.hp = newStats.maxHp;
      this.attributes.mp = newStats.maxMp;
      leveledUp = true;
    }
    if (leveledUp) {
      soundEngine.playLevelUp();
      this.pushToast(
        `Thăng Cấp ${this.attributes.level}!`,
        '+2 Điểm Tiềm Năng (mở Chỉ Số [C] để nâng cấp)',
        'epic'
      );
    }
    this.emit();
    return leveledUp;
  }

  public allocateStatPoint(stat: StatAllocationKey): boolean {
    if ((this.attributes.statPoints ?? 0) <= 0) return false;
    if (!this.attributes.allocatedStats) {
      this.attributes.allocatedStats = { strength: 0, vitality: 0, wisdom: 0 };
    }
    this.attributes.statPoints -= 1;
    this.attributes.allocatedStats[stat] += 1;
    if (stat === 'vitality') {
      this.healPlayer(20, 0);
    } else if (stat === 'wisdom') {
      this.healPlayer(0, 12);
    }
    soundEngine.playUiClick();
    this.emit();
    return true;
  }

  // Inventory & Equipment
  public addItem(itemId: string, quantity = 1, upgradeLevel = 0): void {
    const def = ITEMS[itemId];
    if (!def) return;

    if (def.stackable) {
      const existing = this.inventory.find((slot) => slot.itemId === itemId);
      if (existing) {
        existing.quantity = Math.min(def.maxStack, existing.quantity + quantity);
      } else {
        this.inventory.push({ itemId, quantity });
      }
    } else {
      for (let i = 0; i < quantity; i++) {
        this.inventory.push({ itemId, quantity: 1, upgradeLevel });
      }
    }

    soundEngine.playPickup();
    this.pushToast(
      `Nhận ${def.name}${quantity > 1 ? ` ×${quantity}` : ''}`,
      def.category === 'quest' ? 'Vật phẩm nhiệm vụ' : undefined,
      def.rarity
    );
    this.syncCollectItemQuests();
    this.emit();
  }

  public removeItem(itemId: string, quantity = 1): boolean {
    const idx = this.inventory.findIndex((i) => i.itemId === itemId);
    if (idx === -1) return false;
    const item = this.inventory[idx];
    if (item.quantity < quantity) return false;
    item.quantity -= quantity;
    if (item.quantity <= 0) {
      this.inventory.splice(idx, 1);
    }
    this.emit();
    return true;
  }

  public hasItem(itemId: string, quantity = 1): boolean {
    const total = this.inventory
      .filter((i) => i.itemId === itemId)
      .reduce((sum, i) => sum + i.quantity, 0);
    return total >= quantity;
  }

  public getItemCount(itemId: string): number {
    return this.inventory
      .filter((i) => i.itemId === itemId)
      .reduce((sum, i) => sum + i.quantity, 0);
  }

  public equipFromInventory(index: number): void {
    const slotItem = this.inventory[index];
    if (!slotItem) return;
    const def = ITEMS[slotItem.itemId];
    if (!def) return;

    if (def.category !== 'weapon' && def.category !== 'armor' && def.category !== 'accessory') {
      return;
    }

    const equipKey = def.category;
    const currentlyEquipped = this.equipment[equipKey];
    this.inventory.splice(index, 1);
    if (currentlyEquipped) {
      this.inventory.push(currentlyEquipped);
    }
    this.equipment[equipKey] = slotItem;
    soundEngine.playUiClick();
    this.pushToast(`Đã trang bị ${def.name}`, undefined, def.rarity);
    this.emit();
  }

  public unequipSlot(slot: keyof EquipmentState): void {
    const current = this.equipment[slot];
    if (!current) return;
    this.inventory.push(current);
    this.equipment[slot] = null;
    soundEngine.playUiClick();
    this.emit();
  }

  public useConsumableByIndex(index: number): boolean {
    const slotItem = this.inventory[index];
    if (!slotItem) return false;
    const def = ITEMS[slotItem.itemId];
    if (!def || def.category !== 'consumable') return false;

    const healHp = def.stats?.healHp ?? 0;
    const healMp = def.stats?.healMp ?? 0;
    this.healPlayer(healHp, healMp);

    slotItem.quantity -= 1;
    if (slotItem.quantity <= 0) {
      this.inventory.splice(index, 1);
    }

    soundEngine.playPickup();
    this.pushToast(`Đã dùng ${def.name}`, `+${healHp ? `${healHp} Máu ` : ''}${healMp ? `+${healMp} Năng lượng` : ''}`, 'uncommon');
    this.emit();
    return true;
  }

  public quickUseItem(itemId: string): boolean {
    const idx = this.inventory.findIndex((i) => i.itemId === itemId);
    if (idx === -1) return false;
    return this.useConsumableByIndex(idx);
  }

  public discardInventoryItem(index: number): void {
    const slotItem = this.inventory[index];
    if (!slotItem) return;
    const def = ITEMS[slotItem.itemId];
    if (!def || def.category === 'quest') return;
    this.inventory.splice(index, 1);
    soundEngine.playUiClick();
    this.emit();
  }

  public sortInventory(): void {
    const categoryOrder: Record<string, number> = {
      quest: 0,
      weapon: 1,
      armor: 2,
      accessory: 3,
      consumable: 4,
      material: 5,
    };
    const rarityOrder: Record<string, number> = {
      epic: 0,
      rare: 1,
      uncommon: 2,
      common: 3,
    };
    this.inventory.sort((a, b) => {
      const da = ITEMS[a.itemId];
      const db = ITEMS[b.itemId];
      if (!da || !db) return 0;
      const catDiff = (categoryOrder[da.category] ?? 9) - (categoryOrder[db.category] ?? 9);
      if (catDiff !== 0) return catDiff;
      const rarDiff = (rarityOrder[da.rarity] ?? 9) - (rarityOrder[db.rarity] ?? 9);
      if (rarDiff !== 0) return rarDiff;
      return da.name.localeCompare(db.name, 'vi');
    });
    soundEngine.playUiClick();
    this.emit();
  }

  // World Persistence Flags
  public markChestOpened(chestId: string): void {
    if (!this.openedChests.includes(chestId)) {
      this.openedChests.push(chestId);
      this.emit();
    }
  }

  public markNodeCollected(nodeId: string): void {
    if (!this.collectedNodes.includes(nodeId)) {
      this.collectedNodes.push(nodeId);
      this.emit();
    }
  }

  public unlockGate(gateId: string): void {
    if (!this.unlockedGates.includes(gateId)) {
      this.unlockedGates.push(gateId);
      this.emit();
    }
  }

  // Quests
  public reachRegion(region: RegionId): void {
    const changedRegion = this.currentRegion !== region;
    this.currentRegion = region;
    if (changedRegion) {
      this.pushToast(REGION_NAMES[region], 'Khu vực mới', 'system');
    }

    let updated = false;
    for (const q of Object.values(this.quests)) {
      if (q.status !== 'ACTIVE') continue;
      for (const obj of q.objectives) {
        if (obj.type === 'reach_region' && obj.targetId === region && obj.current < obj.required) {
          obj.current = obj.required;
          updated = true;
        }
      }
      this.checkQuestCompletion(q);
    }
    if (updated || changedRegion) {
      this.emit();
    }
  }

  public recordEnemyKill(enemyId: string): void {
    this.enemiesDefeatedTotal += 1;
    const isDungeonEnemy =
      enemyId === 'shadow_knight' || enemyId === 'void_stalker' || enemyId === 'ancient_guardian';

    for (const q of Object.values(this.quests)) {
      if (q.status !== 'ACTIVE') continue;
      for (const obj of q.objectives) {
        if (obj.type === 'kill_enemies' && obj.current < obj.required) {
          if (
            obj.targetId === 'any_corrupted' ||
            (obj.targetId === 'dungeon_enemies' && isDungeonEnemy) ||
            obj.targetId === enemyId
          ) {
            obj.current += 1;
          }
        }
        if (obj.type === 'defeat_boss' && obj.targetId === enemyId && obj.current < obj.required) {
          obj.current = obj.required;
        }
      }
      this.checkQuestCompletion(q);
    }
    this.emit();
  }

  public recordBossDefeated(): void {
    this.bossDefeated = true;
    this.bossHud.active = false;
    this.recordEnemyKill('ancient_guardian');
    this.pushToast('Vệ Thần Cổ Đại đã gục ngã!', 'Hầm Ngục Nhật Thực đã mở lối', 'epic');
    this.emit();
  }

  private syncCollectItemQuests(): void {
    for (const q of Object.values(this.quests)) {
      if (q.status !== 'ACTIVE') continue;
      for (const obj of q.objectives) {
        if (obj.type === 'collect_item') {
          obj.current = Math.min(obj.required, this.getItemCount(obj.targetId));
        }
      }
      this.checkQuestCompletion(q);
    }
  }

  private checkQuestCompletion(q: QuestProgressState): void {
    const allDone = q.objectives.every((o) => o.current >= o.required);
    if (!allDone) return;

    const def = QUESTS[q.id];
    if (q.id === 'q1_awakening' || q.id === 'q3_corrupted' || q.id === 'q4_ruins_key' || q.id === 'q5_guardian') {
      this.completeQuest(q.id);
    } else if (q.status === 'ACTIVE') {
      q.status = 'READY_TO_TURN_IN';
      const giver = def.giverNpcId ? NPCS[def.giverNpcId]?.name : 'NPC';
      this.pushToast(`Hoàn thành mục tiêu: ${def.title}`, `Gặp ${giver} để trả nhiệm vụ`, 'quest');
    }
  }

  public acceptQuest(questId: string): void {
    const q = this.quests[questId];
    if (!q || q.status !== 'LOCKED') return;
    q.status = 'ACTIVE';
    this.syncCollectItemQuests();
    this.pushToast(`Nhận nhiệm vụ: ${QUESTS[questId].title}`, undefined, 'quest');
    this.emit();
  }

  public completeQuest(questId: string): void {
    const q = this.quests[questId];
    if (!q || q.status === 'COMPLETED') return;
    q.status = 'COMPLETED';
    const def = QUESTS[questId];

    // Consume side quest collected materials when turning in gather quests (keep relics/story items optional or consume non-equipment materials)
    if (def.isSideQuest) {
      for (const obj of def.objectives) {
        if (obj.type === 'collect_item') {
          const itemDef = ITEMS[obj.targetId];
          if (itemDef && (itemDef.category === 'material' || itemDef.category === 'quest')) {
            this.removeItem(obj.targetId, obj.required);
          }
        }
      }
    }

    this.gainGold(def.rewards.gold);
    this.gainExp(def.rewards.exp);
    if (def.rewards.items) {
      for (const rewardItem of def.rewards.items) {
        this.addItem(rewardItem.itemId, rewardItem.quantity);
      }
    }

    this.pushToast(`Hoàn thành: ${def.title}`, `+${def.rewards.exp} EXP · +${def.rewards.gold} Vàng`, 'quest');

    if (def.nextQuestId && this.quests[def.nextQuestId]?.status === 'LOCKED') {
      this.quests[def.nextQuestId].status = 'ACTIVE';
      this.syncCollectItemQuests();
      this.pushToast(`Nhiệm vụ mới: ${QUESTS[def.nextQuestId].title}`, undefined, 'quest');
    }

    if (questId === 'q5_guardian') {
      setTimeout(() => {
        if (this.screen === 'PLAYING') {
          this.screen = 'VICTORY';
          this.activeModal = 'NONE';
          this.emit();
        }
      }, 1500);
    }

    this.emit();
  }

  // NPC Interactions & Multi-Branch Dialogue
  private buildNpcOptionsAndText(npcId: string): { text: string; options: DialogueOption[] } {
    const npc = NPCS[npcId];
    if (!npc) return { text: '', options: [] };

    const options: DialogueOption[] = [];
    let text = npc.greeting;

    if (npc.role === 'elder') {
      const activeMain = Object.values(this.quests).find(
        (q) => !QUESTS[q.id]?.isSideQuest && q.status === 'ACTIVE'
      );
      if (activeMain) {
        text = `${npc.greeting}\n\n[Nhiệm vụ chính — ${QUESTS[activeMain.id].title}]: ${QUESTS[activeMain.id].description}`;
      } else if (this.bossDefeated) {
        text =
          'Ánh sáng đã trở lại với bầu trời Elyndra! Nhờ thanh kiếm của con, lời nguyền Nhật Thực tại tàn tích này đã được hóa giải.';
      }
    }

    // Turn-in ready quests given by this NPC
    for (const q of Object.values(this.quests)) {
      const def = QUESTS[q.id];
      if (!def || def.giverNpcId !== npcId) continue;
      if (q.status === 'READY_TO_TURN_IN') {
        options.push({
          label: `Trả nhiệm vụ: ${def.title}`,
          action: 'complete_quest',
          questId: q.id,
        });
      }
    }

    // Available side quests given by this NPC
    for (const q of Object.values(this.quests)) {
      const def = QUESTS[q.id];
      if (!def || !def.isSideQuest || def.giverNpcId !== npcId) continue;
      if (q.status === 'LOCKED') {
        options.push({
          label: `Nhận nhiệm vụ phụ: ${def.title}`,
          action: 'accept_quest',
          questId: q.id,
        });
      }
    }

    if (npc.role === 'blacksmith') {
      options.push({ label: 'Mở Lò Rèn & Cường Hóa', action: 'open_blacksmith' });
    } else if (npc.role === 'merchant') {
      options.push({ label: 'Mở Cửa Hàng & Điều Chế', action: 'open_merchant' });
    }

    if (npc.dialogueTopics) {
      npc.dialogueTopics.forEach((topic, idx) => {
        options.push({ label: topic.label, action: 'topic', topicIndex: idx });
      });
    }

    options.push({ label: 'Tạm biệt', action: 'close' });
    return { text, options };
  }

  public openNpcDialogue(npcId: string): void {
    const npc = NPCS[npcId];
    if (!npc) return;

    // Update talk_npc objective
    for (const q of Object.values(this.quests)) {
      if (q.status !== 'ACTIVE') continue;
      for (const obj of q.objectives) {
        if (obj.type === 'talk_npc' && obj.targetId === npcId) {
          obj.current = obj.required;
        }
      }
      if (q.objectives.every((o) => o.current >= o.required)) {
        this.completeQuest(q.id);
      }
    }

    const { text, options } = this.buildNpcOptionsAndText(npcId);
    this.dialogue = {
      npcId: npc.id,
      npcName: npc.name,
      npcTitle: npc.title,
      portraitUrl: npc.portraitUrl,
      text,
      options,
    };
    this.activeModal = 'DIALOGUE';
    soundEngine.playUiClick();
    this.emit();
  }

  public handleDialogueOption(opt: DialogueOption): void {
    soundEngine.playUiClick();
    if (!this.dialogue) return;
    const npcId = this.dialogue.npcId;
    const npc = NPCS[npcId];

    if (opt.action === 'close') {
      this.closeModal();
      return;
    }
    if (opt.action === 'open_blacksmith') {
      this.activeModal = 'BLACKSMITH';
      this.dialogue = null;
      this.emit();
      return;
    }
    if (opt.action === 'open_merchant') {
      this.activeModal = 'MERCHANT';
      this.dialogue = null;
      this.emit();
      return;
    }
    if (opt.action === 'accept_quest' && opt.questId) {
      this.acceptQuest(opt.questId);
      const qDef = QUESTS[opt.questId];
      const rebuilt = this.buildNpcOptionsAndText(npcId);
      this.dialogue = {
        ...this.dialogue,
        text: `Đã nhận nhiệm vụ phụ: ${qDef.title}\n\n${qDef.description}`,
        options: rebuilt.options,
      };
      this.emit();
      return;
    }
    if (opt.action === 'complete_quest' && opt.questId) {
      const qDef = QUESTS[opt.questId];
      this.completeQuest(opt.questId);
      const rebuilt = this.buildNpcOptionsAndText(npcId);
      this.dialogue = {
        ...this.dialogue,
        text: `Tuyệt vời lắm! Ta đã nhận đủ vật phẩm cho nhiệm vụ "${qDef.title}". Phần thưởng xứng đáng đã được trao cho ngươi.`,
        options: rebuilt.options,
      };
      this.emit();
      return;
    }
    if (opt.action === 'topic' && npc?.dialogueTopics && opt.topicIndex !== undefined) {
      const topic = npc.dialogueTopics[opt.topicIndex];
      if (topic) {
        const rebuilt = this.buildNpcOptionsAndText(npcId);
        this.dialogue = {
          ...this.dialogue,
          text: `${topic.label}:\n\n${topic.text}`,
          options: rebuilt.options,
        };
        this.emit();
        return;
      }
    }
    if (opt.action === 'next' && npc) {
      const lore = npc.loreLines[Math.floor(Math.random() * npc.loreLines.length)];
      const rebuilt = this.buildNpcOptionsAndText(npcId);
      this.dialogue = {
        ...this.dialogue,
        text: lore,
        options: rebuilt.options,
      };
      this.emit();
    }
  }

  // Blacksmith Upgrades (+1 .. +7) & Crafting + Merchant Shop & Alchemy
  public upgradeEquipped(slot: 'weapon' | 'armor' | 'accessory'): boolean {
    const eq = this.equipment[slot];
    if (!eq) return false;
    const level = eq.upgradeLevel ?? 0;
    if (level >= MAX_UPGRADE_LEVEL) return false;
    const req = getUpgradeRequirement(level);
    if (this.attributes.gold < req.gold) return false;
    for (const mat of req.materials) {
      if (!this.hasItem(mat.itemId, mat.quantity)) return false;
    }
    this.attributes.gold -= req.gold;
    for (const mat of req.materials) {
      this.removeItem(mat.itemId, mat.quantity);
    }
    eq.upgradeLevel = level + 1;
    soundEngine.playChestOpen();
    this.pushToast(`Cường hóa thành công +${eq.upgradeLevel}!`, ITEMS[eq.itemId].name, 'rare');
    this.emit();
    return true;
  }

  public craftRecipe(recipe: CraftRecipe): boolean {
    if (this.attributes.gold < recipe.gold) return false;
    for (const mat of recipe.materials) {
      if (!this.hasItem(mat.itemId, mat.quantity)) return false;
    }
    this.attributes.gold -= recipe.gold;
    for (const mat of recipe.materials) {
      this.removeItem(mat.itemId, mat.quantity);
    }
    this.addItem(recipe.itemId, 1);
    soundEngine.playChestOpen();
    this.emit();
    return true;
  }

  public buyMerchantItem(itemId: string): boolean {
    const def = ITEMS[itemId];
    if (!def || this.attributes.gold < def.price) return false;
    this.attributes.gold -= def.price;
    this.addItem(itemId, 1);
    this.emit();
    return true;
  }

  public sellInventoryItem(index: number): boolean {
    const slotItem = this.inventory[index];
    if (!slotItem) return false;
    const def = ITEMS[slotItem.itemId];
    if (!def || def.category === 'quest' || def.sellPrice <= 0) return false;
    this.attributes.gold += def.sellPrice;
    slotItem.quantity -= 1;
    if (slotItem.quantity <= 0) {
      this.inventory.splice(index, 1);
    }
    soundEngine.playPickup();
    this.pushToast(`Đã bán ${def.name}`, `+${def.sellPrice} Vàng`, 'system');
    this.emit();
    return true;
  }

  // Save / Load / Reset
  public saveGame(): boolean {
    try {
      const payload: SaveData = {
        version: 3,
        savedAt: new Date().toLocaleString('vi-VN'),
        playerPosition: { ...this.playerPosition },
        currentRegion: this.currentRegion,
        attributes: {
          ...this.attributes,
          allocatedStats: { ...(this.attributes.allocatedStats ?? { strength: 0, vitality: 0, wisdom: 0 }) },
        },
        inventory: this.inventory.map((i) => ({ ...i })),
        equipment: {
          weapon: this.equipment.weapon ? { ...this.equipment.weapon } : null,
          armor: this.equipment.armor ? { ...this.equipment.armor } : null,
          accessory: this.equipment.accessory ? { ...this.equipment.accessory } : null,
        },
        quests: this.quests,
        openedChests: [...this.openedChests],
        collectedNodes: [...this.collectedNodes],
        unlockedGates: [...this.unlockedGates],
        bossDefeated: this.bossDefeated,
        enemiesDefeatedTotal: this.enemiesDefeatedTotal,
        audioSettings: { ...this.audioSettings },
      };
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
      this.lastSavedMessage = `Đã lưu lúc ${payload.savedAt}`;
      soundEngine.playPickup();
      this.pushToast('Đã lưu tiến trình!', payload.savedAt, 'system');
      this.emit();
      return true;
    } catch {
      return false;
    }
  }

  public loadGame(): boolean {
    try {
      const raw = localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw) as SaveData;
      const defaultAttrs = createInitialAttributes();
      let pos = data.playerPosition ?? { x: 304, y: 1360 };
      if ((data.version ?? 1) < 3 || pos.x > 2560 || pos.y > 1792) {
        pos = {
          x: Math.max(64, Math.min(2496, Math.round(pos.x * (32 / 48)))),
          y: Math.max(64, Math.min(1728, Math.round(pos.y * (32 / 48)))),
        };
      }
      this.playerPosition = pos;
      this.currentRegion = data.currentRegion ?? 'forest';
      this.attributes = {
        ...defaultAttrs,
        ...data.attributes,
        stamina: data.attributes?.stamina ?? defaultAttrs.stamina,
        maxStamina: data.attributes?.maxStamina ?? defaultAttrs.maxStamina,
        statPoints: data.attributes?.statPoints ?? 0,
        allocatedStats: data.attributes?.allocatedStats ?? { ...defaultAttrs.allocatedStats },
      };
      this.inventory = data.inventory ?? createInitialInventory();
      this.equipment = data.equipment ?? createInitialEquipment();
      this.quests = { ...createInitialQuests(), ...(data.quests ?? {}) };
      this.openedChests = data.openedChests ?? [];
      this.collectedNodes = data.collectedNodes ?? [];
      this.unlockedGates = data.unlockedGates ?? [];
      this.bossDefeated = Boolean(data.bossDefeated);
      this.enemiesDefeatedTotal = data.enemiesDefeatedTotal ?? 0;
      if (data.audioSettings) {
        this.audioSettings = data.audioSettings;
        soundEngine.setSettings(this.audioSettings);
      }
      this.lastSavedMessage = `Tải bản lưu (${data.savedAt})`;
      this.emit();
      return true;
    } catch {
      return false;
    }
  }

  public resetSave(): void {
    try {
      localStorage.removeItem(SAVE_STORAGE_KEY);
    } catch {
      // ignore
    }
    this.lastSavedMessage = null;
    soundEngine.playUiClick();
    this.emit();
  }
}

export const gameStore = new GameStore();
