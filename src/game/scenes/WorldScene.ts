import Phaser from 'phaser';
import { ENEMY_CONFIGS } from '../../data/enemies';
import { ITEMS } from '../../data/items';
import { NPCS } from '../../data/npcs';
import { CardinalDir, EnemyTypeId, MiniMapEntity } from '../../types/game';
import {
  angleToDirection8,
  direction8ToCardinal,
  PlayerAnimationController,
  registerPlayerAnimations,
} from '../animation/PlayerAnimationController';
import { HERO_FRAME_W, HERO_FRAME_H } from '../art/PlayerPixelSprites';
import { generateAllPixelGameTextures } from '../art/WorldPixelSprites';
import { soundEngine } from '../audio/SoundEngine';
import { CameraController } from '../camera/CameraController';
import {
  AttackSpec,
  COMBO_ATTACK_SPECS,
  computePlayerAttackDamage,
  ECLIPSE_CLOSE_SPEC,
  ECLIPSE_WAVE_DAMAGE_MULT,
  HEAVY_ATTACK_SPEC,
  isTargetWithinArc,
} from '../combat/CombatSystem';
import { EnvironmentalEffects } from '../effects/EnvironmentalEffects';
import {
  createMovementState,
  MovementRuntimeState,
  stepPlayerMovement,
} from '../movement/PlayerMovementController';
import { DepthSortSystem } from '../systems/DepthSortSystem';
import { gameStore } from '../systems/GameStore';
import {
  buildElyndraMap,
  ChestSpawn,
  CollectibleSpawn,
  ElyndraWorldLayout,
  GateSpawn,
  getRegionAtWorldPos,
  isPlayerInBossArena,
  MAP_COLS,
  MAP_ROWS,
  TILE_SIZE,
  TileType,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../world/ElyndraMap';

type EnemyAiState = 'PATROL' | 'CHASE' | 'TELEGRAPH' | 'ATTACK' | 'COOLDOWN' | 'HURT' | 'DEAD';

interface EnemyInstance {
  id: string;
  type: EnemyTypeId;
  sprite: Phaser.Physics.Arcade.Sprite;
  centerOffsetY: number;
  hpBarBg: Phaser.GameObjects.Rectangle;
  hpBarFill: Phaser.GameObjects.Rectangle;
  nameText: Phaser.GameObjects.Text;
  telegraphGraphic?: Phaser.GameObjects.Graphics;
  homeX: number;
  homeY: number;
  hp: number;
  maxHp: number;
  state: EnemyAiState;
  stateTimer: number;
  telegraphTotalMs: number;
  cooldownTimer: number;
  patrolTargetX: number;
  patrolTargetY: number;
  hurtTimer: number;
  bossPatternIndex: number;
  bossPhase: 1 | 2;
  pendingAttackPos?: { x: number; y: number };
  pendingBossPattern?: 'slam' | 'projectiles' | 'explosion';
}

interface ActiveHitbox {
  zone: Phaser.GameObjects.Zone;
  fromPlayer: boolean;
  originX: number;
  originY: number;
  aimAngle: number;
  spec?: AttackSpec;
  enemyAttackDamage?: number;
  hitIds: Set<string>;
  lifeMs: number;
}

interface ProjectileInstance {
  sprite: Phaser.Physics.Arcade.Sprite;
  vx: number;
  vy: number;
  damage: number;
  fromPlayer: boolean;
  piercing: boolean;
  hitIds: Set<string>;
  lifeMs: number;
}

interface ChestRuntime {
  def: ChestSpawn;
  sprite: Phaser.GameObjects.Sprite;
  opened: boolean;
}

interface CollectibleRuntime {
  def: CollectibleSpawn;
  sprite: Phaser.GameObjects.Sprite;
  collected: boolean;
}

interface GateRuntime {
  def: GateSpawn;
  sprite: Phaser.Physics.Arcade.Sprite;
  unlocked: boolean;
}

interface NpcRuntime {
  id: string;
  name: string;
  sprite: Phaser.Physics.Arcade.Sprite;
  label: Phaser.GameObjects.Text;
}

interface TrapRuntime {
  sprite: Phaser.GameObjects.Sprite;
  damage: number;
  x: number;
  y: number;
  phaseMs: number;
  active: boolean;
  hurtCooldownMs: number;
}

export class WorldScene extends Phaser.Scene {
  private layout!: ElyndraWorldLayout;
  private wallGroup!: Phaser.Physics.Arcade.StaticGroup;

  private player!: Phaser.Physics.Arcade.Sprite;
  private playerLight!: Phaser.GameObjects.Image;
  private aimAngle = Math.PI / 2;

  private animController = new PlayerAnimationController();
  private movementState: MovementRuntimeState = createMovementState();
  private cameraController!: CameraController;
  private depthSort = new DepthSortSystem();
  private envEffects!: EnvironmentalEffects;

  private keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    UP: Phaser.Input.Keyboard.Key;
    DOWN: Phaser.Input.Keyboard.Key;
    LEFT: Phaser.Input.Keyboard.Key;
    RIGHT: Phaser.Input.Keyboard.Key;
    SHIFT: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    Q: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
    ONE: Phaser.Input.Keyboard.Key;
    TWO: Phaser.Input.Keyboard.Key;
  };

  private comboStep = 0;
  private comboResetTimer = 0;
  private attackLockTimer = 0;
  private heavyCooldown = 0;
  private skillCooldown = 0;
  private hurtFlashTimer = 0;
  private hitstopTimer = 0;
  private mpRegenAccum = 0;
  private bufferedAction: 'basic' | 'heavy' | 'skill' | null = null;
  private bufferTimer = 0;
  private dodgeShieldRing!: Phaser.GameObjects.Arc;
  private dodgeNotifyCooldown = 0;

  private enemies: EnemyInstance[] = [];
  private activeHitboxes: ActiveHitbox[] = [];
  private projectiles: ProjectileInstance[] = [];
  private chests: ChestRuntime[] = [];
  private collectibles: CollectibleRuntime[] = [];
  private gates: GateRuntime[] = [];
  private npcs: NpcRuntime[] = [];
  private traps: TrapRuntime[] = [];
  private portalSprite?: Phaser.GameObjects.Sprite;

  private interactRing!: Phaser.GameObjects.Arc;
  private minimapSyncTimer = 0;
  private hudSyncTimer = 0;
  private stepDustTimer = 0;
  private lastResetNonce = -1;

  private blurHandler = () => {
    this.clearHeldInputs();
  };

  constructor() {
    super('WorldScene');
  }

  public create(): void {
    generateAllPixelGameTextures(this);
    this.createAnimations();

    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    this.envEffects = new EnvironmentalEffects(this);
    this.buildWorld();
    this.setupPlayer();
    this.setupInputs();
    this.syncWorldStateFromStore();

    this.cameraController = new CameraController(this, this.player);
    this.lastResetNonce = gameStore.getSnapshot().worldResetNonce;

    window.addEventListener('blur', this.blurHandler);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      window.removeEventListener('blur', this.blurHandler);
    });
  }

  private createAnimations(): void {
    registerPlayerAnimations(this);

    const ensureAnim = (
      key: string,
      sheet: string,
      frames: number[],
      frameRate: number,
      repeat = -1
    ) => {
      if (this.anims.exists(key)) return;
      this.anims.create({
        key,
        frames: this.anims.generateFrameNumbers(sheet, { frames }),
        frameRate,
        repeat,
      });
    };

    ensureAnim('water_ripple', 'water_anim_sheet', [0, 1, 2, 3], 5, -1);
    ensureAnim('waterfall_flow', 'waterfall_sheet', [0, 1, 2, 3], 8, -1);
    ensureAnim('torch_burn', 'prop_torch_sheet', [0, 1, 2, 1], 8, -1);
    ensureAnim('npc_elder_idle', 'npc_elder', [0, 1], 2.5, -1);
    ensureAnim('npc_blacksmith_idle', 'npc_blacksmith', [0, 1], 2.5, -1);
    ensureAnim('npc_merchant_idle', 'npc_merchant', [0, 1], 2.5, -1);

    ensureAnim('wolf_walk', 'corrupted_wolf_sheet', [0, 1, 2, 1], 8, -1);
    ensureAnim('alpha_wolf_walk', 'crimson_alpha_wolf_sheet', [0, 1, 2, 1], 9, -1);
    ensureAnim('goblin_walk', 'forest_goblin_sheet', [0, 1, 2, 1], 7, -1);
    ensureAnim('skeleton_idle', 'arcane_skeleton_sheet', [0, 1], 4, -1);
    ensureAnim('knight_walk', 'shadow_knight_sheet', [0, 1, 2, 1], 6, -1);
    ensureAnim('stalker_hover', 'void_stalker_sheet', [0, 1, 2, 1], 8, -1);
    ensureAnim('guardian_idle', 'ancient_guardian_sheet', [0, 1], 3, -1);
  }

  private buildWorld(): void {
    this.layout = buildElyndraMap();
    this.wallGroup = this.physics.add.staticGroup();
    this.depthSort.clear();

    // --- LAYER 1: 32x32 GROUND TILEMAP + ANIMATED WATER & WATERFALLS ---
    const map = this.make.tilemap({
      data: this.layout.tiles,
      tileWidth: TILE_SIZE,
      tileHeight: TILE_SIZE,
    });
    const tileset = map.addTilesetImage('world_tiles', 'world_tiles', TILE_SIZE, TILE_SIZE, 0, 0);
    if (tileset) {
      const layer = map.createLayer(0, tileset, 0, 0);
      if (layer) {
        layer.setDepth(0);
        const tileAt = (gx: number, gy: number): TileType => {
          if (gx < 0 || gy < 0 || gx >= MAP_COLS || gy >= MAP_ROWS) return TileType.WALL_TREE;
          return this.layout.tiles[gy][gx];
        };
        const isGrassLike = (t: TileType) => t === TileType.GRASS || t === TileType.WALL_TREE;
        const isLandShore = (t: TileType) => t !== TileType.WATER && t !== TileType.BRIDGE;

        for (let y = 0; y < MAP_ROWS; y++) {
          for (let x = 0; x < MAP_COLS; x++) {
            const t = this.layout.tiles[y][x];
            const cx = x * TILE_SIZE + TILE_SIZE / 2;
            const cy = y * TILE_SIZE + TILE_SIZE / 2;

            if (t === TileType.WATER) {
              const waterTile = this.add.sprite(cx, cy, 'water_anim_sheet', 0).setDepth(1);
              waterTile.play('water_ripple');

              const landN = isLandShore(tileAt(x, y - 1));
              const landS = isLandShore(tileAt(x, y + 1));
              const landW = isLandShore(tileAt(x - 1, y));
              const landE = isLandShore(tileAt(x + 1, y));

              if (landN) this.add.image(cx, cy, 'autotile_shore_n').setDepth(1.8);
              if (landS) this.add.image(cx, cy, 'autotile_shore_s').setDepth(1.8);
              if (landW) this.add.image(cx, cy, 'autotile_shore_w').setDepth(1.8);
              if (landE) this.add.image(cx, cy, 'autotile_shore_e').setDepth(1.8);

              if (!landN && !landW && isLandShore(tileAt(x - 1, y - 1))) {
                this.add.image(cx, cy, 'autotile_shore_nw').setDepth(1.82);
              }
              if (!landN && !landE && isLandShore(tileAt(x + 1, y - 1))) {
                this.add.image(cx, cy, 'autotile_shore_ne').setDepth(1.82);
              }
              if (!landS && !landW && isLandShore(tileAt(x - 1, y + 1))) {
                this.add.image(cx, cy, 'autotile_shore_sw').setDepth(1.82);
              }
              if (!landS && !landE && isLandShore(tileAt(x + 1, y + 1))) {
                this.add.image(cx, cy, 'autotile_shore_se').setDepth(1.82);
              }
            } else if (t === TileType.PATH) {
              const grassN = isGrassLike(tileAt(x, y - 1));
              const grassS = isGrassLike(tileAt(x, y + 1));
              const grassW = isGrassLike(tileAt(x - 1, y));
              const grassE = isGrassLike(tileAt(x + 1, y));

              if (grassN) this.add.image(cx, cy, 'autotile_path_n').setDepth(1.4);
              if (grassS) this.add.image(cx, cy, 'autotile_path_s').setDepth(1.4);
              if (grassW) this.add.image(cx, cy, 'autotile_path_w').setDepth(1.4);
              if (grassE) this.add.image(cx, cy, 'autotile_path_e').setDepth(1.4);

              if (grassN && grassW) this.add.image(cx, cy, 'autotile_path_nw').setDepth(1.42);
              if (grassN && grassE) this.add.image(cx, cy, 'autotile_path_ne').setDepth(1.42);
              if (grassS && grassW) this.add.image(cx, cy, 'autotile_path_sw').setDepth(1.42);
              if (grassS && grassE) this.add.image(cx, cy, 'autotile_path_se').setDepth(1.42);
            }

            if (
              t === TileType.WATER ||
              t === TileType.WALL_TREE ||
              t === TileType.WALL_ROCK ||
              t === TileType.WALL_RUIN
            ) {
              const blocker = this.wallGroup.create(cx, cy, undefined) as Phaser.Physics.Arcade.Sprite;
              blocker.setVisible(false);
              blocker.setDisplaySize(TILE_SIZE, TILE_SIZE);
              blocker.refreshBody();
            }
          }
        }
      }
    }

    // Animated waterfalls pouring into rivers & ponds
    for (const wf of this.layout.waterfalls) {
      const wx = wf.tx * TILE_SIZE + TILE_SIZE / 2;
      const wy = wf.ty * TILE_SIZE + TILE_SIZE;
      const sprite = this.add.sprite(wx, wy, 'waterfall_sheet', 0).setOrigin(0.5, 0.85).setDepth(3);
      sprite.play('waterfall_flow');
      this.envEffects.addPixelLight(wx, wy - 8, 0x7dd3fc, 1.3, 0.2, true);
    }

    // Grand Astral Eclipse Circle painted on Boss Arena Floor
    const arenaCx = 67 * TILE_SIZE;
    const arenaCy = 27.5 * TILE_SIZE;
    const eclipseSigil = this.add.graphics().setDepth(1);
    eclipseSigil.lineStyle(2, 0xd4af37, 0.42);
    eclipseSigil.strokeCircle(arenaCx, arenaCy, 175);
    eclipseSigil.lineStyle(2, 0xa855f7, 0.5);
    eclipseSigil.strokeCircle(arenaCx, arenaCy, 124);
    eclipseSigil.fillStyle(0x7e22ce, 0.14);
    eclipseSigil.fillCircle(arenaCx, arenaCy, 82);
    this.envEffects.addPixelLight(arenaCx, arenaCy, 0xa855f7, 3.6, 0.32, true);

    // --- LAYER 2: GROUND DETAILS (FLOWERS, CLOVER, PEBBLES, MOSS, RUNES) ---
    for (const gd of this.layout.groundDetails) {
      const gx = gd.tx * TILE_SIZE + TILE_SIZE / 2;
      const gy = gd.ty * TILE_SIZE + TILE_SIZE / 2;
      this.add.image(gx, gy, `detail_${gd.kind}`).setDepth(2);
    }

    // --- LAYER 3 & 5: PROPS (BASE + OCCLUDED FOREGROUND CANOPY/ROOFS + TORCHES) ---
    for (const p of this.layout.props) {
      const px = p.tx * TILE_SIZE + TILE_SIZE / 2;
      const footY = p.ty * TILE_SIZE + 28;

      if (p.hasOcclusionTop) {
        this.add
          .sprite(px, footY, `prop_${p.kind}_base`)
          .setOrigin(0.5, 0.92)
          .setDepth(footY);
        const topSprite = this.add
          .sprite(px, footY, `prop_${p.kind}_top`)
          .setOrigin(0.5, 0.92)
          .setDepth(footY + 8);

        const dims =
          p.kind === 'house' || p.kind === 'tavern'
            ? { halfW: 54, topH: 86 }
            : p.kind === 'pillar'
            ? { halfW: 18, topH: 56 }
            : p.kind === 'statue'
            ? { halfW: 22, topH: 60 }
            : { halfW: 32, topH: 72 };
        this.depthSort.registerOccluder(topSprite, footY, dims.halfW, dims.topH);
      } else if (p.kind === 'torch') {
        const torch = this.add
          .sprite(px, footY, 'prop_torch_sheet', 0)
          .setOrigin(0.5, 0.88)
          .setDepth(footY);
        torch.play('torch_burn');
      } else {
        this.add
          .sprite(px, footY, `prop_${p.kind}`)
          .setOrigin(0.5, 0.88)
          .setDepth(footY);
      }

      if (p.kind === 'lantern') {
        this.envEffects.addPixelLight(px, footY - 26, 0xfbbf24, 1.5, 0.36, true);
      } else if (p.kind === 'torch') {
        this.envEffects.addPixelLight(px, footY - 28, 0xf97316, 1.75, 0.42, true);
      } else if (p.kind === 'forge') {
        this.envEffects.addPixelLight(px, footY - 24, 0xf97316, 2.0, 0.42, true);
      } else if (p.kind === 'crystal_tree' || p.kind === 'crystal_cluster') {
        this.envEffects.addPixelLight(px, footY - 22, 0x38bdf8, 1.6, 0.24, true);
      } else if (p.kind === 'pillar') {
        this.envEffects.addPixelLight(px, footY - 26, 0xc084fc, 1.35, 0.24, true);
      } else if (p.kind === 'shrine') {
        this.envEffects.addPixelLight(px, footY - 18, 0x38bdf8, 2.1, 0.35, true);
      } else if (p.kind === 'mushroom') {
        this.envEffects.addPixelLight(px, footY - 8, 0x38bdf8, 0.85, 0.22, true);
      } else if (p.kind === 'house' || p.kind === 'tavern') {
        this.envEffects.addPixelLight(px - 26, footY - 24, 0xfde047, 1.25, 0.22, false);
        this.envEffects.addPixelLight(px + 26, footY - 24, 0xfde047, 1.25, 0.22, false);
      }

      if (p.solid) {
        const r = p.radius ?? 14;
        const blocker = this.wallGroup.create(px, footY - 5, undefined) as Phaser.Physics.Arcade.Sprite;
        blocker.setVisible(false);
        blocker.setDisplaySize(r * 1.85, r * 1.15);
        blocker.refreshBody();
      }
    }

    // Dungeon Floor Spike Traps (Layer 3)
    this.traps = this.layout.traps.map((t, idx) => {
      const tx = t.tx * TILE_SIZE + TILE_SIZE / 2;
      const ty = t.ty * TILE_SIZE + TILE_SIZE / 2;
      const sprite = this.add.sprite(tx, ty, 'dungeon_trap_sheet', 0).setDepth(2);
      return {
        sprite,
        damage: t.damage,
        x: tx,
        y: ty,
        phaseMs: (idx * 650) % 2800,
        active: false,
        hurtCooldownMs: 0,
      };
    });

    // Region & Dungeon Signposts
    const signs: { x: number; y: number; text: string; color: string }[] = [
      { x: 17.5 * TILE_SIZE, y: 27.5 * TILE_SIZE, text: '▲ Cầu Sang Ngôi Làng Cổ', color: '#fde68a' },
      { x: 38.5 * TILE_SIZE, y: 28 * TILE_SIZE, text: '► Cổng Tàn Tích Cổ Đại', color: '#c4b5fd' },
      { x: 25 * TILE_SIZE, y: 39.5 * TILE_SIZE, text: '▼ Đường Mòn Đền Rừng', color: '#86efac' },
      { x: 18 * TILE_SIZE, y: 10.2 * TILE_SIZE, text: 'Suối Linh Hồn [E Hồi Phục]', color: '#7dd3fc' },
      { x: 66 * TILE_SIZE, y: 14.5 * TILE_SIZE, text: '▲ Bắc Mật Thất Hầm Ngục', color: '#e9d5ff' },
      { x: 66 * TILE_SIZE, y: 40.8 * TILE_SIZE, text: '▼ Nam Tế Đàn Hư Không', color: '#f0abfc' },
      { x: 60 * TILE_SIZE, y: 8.2 * TILE_SIZE, text: 'Tế Đàn Phục Hồi [E]', color: '#7dd3fc' },
    ];
    for (const s of signs) {
      this.add
        .text(s.x, s.y, s.text, {
          fontFamily: 'Plus Jakarta Sans, sans-serif',
          fontSize: '10px',
          color: s.color,
          backgroundColor: 'rgba(7,11,22,0.82)',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(4500);
    }

    // --- LAYER 4: NPCS (48x64, foot origin 0.5, 0.92) ---
    this.npcs = this.layout.npcs.map((n) => {
      const def = NPCS[n.id];
      const nx = n.tx * TILE_SIZE + TILE_SIZE / 2;
      const ny = n.ty * TILE_SIZE + 26;
      const tex =
        def.role === 'elder'
          ? 'npc_elder'
          : def.role === 'blacksmith'
          ? 'npc_blacksmith'
          : 'npc_merchant';
      const sprite = this.physics.add.sprite(nx, ny, tex, 0).setOrigin(0.5, 0.92);
      sprite.setImmovable(true);
      sprite.setDepth(ny);
      sprite.body?.setSize(22, 14);
      sprite.body?.setOffset(13, 45);
      sprite.play(`${tex}_idle`);

      const label = this.add
        .text(nx, ny - 54, def.name, {
          fontFamily: 'Plus Jakarta Sans, sans-serif',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#fde68a',
          stroke: '#020617',
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setDepth(4600);

      return { id: n.id, name: def.name, sprite, label };
    });

    // Chests & Hidden Treasures
    this.chests = this.layout.chests.map((c) => {
      const cx = c.tx * TILE_SIZE + TILE_SIZE / 2;
      const cy = c.ty * TILE_SIZE + 24;
      const tex = c.hidden ? 'hidden_chest_closed' : 'chest_closed';
      const sprite = this.add.sprite(cx, cy, tex).setOrigin(0.5, 0.85).setDepth(cy);
      this.envEffects.addPixelLight(cx, cy - 8, c.hidden ? 0x38bdf8 : 0xfbbf24, c.hidden ? 1.25 : 1.0, 0.25, true);
      return { def: c, sprite, opened: false };
    });

    // Collectible Nodes
    this.collectibles = this.layout.collectibles.map((col) => {
      const cx = col.tx * TILE_SIZE + TILE_SIZE / 2;
      const cy = col.ty * TILE_SIZE + 22;
      const sprite = this.add.sprite(cx, cy, `node_${col.visual}`).setOrigin(0.5, 0.85).setDepth(cy);
      this.tweens.add({
        targets: sprite,
        y: cy - 3,
        duration: 1200,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      return { def: col, sprite, collected: false };
    });

    // Sealed Gates
    this.gates = this.layout.gates.map((g) => {
      const gx = g.tx * TILE_SIZE + (g.widthTiles * TILE_SIZE) / 2;
      const gy = g.ty * TILE_SIZE + (g.heightTiles * TILE_SIZE) / 2;
      const sprite = this.physics.add.sprite(gx, gy, 'ancient_gate');
      sprite.setImmovable(true);
      sprite.setDepth(gy);
      sprite.body?.setSize(30, 94);
      this.envEffects.addPixelLight(gx, gy, 0xa855f7, 1.8, 0.3, true);
      return { def: g, sprite, unlocked: false };
    });

    // Dungeon Entrance Portal
    const px = this.layout.portal.tx * TILE_SIZE + TILE_SIZE / 2;
    const py = this.layout.portal.ty * TILE_SIZE + TILE_SIZE / 2;
    this.portalSprite = this.add.sprite(px, py, 'dungeon_portal').setDepth(py);
    this.envEffects.addPixelLight(px, py, 0x38bdf8, 2.4, 0.45, true);
    this.tweens.add({
      targets: this.portalSprite,
      angle: 360,
      duration: 9000,
      repeat: -1,
    });

    this.interactRing = this.add.circle(0, 0, 20, 0x38bdf8, 0.16).setVisible(false).setDepth(2);
    this.interactRing.setStrokeStyle(1.5, 0xfbbf24, 0.9);
  }

  private setupPlayer(): void {
    const snap = gameStore.getSnapshot();
    this.player = this.physics.add
      .sprite(snap.playerPosition.x, snap.playerPosition.y, 'hero_pixel_sheet', 0)
      .setOrigin(0.5, 0.92);

    this.player.setCollideWorldBounds(true);
    // Exact 18x12 foot collider centered inside 48x64 frame
    this.player.body?.setSize(18, 12);
    this.player.body?.setOffset((HERO_FRAME_W - 18) / 2, HERO_FRAME_H - 16);

    this.animController.reset(this.player);

    this.playerLight = this.add
      .image(this.player.x, this.player.y - 18, 'light_pool')
      .setTint(0x38bdf8)
      .setScale(1.7)
      .setAlpha(0.24)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(4400);

    this.dodgeShieldRing = this.add
      .circle(this.player.x, this.player.y - 18, 19, 0x38bdf8, 0.12)
      .setStrokeStyle(1.5, 0x7dd3fc, 0.85)
      .setVisible(false)
      .setDepth(4495);

    this.physics.add.collider(this.player, this.wallGroup);
    for (const g of this.gates) {
      this.physics.add.collider(this.player, g.sprite);
    }
    for (const n of this.npcs) {
      this.physics.add.collider(this.player, n.sprite);
    }
  }

  private spawnEnemiesFromLayout(): void {
    for (const e of this.enemies) {
      e.sprite.destroy();
      e.hpBarBg.destroy();
      e.hpBarFill.destroy();
      e.nameText.destroy();
      e.telegraphGraphic?.destroy();
    }
    this.enemies = [];

    const snap = gameStore.getSnapshot();

    for (const sp of this.layout.enemies) {
      if (sp.type === 'ancient_guardian' && snap.bossDefeated) continue;
      const cfg = ENEMY_CONFIGS[sp.type];
      const ex = sp.tx * TILE_SIZE + TILE_SIZE / 2;
      const ey = sp.ty * TILE_SIZE + 26;
      const sheetKey = `${sp.type}_sheet`;
      const sprite = this.physics.add.sprite(ex, ey, sheetKey, 0).setOrigin(0.5, 0.92);
      sprite.setCollideWorldBounds(true);

      let centerOffsetY = 20;
      let yOffset = -56;
      if (cfg.isBoss) {
        sprite.body?.setSize(48, 30);
        sprite.body?.setOffset(24, 72);
        centerOffsetY = 44;
        yOffset = -102;
      } else if (sp.type === 'shadow_knight' || sp.type === 'void_stalker') {
        sprite.body?.setSize(28, 18);
        sprite.body?.setOffset(18, 56);
        centerOffsetY = 28;
        yOffset = -72;
      } else {
        sprite.body?.setSize(22, 16);
        sprite.body?.setOffset(13, 44);
        centerOffsetY = 20;
        yOffset = -56;
      }
      this.physics.add.collider(sprite, this.wallGroup);

      const barW = cfg.isBoss ? 76 : cfg.isElite ? 44 : 36;
      const hpBarBg = this.add.rectangle(ex, ey + yOffset, barW, 4, 0x0f172a, 0.9).setDepth(4700);
      const hpBarFill = this.add
        .rectangle(
          ex - barW / 2,
          ey + yOffset,
          barW,
          4,
          cfg.isBoss ? 0xc084fc : cfg.isElite ? 0xf59e0b : 0xef4444,
          1
        )
        .setOrigin(0, 0.5)
        .setDepth(4701);
      const nameText = this.add
        .text(ex, ey + yOffset - 9, cfg.name, {
          fontFamily: 'Plus Jakarta Sans, sans-serif',
          fontSize: cfg.isBoss ? '11px' : '9px',
          fontStyle: 'bold',
          color: cfg.isBoss ? '#f5d0fe' : cfg.isElite ? '#fde68a' : '#f1f5f9',
          stroke: '#020617',
          strokeThickness: 2.5,
        })
        .setOrigin(0.5)
        .setDepth(4702);

      const telegraphGraphic = this.add.graphics().setDepth(3);

      this.enemies.push({
        id: sp.id,
        type: sp.type,
        sprite,
        centerOffsetY,
        hpBarBg,
        hpBarFill,
        nameText,
        telegraphGraphic,
        homeX: ex,
        homeY: ey,
        hp: cfg.maxHp,
        maxHp: cfg.maxHp,
        state: 'PATROL',
        stateTimer: Phaser.Math.Between(400, 1400),
        telegraphTotalMs: 440,
        cooldownTimer: 0,
        patrolTargetX: ex,
        patrolTargetY: ey,
        hurtTimer: 0,
        bossPatternIndex: 0,
        bossPhase: 1,
      });
    }
  }

  private syncWorldStateFromStore(): void {
    const snap = gameStore.getSnapshot();
    this.player.setPosition(snap.playerPosition.x, snap.playerPosition.y);
    this.player.clearTint();
    this.movementState = createMovementState();
    this.animController.reset(this.player);

    this.attackLockTimer = 0;
    this.hitstopTimer = 0;
    this.bufferedAction = null;
    this.bufferTimer = 0;
    if (this.physics.world.isPaused) {
      this.physics.world.resume();
    }

    for (const p of this.projectiles) p.sprite.destroy();
    this.projectiles = [];
    for (const h of this.activeHitboxes) h.zone.destroy();
    this.activeHitboxes = [];

    for (const c of this.chests) {
      c.opened = snap.openedChests.includes(c.def.id);
      const tex = c.def.hidden
        ? c.opened
          ? 'hidden_chest_open'
          : 'hidden_chest_closed'
        : c.opened
        ? 'chest_open'
        : 'chest_closed';
      c.sprite.setTexture(tex);
    }

    for (const col of this.collectibles) {
      col.collected = snap.collectedNodes.includes(col.def.id);
      col.sprite.setVisible(!col.collected);
    }

    for (const g of this.gates) {
      g.unlocked = snap.unlockedGates.includes(g.def.id);
      g.sprite.setVisible(!g.unlocked);
      if (g.sprite.body) {
        g.sprite.body.enable = !g.unlocked;
      }
    }

    this.spawnEnemiesFromLayout();
  }

  private setupInputs(): void {
    const kb = this.input.keyboard;
    if (kb) {
      this.keys = {
        W: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        UP: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
        DOWN: kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
        LEFT: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
        RIGHT: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
        SHIFT: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
        SPACE: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        Q: kb.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
        E: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        ONE: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
        TWO: kb.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
      };
    }

    this.input.mouse?.disableContextMenu();

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (gameStore.isGameplayPaused()) return;
      this.updateAimToPointer(pointer);
      if (pointer.rightButtonDown()) {
        this.tryHeavyAttack();
      } else if (pointer.leftButtonDown()) {
        this.tryBasicComboAttack();
      }
    });
  }

  private clearHeldInputs(): void {
    if (!this.keys) return;
    Object.values(this.keys).forEach((k) => {
      if (k) k.isDown = false;
    });
    this.movementState.velX = 0;
    this.movementState.velY = 0;
  }

  private updateAimToPointer(pointer: Phaser.Input.Pointer): void {
    const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
    this.aimAngle = Phaser.Math.Angle.Between(
      this.player.x,
      this.player.y - 18,
      worldPt.x,
      worldPt.y
    );
  }

  private getAimCardinalDir(): CardinalDir {
    return direction8ToCardinal(angleToDirection8(this.aimAngle));
  }

  public update(_time: number, rawDt: number): void {
    const snap = gameStore.getSnapshot();
    if (snap.worldResetNonce !== this.lastResetNonce) {
      this.lastResetNonce = snap.worldResetNonce;
      this.syncWorldStateFromStore();
    }

    if (gameStore.isGameplayPaused()) {
      if (this.physics.world.isPaused) {
        this.physics.world.resume();
      }
      this.player.setVelocity(0, 0);
      this.enemies.forEach((e) => e.sprite.setVelocity(0, 0));
      return;
    }

    const dtMs = Math.min(rawDt, 50);
    const dt = dtMs / 1000;

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dtMs;
      if (!this.physics.world.isPaused) {
        this.physics.world.pause();
      }
      if (this.hitstopTimer <= 0 && this.physics.world.isPaused) {
        this.physics.world.resume();
      }
      return;
    }
    if (this.physics.world.isPaused) {
      this.physics.world.resume();
    }

    this.updateTimers(dtMs);
    this.handlePlayerMovementAndActions(dt, dtMs);
    this.updateActiveHitboxes(dtMs);
    this.updateEnemies(dtMs);
    this.updateProjectiles(dt);
    this.updateDungeonTraps(dtMs);
    this.depthSort.update(this.player.x, this.player.y, dt);
    this.envEffects.update(dtMs, this.player.x, this.player.y);
    this.checkInteractables();

    const isMoving = Math.hypot(this.movementState.velX, this.movementState.velY) > 18;
    this.cameraController.update(dt, this.movementState.lastDirection8, isMoving);

    this.playerLight.setPosition(this.player.x, this.player.y - 18);
    if (this.movementState.invulnTimerMs > 0 && this.movementState.isDodging) {
      this.dodgeShieldRing.setVisible(true).setPosition(this.player.x, this.player.y - 18);
    } else {
      this.dodgeShieldRing.setVisible(false);
    }

    gameStore.setPlayerPosition(this.player.x, this.player.y);
    const currentRegion = getRegionAtWorldPos(this.player.x, this.player.y);
    if (currentRegion !== snap.currentRegion) {
      gameStore.reachRegion(currentRegion);
    }

    this.hudSyncTimer += dtMs;
    if (this.hudSyncTimer >= 90) {
      this.hudSyncTimer = 0;
      gameStore.setCooldowns({
        dodgeRemaining: Math.max(0, this.movementState.dodgeCooldownMs),
        skillRemaining: Math.max(0, this.skillCooldown),
        heavyRemaining: Math.max(0, this.heavyCooldown),
      });
    }

    this.minimapSyncTimer += dtMs;
    if (this.minimapSyncTimer >= 180) {
      this.minimapSyncTimer = 0;
      this.syncMiniMap();
    }
  }

  private updateTimers(dtMs: number): void {
    if (this.dodgeNotifyCooldown > 0) this.dodgeNotifyCooldown = Math.max(0, this.dodgeNotifyCooldown - dtMs);
    if (this.comboResetTimer > 0) {
      this.comboResetTimer -= dtMs;
      if (this.comboResetTimer <= 0) this.comboStep = 0;
    }
    if (this.attackLockTimer > 0) {
      this.attackLockTimer = Math.max(0, this.attackLockTimer - dtMs);
    }
    if (this.bufferTimer > 0) {
      this.bufferTimer -= dtMs;
      if (this.bufferTimer <= 0) this.bufferedAction = null;
    }
    if (this.heavyCooldown > 0) this.heavyCooldown = Math.max(0, this.heavyCooldown - dtMs);
    if (this.skillCooldown > 0) this.skillCooldown = Math.max(0, this.skillCooldown - dtMs);
    if (this.hurtFlashTimer > 0) {
      this.hurtFlashTimer -= dtMs;
      if (this.hurtFlashTimer <= 0) {
        this.player.clearTint();
      }
    }

    if (this.attackLockTimer <= 0 && !this.movementState.isDodging && this.bufferedAction) {
      const next = this.bufferedAction;
      this.bufferedAction = null;
      this.bufferTimer = 0;
      if (next === 'basic') this.tryBasicComboAttack();
      else if (next === 'heavy') this.tryHeavyAttack();
      else if (next === 'skill') this.tryEclipseSlash();
    }

    this.mpRegenAccum += dtMs * 0.0035;
    if (this.mpRegenAccum >= 1) {
      const whole = Math.floor(this.mpRegenAccum);
      this.mpRegenAccum -= whole;
      gameStore.regenMp(whole);
    }
  }

  private handlePlayerMovementAndActions(_dt: number, dtMs: number): void {
    const pointer = this.input.activePointer;
    if (pointer) {
      this.updateAimToPointer(pointer);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.ONE)) {
      if (!gameStore.quickUseItem('small_health_potion')) {
        if (!gameStore.quickUseItem('healing_elixir')) {
          gameStore.quickUseItem('starlight_tonic');
        }
      }
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.TWO)) {
      if (!gameStore.quickUseItem('mana_potion')) {
        gameStore.quickUseItem('starlight_tonic');
      }
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.Q)) {
      this.tryEclipseSlash();
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.E)) {
      this.performInteraction();
    }

    const stats = gameStore.getComputedStats();
    const speedBonus = Math.max(0, stats.moveSpeed - 230) * 0.45;
    const dodgeJustPressed = Phaser.Input.Keyboard.JustDown(this.keys.SPACE);

    if (dodgeJustPressed && this.movementState.dodgeCooldownMs <= 0 && !this.movementState.isDodging) {
      this.attackLockTimer = 0;
      this.bufferedAction = null;
    }

    const step = stepPlayerMovement(
      {
        up: this.keys.W.isDown || this.keys.UP.isDown,
        down: this.keys.S.isDown || this.keys.DOWN.isDown,
        left: this.keys.A.isDown || this.keys.LEFT.isDown,
        right: this.keys.D.isDown || this.keys.RIGHT.isDown,
        sprintHeld: this.keys.SHIFT.isDown,
        dodgeJustPressed,
        attackLocked: this.attackLockTimer > 0,
        speedBonus,
        stamina: stats.stamina,
        maxStamina: stats.maxStamina,
      },
      dtMs,
      this.movementState
    );

    if (step.staminaDelta !== 0) {
      gameStore.setStamina(stats.stamina + step.staminaDelta);
    }

    if (step.startedDodge) {
      soundEngine.playDodge();
      this.animController.triggerAction(this.player, 'dodge', step.cardinalDir, 220, true);
      this.spawnAfterimage();
      this.spawnParticleBurst(this.player.x, this.player.y - 6, 0x7dd3fc, 8);
    }

    if (this.movementState.isDodging) {
      this.player.setVelocity(step.vx, step.vy);
      if (Math.random() < 0.48) this.spawnAfterimage();
    } else if (this.attackLockTimer > 0) {
      this.player.setVelocity(step.vx, step.vy);
    } else {
      this.player.setVelocity(step.vx, step.vy);
      if (step.locomotion !== 'idle') {
        this.stepDustTimer += dtMs;
        const dustInterval = step.isSprinting ? 135 : 220;
        if (this.stepDustTimer >= dustInterval) {
          this.stepDustTimer = 0;
          this.spawnFootstepDust(this.player.x, this.player.y + 1);
        }
      }
    }

    this.animController.update(dtMs, this.player, step.locomotion, step.cardinalDir);
    this.player.setDepth(this.player.y);
  }

  private spawnFootstepDust(x: number, y: number): void {
    const dust = this.add.rectangle(x, y, 3, 2, 0xcbd5e1, 0.35).setDepth(y - 2);
    this.tweens.add({
      targets: dust,
      alpha: 0,
      scale: 1.8,
      y: y - 4,
      duration: 240,
      onComplete: () => dust.destroy(),
    });
  }

  private spawnAfterimage(): void {
    const frameIdx = this.player.frame?.name ?? 0;
    const ghost = this.add
      .sprite(this.player.x, this.player.y, 'hero_pixel_sheet', frameIdx)
      .setOrigin(0.5, 0.92)
      .setTint(0x38bdf8)
      .setAlpha(0.5)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(this.player.depth - 1);
    this.tweens.add({
      targets: ghost,
      alpha: 0,
      scale: 0.94,
      duration: 200,
      onComplete: () => ghost.destroy(),
    });
  }

  // --- BLUE ENERGY SWORD COMBAT & ACTIVE PHASER HITBOXES ---
  private tryBasicComboAttack(): void {
    if (this.movementState.isDodging || this.attackLockTimer > 0) {
      if (this.attackLockTimer <= 190) {
        this.bufferedAction = 'basic';
        this.bufferTimer = 200;
      }
      return;
    }
    const step = this.comboStep;
    const spec = COMBO_ATTACK_SPECS[step];
    this.comboStep = (this.comboStep + 1) % 3;
    this.comboResetTimer = 680;
    this.attackLockTimer = spec.lockMs;

    const dir = this.getAimCardinalDir();
    this.animController.triggerAction(this.player, 'attack', dir, spec.lockMs, true);
    soundEngine.playSwordSlash(step);

    const lunge = step === 2 ? 105 : 68;
    this.movementState.velX = Math.cos(this.aimAngle) * lunge;
    this.movementState.velY = Math.sin(this.aimAngle) * lunge;
    this.player.setVelocity(this.movementState.velX, this.movementState.velY);

    this.spawnSlashArc(
      this.aimAngle,
      step === 2 ? 0xbae6fd : 0x7dd3fc,
      step === 2 ? 0.96 : 0.78,
      step === 1
    );
    this.pulseSwordLight(step === 2 ? 1.55 : 1.35);
    this.spawnPlayerMeleeHitbox(this.aimAngle, spec);
  }

  private tryHeavyAttack(): void {
    if (this.heavyCooldown > 0) return;
    if (this.movementState.isDodging || this.attackLockTimer > 0) {
      if (this.attackLockTimer <= 200) {
        this.bufferedAction = 'heavy';
        this.bufferTimer = 210;
      }
      return;
    }
    this.heavyCooldown = 900;
    this.attackLockTimer = HEAVY_ATTACK_SPEC.lockMs;

    const dir = this.getAimCardinalDir();
    this.animController.triggerAction(this.player, 'heavy_attack', dir, HEAVY_ATTACK_SPEC.lockMs, true);
    soundEngine.playHeavyAttack();

    const angle = this.aimAngle;
    this.spawnParticleBurst(this.player.x, this.player.y - 18, 0xfbbf24, 7);
    this.time.delayedCall(115, () => {
      if (!this.scene.isActive() || gameStore.isGameplayPaused()) return;
      this.spawnSlashArc(angle, 0xfde047, 1.08, false);
      this.spawnShockwaveRing(
        this.player.x + Math.cos(angle) * 32,
        this.player.y - 16 + Math.sin(angle) * 32,
        0xfbbf24,
        58
      );
      this.pulseSwordLight(1.75);
      this.spawnPlayerMeleeHitbox(angle, HEAVY_ATTACK_SPEC);
    });
  }

  private tryEclipseSlash(): void {
    if (this.skillCooldown > 0) return;
    if (this.movementState.isDodging || this.attackLockTimer > 0) {
      if (this.attackLockTimer <= 200) {
        this.bufferedAction = 'skill';
        this.bufferTimer = 210;
      }
      return;
    }
    const mpCost = 25;
    if (!gameStore.spendMp(mpCost)) {
      gameStore.pushToast('Không đủ Năng Lượng!', 'Cần 25 Năng lượng để thi triển Nhật Thực Trảm', 'system');
      return;
    }

    this.skillCooldown = 4200;
    this.attackLockTimer = ECLIPSE_CLOSE_SPEC.lockMs;

    const dir = this.getAimCardinalDir();
    this.animController.triggerAction(this.player, 'skill', dir, ECLIPSE_CLOSE_SPEC.lockMs, true);
    soundEngine.playEclipseSkill();
    this.pulseSwordLight(2.15);
    this.spawnShockwaveRing(this.player.x, this.player.y - 18, 0x38bdf8, 82);

    const angle = this.aimAngle;
    const stats = gameStore.getComputedStats();
    const waveDmg = Math.round(stats.attack * ECLIPSE_WAVE_DAMAGE_MULT);

    this.spawnPlayerMeleeHitbox(angle, ECLIPSE_CLOSE_SPEC);

    const sx = this.player.x + Math.cos(angle) * 20;
    const sy = this.player.y - 18 + Math.sin(angle) * 20;
    const wave = this.physics.add.sprite(sx, sy, 'eclipse_wave');
    wave.setRotation(angle);
    wave.setScale(0.85);
    wave.setBlendMode(Phaser.BlendModes.ADD);
    wave.setDepth(4500);
    wave.body?.setCircle(28, 10, 10);

    const speed = 420;
    this.projectiles.push({
      sprite: wave,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      damage: waveDmg,
      fromPlayer: true,
      piercing: true,
      hitIds: new Set(),
      lifeMs: 780,
    });

    this.spawnParticleBurst(sx, sy, 0x38bdf8, 16);
  }

  private spawnPlayerMeleeHitbox(angle: number, spec: AttackSpec): void {
    const offsetDist = spec.range * 0.56;
    const hx = this.player.x + Math.cos(angle) * offsetDist;
    const hy = this.player.y - 16 + Math.sin(angle) * offsetDist;
    const size = spec.hitboxRadius * 2;
    const zone = this.add.zone(hx, hy, size, size);
    this.physics.add.existing(zone);
    const body = zone.body as Phaser.Physics.Arcade.Body;
    body.setCircle(spec.hitboxRadius);
    body.setAllowGravity(false);

    this.activeHitboxes.push({
      zone,
      fromPlayer: true,
      originX: this.player.x,
      originY: this.player.y - 16,
      aimAngle: angle,
      spec,
      hitIds: new Set(),
      lifeMs: spec.activeMs,
    });
  }

  private spawnEnemyMeleeHitbox(x: number, y: number, radius: number, damage: number, activeMs = 110): void {
    const zone = this.add.zone(x, y, radius * 2, radius * 2);
    this.physics.add.existing(zone);
    const body = zone.body as Phaser.Physics.Arcade.Body;
    body.setCircle(radius);
    body.setAllowGravity(false);

    this.activeHitboxes.push({
      zone,
      fromPlayer: false,
      originX: x,
      originY: y,
      aimAngle: 0,
      enemyAttackDamage: damage,
      hitIds: new Set(),
      lifeMs: activeMs,
    });
  }

  private updateActiveHitboxes(dtMs: number): void {
    const stats = gameStore.getComputedStats();

    for (let i = this.activeHitboxes.length - 1; i >= 0; i--) {
      const hb = this.activeHitboxes[i];
      hb.lifeMs -= dtMs;

      if (hb.fromPlayer && hb.spec) {
        const spec = hb.spec;
        const offsetDist = spec.range * 0.56;
        hb.zone.setPosition(
          this.player.x + Math.cos(hb.aimAngle) * offsetDist,
          this.player.y - 16 + Math.sin(hb.aimAngle) * offsetDist
        );
        (hb.zone.body as Phaser.Physics.Arcade.Body | null)?.updateFromGameObject();

        for (const enemy of this.enemies) {
          if (enemy.state === 'DEAD' || hb.hitIds.has(enemy.id)) continue;
          const overlaps = this.physics.overlap(hb.zone, enemy.sprite);
          if (!overlaps) continue;

          const pad = enemy.type === 'ancient_guardian' ? 32 : 20;
          if (
            !isTargetWithinArc(
              this.player.x,
              this.player.y - 16,
              hb.aimAngle,
              enemy.sprite.x,
              enemy.sprite.y - enemy.centerOffsetY,
              spec.range,
              spec.arcHalfWidthRad,
              pad
            )
          ) {
            continue;
          }

          hb.hitIds.add(enemy.id);
          const cfg = ENEMY_CONFIGS[enemy.type];
          const { damage, isCrit } = computePlayerAttackDamage(stats, cfg, spec.damageMultiplier);
          const knockAngle = Phaser.Math.Angle.Between(
            this.player.x,
            this.player.y,
            enemy.sprite.x,
            enemy.sprite.y
          );
          this.damageEnemy(enemy, damage, isCrit, knockAngle, spec.knockback, spec.canStagger);

          if (spec.hitstopMs > 0) {
            this.hitstopTimer = Math.max(this.hitstopTimer, spec.hitstopMs);
          }
          if (spec.shakeDuration > 0) {
            this.cameraController.shake(spec.shakeDuration, spec.shakeIntensity);
          }
        }
      } else if (!hb.fromPlayer && hb.enemyAttackDamage !== undefined) {
        if (!hb.hitIds.has('player') && this.physics.overlap(hb.zone, this.player)) {
          hb.hitIds.add('player');
          this.hitPlayer(hb.enemyAttackDamage);
        }
      }

      if (hb.lifeMs <= 0) {
        hb.zone.destroy();
        this.activeHitboxes.splice(i, 1);
      }
    }
  }

  private pulseSwordLight(boostScale: number): void {
    this.tweens.killTweensOf(this.playerLight);
    this.playerLight.setScale(1.7 * boostScale).setAlpha(0.5);
    this.tweens.add({
      targets: this.playerLight,
      scale: 1.7,
      alpha: 0.24,
      duration: 260,
      ease: 'Quad.easeOut',
    });
  }

  private spawnShockwaveRing(x: number, y: number, color: number, maxRadius: number): void {
    const ring = this.add.circle(x, y, 10, color, 0.14).setDepth(4490);
    ring.setStrokeStyle(2, color, 0.9);
    this.tweens.add({
      targets: ring,
      scale: maxRadius / 10,
      alpha: 0,
      duration: 240,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  private spawnSlashArc(angle: number, tint: number, scale: number, flipY = false): void {
    const dist = 24;
    const sx = this.player.x + Math.cos(angle) * dist;
    const sy = this.player.y - 18 + Math.sin(angle) * dist;
    const arc = this.add
      .sprite(sx, sy, 'slash_arc')
      .setRotation(angle)
      .setFlipY(flipY)
      .setTint(tint)
      .setScale(scale)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(4500);
    this.tweens.add({
      targets: arc,
      alpha: 0,
      scale: scale * 1.22,
      duration: 160,
      onComplete: () => arc.destroy(),
    });
    this.spawnParticleBurst(sx, sy, tint, 4);
  }

  private damageEnemy(
    enemy: EnemyInstance,
    finalDamage: number,
    isCrit: boolean,
    knockAngle: number,
    knockback: number,
    canStagger = false
  ): void {
    if (enemy.state === 'DEAD') return;
    const cfg = ENEMY_CONFIGS[enemy.type];
    const dmg = Math.max(3, Math.round(finalDamage));
    enemy.hp = Math.max(0, enemy.hp - dmg);
    enemy.hurtTimer = 150;
    enemy.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);

    this.tweens.killTweensOf(enemy.sprite);
    enemy.sprite.setScale(1.16, 0.86);
    this.tweens.add({
      targets: enemy.sprite,
      scaleX: 1,
      scaleY: 1,
      duration: 150,
      ease: 'Back.easeOut',
    });

    if (canStagger && !cfg.isBoss && enemy.state === 'TELEGRAPH') {
      enemy.state = 'COOLDOWN';
      enemy.stateTimer = 260;
      enemy.telegraphGraphic?.clear();
    }

    soundEngine.playEnemyHit(isCrit);
    this.spawnParticleBurst(
      enemy.sprite.x,
      enemy.sprite.y - enemy.centerOffsetY,
      isCrit ? 0xfbbf24 : 0x7dd3fc,
      isCrit ? 12 : 7
    );
    this.spawnDamageText(enemy.sprite.x, enemy.sprite.y - enemy.centerOffsetY - 18, dmg, isCrit);

    const kbMult = cfg.isBoss ? 0.16 : 0.85;
    enemy.sprite.setVelocity(Math.cos(knockAngle) * knockback * kbMult, Math.sin(knockAngle) * knockback * kbMult);

    if (cfg.isBoss) {
      if (enemy.bossPhase === 1 && enemy.hp <= enemy.maxHp * 0.5 && enemy.hp > 0) {
        enemy.bossPhase = 2;
        gameStore.pushToast('Vệ Thần Cổ Đại bước vào Giai Đoạn 2!', 'Cuồng Nộ Nhật Thực đã thức tỉnh', 'epic');
        this.cameraController.shake(260, 0.01);
        this.spawnShockwaveRing(enemy.sprite.x, enemy.sprite.y - 36, 0xc084fc, 130);
        this.spawnParticleBurst(enemy.sprite.x, enemy.sprite.y - 36, 0xc084fc, 22);
      }
      gameStore.setBossHud({
        active: enemy.hp > 0,
        name: cfg.name,
        subtitle: enemy.bossPhase === 2 ? 'Giai Đoạn 2 · Cuồng Nộ Nhật Thực' : 'Kẻ Canh Gác Nhật Thực',
        hp: enemy.hp,
        maxHp: enemy.maxHp,
        phase: enemy.bossPhase,
      });
    }

    if (enemy.hp <= 0) {
      this.killEnemy(enemy);
    }
  }

  private killEnemy(enemy: EnemyInstance): void {
    enemy.state = 'DEAD';
    enemy.telegraphGraphic?.clear();
    this.tweens.killTweensOf(enemy.sprite);
    enemy.sprite.setScale(1, 1);
    enemy.sprite.clearTint();
    enemy.sprite.setVelocity(0, 0);
    if (enemy.sprite.body) enemy.sprite.body.enable = false;
    soundEngine.playEnemyDeath();

    const cfg = ENEMY_CONFIGS[enemy.type];
    this.spawnParticleBurst(
      enemy.sprite.x,
      enemy.sprite.y - enemy.centerOffsetY,
      cfg.isBoss ? 0xc084fc : 0xa855f7,
      cfg.isBoss ? 28 : 14
    );

    this.tweens.add({
      targets: [enemy.sprite, enemy.hpBarBg, enemy.hpBarFill, enemy.nameText],
      alpha: 0,
      duration: 320,
      onComplete: () => {
        enemy.sprite.setVisible(false);
        enemy.hpBarBg.setVisible(false);
        enemy.hpBarFill.setVisible(false);
        enemy.nameText.setVisible(false);
      },
    });

    const goldDrop = Phaser.Math.Between(cfg.goldMin, cfg.goldMax);
    gameStore.gainGold(goldDrop);
    gameStore.gainExp(cfg.expReward);

    for (const drop of cfg.drops) {
      if (Math.random() <= drop.chance) {
        gameStore.addItem(drop.itemId, drop.quantity);
      }
    }

    if (cfg.isBoss) {
      gameStore.recordBossDefeated();
    } else {
      gameStore.recordEnemyKill(enemy.type);
    }
  }

  private spawnDamageText(x: number, y: number, amount: number, isCrit: boolean): void {
    const label = isCrit ? `${amount}!` : `${amount}`;
    const txt = this.add
      .text(x + Phaser.Math.Between(-8, 8), y, label, {
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: isCrit ? '14px' : '11px',
        fontStyle: 'bold',
        color: isCrit ? '#fbbf24' : '#f8fafc',
        stroke: '#020617',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(4900);

    this.tweens.add({
      targets: txt,
      y: y - 24,
      alpha: 0,
      scale: isCrit ? 1.2 : 1,
      duration: 600,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private spawnParticleBurst(x: number, y: number, tint: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const p = this.add
        .sprite(x, y, 'particle_glow')
        .setTint(tint)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(4800)
        .setScale(Phaser.Math.FloatBetween(0.45, 0.95));
      const ang = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const spd = Phaser.Math.FloatBetween(26, 110);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(ang) * spd * 0.4,
        y: y + Math.sin(ang) * spd * 0.4,
        alpha: 0,
        scale: 0.1,
        duration: Phaser.Math.Between(240, 440),
        onComplete: () => p.destroy(),
      });
    }
  }

  private updateDungeonTraps(dtMs: number): void {
    for (const tr of this.traps) {
      if (tr.hurtCooldownMs > 0) {
        tr.hurtCooldownMs = Math.max(0, tr.hurtCooldownMs - dtMs);
      }
      tr.phaseMs = (tr.phaseMs + dtMs) % 2800;
      const shouldBeActive = tr.phaseMs >= 2050;
      if (shouldBeActive !== tr.active) {
        tr.active = shouldBeActive;
        tr.sprite.setFrame(tr.active ? 1 : 0);
      }
      if (tr.phaseMs >= 1650 && tr.phaseMs < 2050) {
        tr.sprite.setTint(0xfca5a5);
      } else {
        tr.sprite.clearTint();
      }

      if (tr.active && tr.hurtCooldownMs <= 0) {
        const d = Phaser.Math.Distance.Between(this.player.x, this.player.y - 4, tr.x, tr.y);
        if (d <= 16) {
          tr.hurtCooldownMs = 850;
          this.hitPlayer(tr.damage);
        }
      }
    }
  }

  // --- ENEMY AI STATE MACHINE ---
  private updateEnemies(dtMs: number): void {
    const playerInArena = isPlayerInBossArena(this.player.x, this.player.y);

    for (const enemy of this.enemies) {
      if (enemy.state === 'DEAD') continue;
      const cfg = ENEMY_CONFIGS[enemy.type];

      if (enemy.hurtTimer > 0) {
        enemy.hurtTimer -= dtMs;
        if (enemy.hurtTimer <= 0) {
          enemy.sprite.clearTint();
        }
      }

      if (enemy.cooldownTimer > 0) {
        enemy.cooldownTimer = Math.max(0, enemy.cooldownTimer - dtMs);
      }

      const distToPlayer = Phaser.Math.Distance.Between(
        enemy.sprite.x,
        enemy.sprite.y,
        this.player.x,
        this.player.y
      );
      const angleToPlayer = Phaser.Math.Angle.Between(
        enemy.sprite.x,
        enemy.sprite.y,
        this.player.x,
        this.player.y
      );

      const barW = cfg.isBoss ? 76 : cfg.isElite ? 44 : 36;
      const yOffset = cfg.isBoss ? -102 : cfg.isElite ? -72 : -56;
      enemy.hpBarBg.setPosition(enemy.sprite.x, enemy.sprite.y + yOffset);
      enemy.hpBarFill.setPosition(enemy.sprite.x - barW / 2, enemy.sprite.y + yOffset);
      enemy.hpBarFill.setSize((enemy.hp / enemy.maxHp) * barW, 4);
      enemy.nameText.setPosition(enemy.sprite.x, enemy.sprite.y + yOffset - 9);
      enemy.sprite.setDepth(enemy.sprite.y);

      if (cfg.isBoss) {
        if (playerInArena) {
          gameStore.setBossHud({
            active: true,
            name: cfg.name,
            subtitle: enemy.bossPhase === 2 ? 'Giai Đoạn 2 · Cuồng Nộ Nhật Thực' : 'Kẻ Canh Gác Nhật Thực',
            hp: enemy.hp,
            maxHp: enemy.maxHp,
            phase: enemy.bossPhase,
          });
        } else {
          gameStore.setBossHud({
            active: false,
            name: cfg.name,
            subtitle: '',
            hp: enemy.hp,
            maxHp: enemy.maxHp,
            phase: enemy.bossPhase,
          });
        }
      }

      if (enemy.hurtTimer > 60 && !cfg.isBoss) continue;

      const detRange = cfg.detectionRange * 0.78;
      const atkRange = cfg.attackRange * 0.78;
      const moveSpeed = cfg.speed * 0.82;

      if (enemy.state === 'PATROL') {
        if (distToPlayer <= detRange && (!cfg.isBoss || playerInArena)) {
          enemy.state = 'CHASE';
          continue;
        }
        enemy.stateTimer -= dtMs;
        if (enemy.stateTimer <= 0) {
          enemy.stateTimer = Phaser.Math.Between(1400, 2600);
          enemy.patrolTargetX = enemy.homeX + Phaser.Math.Between(-64, 64);
          enemy.patrolTargetY = enemy.homeY + Phaser.Math.Between(-64, 64);
        }
        const pDist = Phaser.Math.Distance.Between(
          enemy.sprite.x,
          enemy.sprite.y,
          enemy.patrolTargetX,
          enemy.patrolTargetY
        );
        if (pDist > 10) {
          const ang = Phaser.Math.Angle.Between(
            enemy.sprite.x,
            enemy.sprite.y,
            enemy.patrolTargetX,
            enemy.patrolTargetY
          );
          enemy.sprite.setVelocity(Math.cos(ang) * moveSpeed * 0.45, Math.sin(ang) * moveSpeed * 0.45);
          enemy.sprite.setFlipX(Math.cos(ang) < 0);
          this.playEnemyWalkAnim(enemy);
        } else {
          enemy.sprite.setVelocity(0, 0);
        }
      } else if (enemy.state === 'CHASE') {
        if (distToPlayer > detRange * 1.45 || (cfg.isBoss && !playerInArena)) {
          enemy.state = 'PATROL';
          enemy.telegraphGraphic?.clear();
          continue;
        }

        enemy.sprite.setFlipX(Math.cos(angleToPlayer) < 0);

        if (cfg.isBoss) {
          if (enemy.cooldownTimer <= 0 && distToPlayer <= 250) {
            this.startBossTelegraph(enemy);
          } else {
            const spd = enemy.bossPhase === 2 ? moveSpeed * 1.22 : moveSpeed;
            enemy.sprite.setVelocity(Math.cos(angleToPlayer) * spd, Math.sin(angleToPlayer) * spd);
            this.playEnemyWalkAnim(enemy);
          }
          continue;
        }

        if (enemy.type === 'arcane_skeleton') {
          if (distToPlayer < 95) {
            enemy.sprite.setVelocity(-Math.cos(angleToPlayer) * moveSpeed, -Math.sin(angleToPlayer) * moveSpeed);
          } else if (distToPlayer > atkRange) {
            enemy.sprite.setVelocity(Math.cos(angleToPlayer) * moveSpeed, Math.sin(angleToPlayer) * moveSpeed);
          } else {
            enemy.sprite.setVelocity(0, 0);
            if (enemy.cooldownTimer <= 0) {
              this.startEnemyTelegraph(enemy, 450);
            }
          }
          this.playEnemyWalkAnim(enemy);
        } else if (enemy.type === 'void_stalker') {
          if (distToPlayer <= atkRange && enemy.cooldownTimer <= 0) {
            this.startEnemyTelegraph(enemy, 320);
          } else {
            const weave = Math.sin(enemy.bossPatternIndex + this.time.now * 0.005) * 0.35;
            enemy.sprite.setVelocity(
              Math.cos(angleToPlayer + weave) * moveSpeed,
              Math.sin(angleToPlayer + weave) * moveSpeed
            );
            this.playEnemyWalkAnim(enemy);
          }
        } else {
          if (distToPlayer <= atkRange && enemy.cooldownTimer <= 0) {
            const windup =
              enemy.type === 'crimson_alpha_wolf'
                ? 300
                : enemy.type === 'corrupted_wolf'
                ? 360
                : enemy.type === 'shadow_knight'
                ? 480
                : 440;
            this.startEnemyTelegraph(enemy, windup);
          } else {
            enemy.sprite.setVelocity(Math.cos(angleToPlayer) * moveSpeed, Math.sin(angleToPlayer) * moveSpeed);
            this.playEnemyWalkAnim(enemy);
          }
        }
      } else if (enemy.state === 'TELEGRAPH') {
        enemy.sprite.setVelocity(0, 0);
        enemy.stateTimer -= dtMs;
        this.drawTelegraphIndicator(enemy);
        if (enemy.stateTimer <= 0) {
          enemy.telegraphGraphic?.clear();
          this.executeEnemyAttack(enemy);
        }
      } else if (enemy.state === 'ATTACK') {
        enemy.stateTimer -= dtMs;
        if (enemy.stateTimer <= 0) {
          enemy.state = 'COOLDOWN';
          enemy.stateTimer =
            enemy.type === 'corrupted_wolf' || enemy.type === 'crimson_alpha_wolf' ? 400 : 320;
        }
      } else if (enemy.state === 'COOLDOWN') {
        enemy.stateTimer -= dtMs;
        if (enemy.type === 'corrupted_wolf' || enemy.type === 'crimson_alpha_wolf') {
          enemy.sprite.setVelocity(
            -Math.cos(angleToPlayer) * moveSpeed * 0.45,
            -Math.sin(angleToPlayer) * moveSpeed * 0.45
          );
        } else {
          enemy.sprite.setVelocity(0, 0);
        }
        if (enemy.stateTimer <= 0) {
          enemy.state = 'CHASE';
        }
      }
    }
  }

  private playEnemyWalkAnim(enemy: EnemyInstance): void {
    const animMap: Record<EnemyTypeId, string> = {
      corrupted_wolf: 'wolf_walk',
      crimson_alpha_wolf: 'alpha_wolf_walk',
      forest_goblin: 'goblin_walk',
      arcane_skeleton: 'skeleton_idle',
      shadow_knight: 'knight_walk',
      void_stalker: 'stalker_hover',
      ancient_guardian: 'guardian_idle',
    };
    const key = animMap[enemy.type];
    if (enemy.sprite.anims.currentAnim?.key !== key) {
      enemy.sprite.play(key, true);
    }
  }

  private startEnemyTelegraph(enemy: EnemyInstance, durationMs: number): void {
    enemy.state = 'TELEGRAPH';
    enemy.stateTimer = durationMs;
    enemy.telegraphTotalMs = durationMs;
    enemy.pendingAttackPos = { x: this.player.x, y: this.player.y };
    enemy.sprite.stop();
    enemy.sprite.setFrame(2);
  }

  private startBossTelegraph(boss: EnemyInstance): void {
    const patterns: ('slam' | 'projectiles' | 'explosion')[] = ['slam', 'projectiles', 'explosion'];
    const pattern = patterns[boss.bossPatternIndex % patterns.length];
    boss.bossPatternIndex += 1;

    boss.state = 'TELEGRAPH';
    boss.pendingBossPattern = pattern;
    boss.pendingAttackPos = { x: this.player.x, y: this.player.y };
    const dur = boss.bossPhase === 2 ? 680 : 860;
    boss.stateTimer = dur;
    boss.telegraphTotalMs = dur;
    boss.sprite.stop();
    boss.sprite.setFrame(2);
    soundEngine.playBossTelegraph();
  }

  private drawTelegraphIndicator(enemy: EnemyInstance): void {
    const g = enemy.telegraphGraphic;
    if (!g) return;
    g.clear();

    const progress = Math.max(0.08, Math.min(1, 1 - enemy.stateTimer / Math.max(1, enemy.telegraphTotalMs)));

    if (enemy.type === 'ancient_guardian') {
      const p = enemy.pendingBossPattern;
      if (p === 'slam' && enemy.pendingAttackPos) {
        g.fillStyle(0xf43f5e, 0.14);
        g.fillCircle(enemy.pendingAttackPos.x, enemy.pendingAttackPos.y, 68);
        g.fillStyle(0xf43f5e, 0.28);
        g.fillCircle(enemy.pendingAttackPos.x, enemy.pendingAttackPos.y, 68 * progress);
        g.lineStyle(2, 0xfb7185, 0.95);
        g.strokeCircle(enemy.pendingAttackPos.x, enemy.pendingAttackPos.y, 68);
      } else if (p === 'explosion') {
        g.fillStyle(0xa855f7, 0.12);
        g.fillCircle(enemy.sprite.x, enemy.sprite.y - 16, 114);
        g.fillStyle(0xc084fc, 0.25);
        g.fillCircle(enemy.sprite.x, enemy.sprite.y - 16, 114 * progress);
        g.lineStyle(2, 0xe879f9, 0.95);
        g.strokeCircle(enemy.sprite.x, enemy.sprite.y - 16, 114);
      } else if (p === 'projectiles') {
        const ang = Phaser.Math.Angle.Between(
          enemy.sprite.x,
          enemy.sprite.y - 24,
          this.player.x,
          this.player.y - 12
        );
        g.lineStyle(2, 0xc084fc, 0.4 + progress * 0.5);
        const offsets = enemy.bossPhase === 2 ? [-0.45, -0.22, 0, 0.22, 0.45] : [-0.28, 0, 0.28];
        for (const offset of offsets) {
          g.beginPath();
          g.moveTo(enemy.sprite.x, enemy.sprite.y - 24);
          g.lineTo(
            enemy.sprite.x + Math.cos(ang + offset) * 190,
            enemy.sprite.y - 24 + Math.sin(ang + offset) * 190
          );
          g.strokePath();
        }
      }
      return;
    }

    if (enemy.type === 'arcane_skeleton') {
      g.lineStyle(1.5 + progress, 0xc084fc, 0.45 + progress * 0.45);
      g.beginPath();
      g.moveTo(enemy.sprite.x, enemy.sprite.y - 18);
      g.lineTo(this.player.x, this.player.y - 12);
      g.strokePath();
    } else if (enemy.type === 'void_stalker') {
      const ang = Phaser.Math.Angle.Between(enemy.sprite.x, enemy.sprite.y, this.player.x, this.player.y);
      g.lineStyle(2, 0x22d3ee, 0.55 + progress * 0.4);
      g.beginPath();
      g.moveTo(enemy.sprite.x, enemy.sprite.y - 14);
      g.lineTo(enemy.sprite.x + Math.cos(ang) * 105, enemy.sprite.y - 14 + Math.sin(ang) * 105);
      g.strokePath();
      g.fillStyle(0x22d3ee, 0.14);
      g.fillCircle(enemy.sprite.x, enemy.sprite.y - 10, 50 * progress);
    } else {
      const r = ENEMY_CONFIGS[enemy.type].attackRange * 0.78 + (enemy.type === 'shadow_knight' ? 10 : 6);
      const col = enemy.type === 'shadow_knight' ? 0xc084fc : 0xf43f5e;
      g.fillStyle(col, 0.13);
      g.fillCircle(enemy.sprite.x, enemy.sprite.y - 8, r);
      g.fillStyle(col, 0.28);
      g.fillCircle(enemy.sprite.x, enemy.sprite.y - 8, r * progress);
      g.lineStyle(1.5, col, 0.88);
      g.strokeCircle(enemy.sprite.x, enemy.sprite.y - 8, r);
    }
  }

  private executeEnemyAttack(enemy: EnemyInstance): void {
    const cfg = ENEMY_CONFIGS[enemy.type];
    enemy.sprite.setFrame(3);
    enemy.cooldownTimer = cfg.isBoss && enemy.bossPhase === 2 ? cfg.attackCooldown * 0.75 : cfg.attackCooldown;

    if (enemy.type === 'ancient_guardian') {
      const pattern = enemy.pendingBossPattern ?? 'slam';
      if (pattern === 'slam' && enemy.pendingAttackPos) {
        soundEngine.playBossSlam();
        this.cameraController.shake(220, 0.011);
        this.spawnShockwaveRing(enemy.pendingAttackPos.x, enemy.pendingAttackPos.y, 0xf43f5e, 68);
        this.spawnParticleBurst(enemy.pendingAttackPos.x, enemy.pendingAttackPos.y, 0xf43f5e, 18);
        this.spawnEnemyMeleeHitbox(enemy.pendingAttackPos.x, enemy.pendingAttackPos.y, 68, cfg.attack * 1.25, 130);
      } else if (pattern === 'explosion') {
        soundEngine.playBossSlam();
        this.cameraController.shake(240, 0.013);
        this.spawnShockwaveRing(enemy.sprite.x, enemy.sprite.y - 16, 0xc084fc, 114);
        this.spawnParticleBurst(enemy.sprite.x, enemy.sprite.y - 16, 0xc084fc, 22);
        this.spawnEnemyMeleeHitbox(enemy.sprite.x, enemy.sprite.y - 16, 114, cfg.attack * 1.3, 140);
        const count = enemy.bossPhase === 2 ? 10 : 6;
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2;
          this.spawnEnemyProjectile(enemy.sprite.x, enemy.sprite.y - 24, ang, 210, cfg.attack * 0.85);
        }
      } else {
        const baseAng = Phaser.Math.Angle.Between(
          enemy.sprite.x,
          enemy.sprite.y - 24,
          this.player.x,
          this.player.y - 12
        );
        const offsets = enemy.bossPhase === 2 ? [-0.45, -0.22, 0, 0.22, 0.45] : [-0.28, 0, 0.28];
        for (const off of offsets) {
          this.spawnEnemyProjectile(enemy.sprite.x, enemy.sprite.y - 24, baseAng + off, 235, cfg.attack * 0.9);
        }
      }
      enemy.state = 'COOLDOWN';
      enemy.stateTimer = 600;
      return;
    }

    if (enemy.type === 'arcane_skeleton') {
      const ang = Phaser.Math.Angle.Between(enemy.sprite.x, enemy.sprite.y - 18, this.player.x, this.player.y - 12);
      this.spawnEnemyProjectile(enemy.sprite.x, enemy.sprite.y - 18, ang, 220, cfg.attack);
      enemy.state = 'COOLDOWN';
      enemy.stateTimer = 380;
    } else if (enemy.type === 'void_stalker') {
      const ang = Phaser.Math.Angle.Between(enemy.sprite.x, enemy.sprite.y, this.player.x, this.player.y);
      enemy.sprite.setVelocity(Math.cos(ang) * 210, Math.sin(ang) * 210);
      this.spawnEnemyMeleeHitbox(
        enemy.sprite.x + Math.cos(ang) * 20,
        enemy.sprite.y - 10 + Math.sin(ang) * 20,
        46,
        cfg.attack,
        140
      );
      for (let k = 0; k < 4; k++) {
        this.spawnEnemyProjectile(enemy.sprite.x, enemy.sprite.y - 18, ang + k * (Math.PI / 2), 195, cfg.attack * 0.8);
      }
      this.spawnParticleBurst(enemy.sprite.x, enemy.sprite.y - 18, 0x22d3ee, 8);
      enemy.state = 'ATTACK';
      enemy.stateTimer = 150;
    } else if (enemy.type === 'shadow_knight') {
      enemy.bossPatternIndex += 1;
      const ang = Phaser.Math.Angle.Between(enemy.sprite.x, enemy.sprite.y, this.player.x, this.player.y);
      enemy.sprite.setVelocity(Math.cos(ang) * 90, Math.sin(ang) * 90);
      this.spawnShockwaveRing(enemy.sprite.x, enemy.sprite.y - 14, 0xc084fc, 64);
      this.spawnEnemyMeleeHitbox(
        enemy.sprite.x + Math.cos(ang) * 18,
        enemy.sprite.y - 10 + Math.sin(ang) * 18,
        cfg.attackRange * 0.78 + 10,
        cfg.attack,
        150
      );
      if (enemy.bossPatternIndex % 2 === 0) {
        for (const off of [-0.32, 0, 0.32]) {
          this.spawnEnemyProjectile(enemy.sprite.x, enemy.sprite.y - 20, ang + off, 195, cfg.attack * 0.85);
        }
      }
      enemy.state = 'ATTACK';
      enemy.stateTimer = 150;
    } else if (enemy.type === 'corrupted_wolf' || enemy.type === 'crimson_alpha_wolf') {
      const ang = Phaser.Math.Angle.Between(enemy.sprite.x, enemy.sprite.y, this.player.x, this.player.y);
      const lungeSpeed = enemy.type === 'crimson_alpha_wolf' ? 225 : 190;
      enemy.sprite.setVelocity(Math.cos(ang) * lungeSpeed, Math.sin(ang) * lungeSpeed);
      this.spawnEnemyMeleeHitbox(
        enemy.sprite.x + Math.cos(ang) * 18,
        enemy.sprite.y - 6 + Math.sin(ang) * 18,
        cfg.attackRange * 0.78 + 8,
        cfg.attack,
        140
      );
      enemy.state = 'ATTACK';
      enemy.stateTimer = 140;
    } else {
      const ang = Phaser.Math.Angle.Between(enemy.sprite.x, enemy.sprite.y, this.player.x, this.player.y);
      enemy.sprite.setVelocity(Math.cos(ang) * 76, Math.sin(ang) * 76);
      this.spawnEnemyMeleeHitbox(
        enemy.sprite.x + Math.cos(ang) * 16,
        enemy.sprite.y - 8 + Math.sin(ang) * 16,
        cfg.attackRange * 0.78 + 8,
        cfg.attack,
        120
      );
      enemy.state = 'ATTACK';
      enemy.stateTimer = 120;
    }
  }

  private spawnEnemyProjectile(
    x: number,
    y: number,
    angle: number,
    speed: number,
    damage: number
  ): void {
    const bolt = this.physics.add
      .sprite(x, y, 'magic_bolt')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(4500);
    bolt.body?.setCircle(6, 2, 2);
    this.projectiles.push({
      sprite: bolt,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      damage,
      fromPlayer: false,
      piercing: false,
      hitIds: new Set(),
      lifeMs: 2200,
    });
  }

  private hitPlayer(rawDamage: number): void {
    if (this.movementState.invulnTimerMs > 0) {
      if (this.movementState.isDodging && this.dodgeNotifyCooldown <= 0) {
        this.dodgeNotifyCooldown = 450;
        const callout = this.add
          .text(this.player.x, this.player.y - 44, 'NÉ ĐÒN!', {
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            fontSize: '10px',
            fontStyle: 'bold',
            color: '#7dd3fc',
            stroke: '#020617',
            strokeThickness: 2.5,
          })
          .setOrigin(0.5)
          .setDepth(4950);
        this.tweens.add({
          targets: callout,
          y: this.player.y - 62,
          alpha: 0,
          duration: 500,
          onComplete: () => callout.destroy(),
        });
      }
      return;
    }

    this.movementState.invulnTimerMs = 420;
    this.hurtFlashTimer = 200;
    this.player.setTint(0xf87171);
    this.cameraController.shake(125, 0.0065);
    soundEngine.playPlayerHurt();
    const dmg = gameStore.damagePlayer(rawDamage);
    this.spawnDamageText(this.player.x, this.player.y - 38, dmg, false);

    if (gameStore.getSnapshot().computedStats.hp <= 0) {
      this.animController.triggerAction(this.player, 'death', this.movementState.lastCardinalDir, 700, true);
    } else {
      this.animController.triggerAction(this.player, 'hurt', this.movementState.lastCardinalDir, 200, true);
    }
  }

  private updateProjectiles(dt: number): void {
    const dtMs = dt * 1000;
    const stats = gameStore.getComputedStats();

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.lifeMs -= dtMs;
      p.sprite.x += p.vx * dt;
      p.sprite.y += p.vy * dt;
      (p.sprite.body as Phaser.Physics.Arcade.Body | null)?.updateFromGameObject();

      if (p.fromPlayer && Math.random() < 0.5) {
        const trail = this.add
          .sprite(p.sprite.x, p.sprite.y, 'particle_glow')
          .setTint(0x38bdf8)
          .setScale(0.55)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(4490);
        this.tweens.add({
          targets: trail,
          alpha: 0,
          scale: 0.1,
          duration: 180,
          onComplete: () => trail.destroy(),
        });
      }

      let destroy = p.lifeMs <= 0;

      const tx = Math.floor(p.sprite.x / TILE_SIZE);
      const ty = Math.floor(p.sprite.y / TILE_SIZE);
      if (tx < 0 || ty < 0 || tx >= MAP_COLS || ty >= MAP_ROWS) {
        destroy = true;
      } else {
        const tile = this.layout.tiles[ty][tx];
        if (tile === TileType.WALL_RUIN || tile === TileType.WALL_ROCK || tile === TileType.WALL_TREE) {
          destroy = true;
        }
      }

      if (!destroy && p.fromPlayer) {
        for (const e of this.enemies) {
          if (e.state === 'DEAD' || p.hitIds.has(e.id)) continue;
          if (this.physics.overlap(p.sprite, e.sprite)) {
            p.hitIds.add(e.id);
            const ang = Math.atan2(p.vy, p.vx);
            const cfg = ENEMY_CONFIGS[e.type];
            const { damage, isCrit } = computePlayerAttackDamage(stats, cfg, ECLIPSE_WAVE_DAMAGE_MULT);
            this.damageEnemy(e, damage, isCrit, ang, 170, true);
            if (!p.piercing) {
              destroy = true;
              break;
            }
          }
        }
      } else if (!destroy && !p.fromPlayer) {
        if (this.physics.overlap(p.sprite, this.player)) {
          this.hitPlayer(p.damage);
          destroy = true;
        }
      }

      if (destroy) {
        p.sprite.destroy();
        this.projectiles.splice(i, 1);
      }
    }
  }

  // --- INTERACTION SYSTEM ---
  private findNearestInteractable(): {
    x: number;
    y: number;
    label: string;
    sublabel?: string;
    execute: () => void;
  } | null {
    const maxDist = 56;
    let best: {
      dist: number;
      x: number;
      y: number;
      label: string;
      sublabel?: string;
      execute: () => void;
    } | null = null;

    const consider = (
      dist: number,
      x: number,
      y: number,
      label: string,
      sublabel: string | undefined,
      execute: () => void
    ) => {
      if (dist <= maxDist && (!best || dist < best.dist)) {
        best = { dist, x, y, label, sublabel, execute };
      }
    };

    for (const n of this.npcs) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, n.sprite.x, n.sprite.y);
      consider(d, n.sprite.x, n.sprite.y, `Nói chuyện với ${n.name}`, NPCS[n.id].title, () => {
        gameStore.openNpcDialogue(n.id);
      });
    }

    for (const c of this.chests) {
      if (c.opened) continue;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, c.sprite.x, c.sprite.y);
      consider(
        d,
        c.sprite.x,
        c.sprite.y,
        `Mở ${c.def.label}`,
        c.def.hidden ? 'Kho báu ẩn quý hiếm' : 'Nhận kho báu',
        () => {
          c.opened = true;
          c.sprite.setTexture(c.def.hidden ? 'hidden_chest_open' : 'chest_open');
          soundEngine.playChestOpen();
          gameStore.markChestOpened(c.def.id);
          if (c.def.gold > 0) gameStore.gainGold(c.def.gold);
          if (c.def.expReward && c.def.expReward > 0) {
            gameStore.gainExp(c.def.expReward);
          }
          for (const it of c.def.items) {
            gameStore.addItem(it.itemId, it.quantity);
          }
          this.spawnParticleBurst(c.sprite.x, c.sprite.y - 10, c.def.hidden ? 0x38bdf8 : 0xfacc15, 18);
        }
      );
    }

    for (const col of this.collectibles) {
      if (col.collected) continue;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, col.sprite.x, col.sprite.y);
      const itemName = ITEMS[col.def.itemId]?.name ?? 'Nguyên liệu';
      consider(d, col.sprite.x, col.sprite.y, `Thu thập ${itemName}`, 'Nhấn E để nhặt', () => {
        col.collected = true;
        col.sprite.setVisible(false);
        gameStore.markNodeCollected(col.def.id);
        gameStore.addItem(col.def.itemId, col.def.quantity);
        if (col.def.expReward && col.def.expReward > 0) {
          gameStore.gainExp(col.def.expReward);
        }
        this.spawnParticleBurst(col.sprite.x, col.sprite.y - 6, 0x34d399, 10);
      });
    }

    for (const g of this.gates) {
      if (g.unlocked) continue;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, g.sprite.x, g.sprite.y);
      const hasKey = gameStore.hasItem(g.def.requiredItemId, 1);
      consider(
        d,
        g.sprite.x,
        g.sprite.y,
        hasKey ? `Mở ${g.def.label}` : `${g.def.label} (Đang Phong Ấn)`,
        hasKey ? 'Dùng Chìa Khóa Cổ Đại' : 'Cần Chìa Khóa Cổ Đại (tại Rương Đền Rừng phía đông nam)',
        () => {
          if (!gameStore.hasItem(g.def.requiredItemId, 1)) {
            soundEngine.playUiClick();
            gameStore.pushToast('Cổng đã bị phong ấn!', 'Hãy tìm Chìa Khóa Cổ Đại tại Đền Rừng phía đông nam', 'quest');
            return;
          }
          g.unlocked = true;
          g.sprite.setVisible(false);
          if (g.sprite.body) g.sprite.body.enable = false;
          gameStore.unlockGate(g.def.id);
          soundEngine.playChestOpen();
          this.spawnShockwaveRing(g.sprite.x, g.sprite.y, 0xc084fc, 85);
          this.spawnParticleBurst(g.sprite.x, g.sprite.y, 0xc084fc, 20);
          gameStore.pushToast('Đã mở Cổng Tàn Tích Cổ Đại!', 'Tiến về phía đông để đối đầu Vệ Thần', 'epic');
        }
      );
    }

    const fx = this.layout.fountain.tx * TILE_SIZE + TILE_SIZE / 2;
    const fy = this.layout.fountain.ty * TILE_SIZE + TILE_SIZE / 2;
    const fDist = Phaser.Math.Distance.Between(this.player.x, this.player.y, fx, fy);
    consider(fDist, fx, fy, 'Uống nước Suối Linh Hồn', 'Hồi phục toàn bộ Máu & Năng lượng', () => {
      gameStore.healPlayer(9999, 9999);
      soundEngine.playLevelUp();
      this.spawnShockwaveRing(this.player.x, this.player.y - 12, 0x38bdf8, 60);
      this.spawnParticleBurst(this.player.x, this.player.y - 12, 0x38bdf8, 14);
      gameStore.pushToast('Suối Linh Hồn', 'Đã hồi phục toàn bộ Sinh lực & Năng lượng', 'uncommon');
    });

    const dsx = this.layout.dungeonShrine.tx * TILE_SIZE + TILE_SIZE / 2;
    const dsy = this.layout.dungeonShrine.ty * TILE_SIZE + TILE_SIZE / 2;
    const dsDist = Phaser.Math.Distance.Between(this.player.x, this.player.y, dsx, dsy);
    consider(dsDist, dsx, dsy, 'Chạm Tế Đàn Phục Hồi Hầm Ngục', 'Hồi phục toàn bộ Máu & Năng lượng', () => {
      gameStore.healPlayer(9999, 9999);
      soundEngine.playLevelUp();
      this.spawnShockwaveRing(this.player.x, this.player.y - 12, 0xc084fc, 68);
      this.spawnParticleBurst(this.player.x, this.player.y - 12, 0xc084fc, 16);
      gameStore.pushToast('Tế Đàn Hầm Ngục', 'Linh lực đã được khôi phục hoàn toàn', 'rare');
    });

    if (this.portalSprite) {
      const pDist = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        this.portalSprite.x,
        this.portalSprite.y
      );
      const bossDead = gameStore.getSnapshot().bossDefeated;
      consider(
        pDist,
        this.portalSprite.x,
        this.portalSprite.y,
        bossDead ? 'Bước vào Hầm Ngục Vĩnh Hằng' : 'Lối Vào Hầm Ngục (Bị Khóa)',
        bossDead ? 'Khép lại chương mở đầu Elyndra' : 'Hãy đánh bại Vệ Thần Cổ Đại trước',
        () => {
          if (!gameStore.getSnapshot().bossDefeated) {
            gameStore.pushToast('Phong ấn chưa giải!', 'Phải đánh bại Vệ Thần Cổ Đại trước', 'quest');
            return;
          }
          gameStore.setScreen('VICTORY');
        }
      );
    }

    return best;
  }

  private checkInteractables(): void {
    const target = this.findNearestInteractable();
    if (target) {
      this.interactRing.setVisible(true).setPosition(target.x, target.y);
      gameStore.setInteractPrompt({ label: target.label, sublabel: target.sublabel });
    } else {
      this.interactRing.setVisible(false);
      gameStore.setInteractPrompt(null);
    }
  }

  private performInteraction(): void {
    const target = this.findNearestInteractable();
    if (target) {
      const ang = Phaser.Math.Angle.Between(this.player.x, this.player.y, target.x, target.y);
      const dir = direction8ToCardinal(angleToDirection8(ang));
      this.animController.triggerAction(this.player, 'interact', dir, 260, true);
      target.execute();
    }
  }

  private syncMiniMap(): void {
    const entities: MiniMapEntity[] = [
      {
        id: 'player',
        x: this.player.x / WORLD_WIDTH,
        y: this.player.y / WORLD_HEIGHT,
        kind: 'player',
      },
    ];
    for (const n of this.npcs) {
      entities.push({
        id: n.id,
        x: n.sprite.x / WORLD_WIDTH,
        y: n.sprite.y / WORLD_HEIGHT,
        kind: 'npc',
      });
    }
    for (const c of this.chests) {
      if (c.opened) continue;
      entities.push({
        id: c.def.id,
        x: c.sprite.x / WORLD_WIDTH,
        y: c.sprite.y / WORLD_HEIGHT,
        kind: 'chest',
      });
    }
    for (const e of this.enemies) {
      if (e.state === 'DEAD') continue;
      entities.push({
        id: e.id,
        x: e.sprite.x / WORLD_WIDTH,
        y: e.sprite.y / WORLD_HEIGHT,
        kind: e.type === 'ancient_guardian' ? 'boss' : 'enemy',
      });
    }
    if (this.portalSprite) {
      entities.push({
        id: 'portal',
        x: this.portalSprite.x / WORLD_WIDTH,
        y: this.portalSprite.y / WORLD_HEIGHT,
        kind: 'portal',
      });
    }
    gameStore.setMiniMapEntities(entities);
  }
}
