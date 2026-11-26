import { QuestDefinition } from '../types/game';

export const QUESTS: Record<string, QuestDefinition> = {
  // --- MAIN STORY QUESTS ---
  q1_awakening: {
    id: 'q1_awakening',
    title: 'Thức Tỉnh Trong Khu Rừng',
    description:
      'Bạn thức tỉnh giữa Khu Rừng Cổ Đại với thanh kiếm lam năng lượng trên tay. Hãy khám phá khu rừng và tìm đường vượt cầu sang Ngôi Làng Bị Bỏ Hoang ở phía bắc.',
    objectives: [
      {
        id: 'reach_village',
        description: 'Tiến vào Ngôi Làng Bị Bỏ Hoang',
        type: 'reach_region',
        targetId: 'village',
        current: 0,
        required: 1,
      },
    ],
    rewards: {
      exp: 80,
      gold: 50,
      items: [{ itemId: 'small_health_potion', quantity: 2 }],
    },
    nextQuestId: 'q2_village',
  },

  q2_village: {
    id: 'q2_village',
    title: 'Ngôi Làng Lãng Quên',
    giverNpcId: 'elder_eldrin',
    description:
      'Ánh đèn lồng vẫn le lói tại ngôi làng cổ. Hãy tìm gặp Trưởng Lão Eldrin ở quảng trường trung tâm để hiểu rõ sự thật về Nhật Thực Vĩnh Hằng.',
    objectives: [
      {
        id: 'talk_elder',
        description: 'Trò chuyện với Trưởng Lão Eldrin',
        type: 'talk_npc',
        targetId: 'elder_eldrin',
        current: 0,
        required: 1,
      },
    ],
    rewards: {
      exp: 90,
      gold: 70,
      items: [{ itemId: 'mana_potion', quantity: 2 }],
    },
    nextQuestId: 'q3_corrupted',
  },

  q3_corrupted: {
    id: 'q3_corrupted',
    title: 'Sinh Vật Tha Hóa',
    giverNpcId: 'elder_eldrin',
    description:
      'Bóng tối Nhật Thực đang khiến dã thú và yêu tinh trong rừng hóa điên. Hãy thanh tẩy 5 sinh vật tha hóa xung quanh khu rừng hoặc rìa tàn tích để bảo vệ ngôi làng.',
    objectives: [
      {
        id: 'kill_5_enemies',
        description: 'Tiêu diệt sinh vật tha hóa',
        type: 'kill_enemies',
        targetId: 'any_corrupted',
        current: 0,
        required: 5,
      },
    ],
    rewards: {
      exp: 180,
      gold: 120,
      items: [
        { itemId: 'moonsteel_blade', quantity: 1 },
        { itemId: 'healing_elixir', quantity: 1 },
      ],
    },
    nextQuestId: 'q4_ruins_key',
  },

  q4_ruins_key: {
    id: 'q4_ruins_key',
    title: 'Tàn Tích Cổ Đại',
    giverNpcId: 'elder_eldrin',
    description:
      'Cổng dẫn vào Tàn Tích Cổ Đại ở phía đông đã bị phong ấn. Hãy tìm Chìa Khóa Cổ Đại được cất giữ tại Rương Đền Rừng phía đông nam, sau đó tiến vào Tàn Tích.',
    objectives: [
      {
        id: 'find_ancient_key',
        description: 'Tìm Chìa Khóa Cổ Đại',
        type: 'collect_item',
        targetId: 'ancient_key',
        current: 0,
        required: 1,
      },
      {
        id: 'enter_ruins',
        description: 'Mở cổng và tiến vào Tàn Tích Cổ Đại',
        type: 'reach_region',
        targetId: 'ruins',
        current: 0,
        required: 1,
      },
    ],
    rewards: {
      exp: 220,
      gold: 160,
      items: [{ itemId: 'knight_armor', quantity: 1 }],
    },
    nextQuestId: 'q5_guardian',
  },

  q5_guardian: {
    id: 'q5_guardian',
    title: 'Vệ Thần Nhật Thực',
    giverNpcId: 'elder_eldrin',
    description:
      'Sâu trong Tàn Tích Cổ Đại là Hầm Ngục Nhật Thực, nơi Vệ Thần Cổ Đại đang bị tha hóa canh giữ lối vào. Hãy đánh bại hắn để giải phóng ánh sáng cho Elyndra.',
    objectives: [
      {
        id: 'defeat_ancient_guardian',
        description: 'Đánh bại Vệ Thần Cổ Đại',
        type: 'defeat_boss',
        targetId: 'ancient_guardian',
        current: 0,
        required: 1,
      },
    ],
    rewards: {
      exp: 500,
      gold: 400,
      items: [
        { itemId: 'eclipse_edge', quantity: 1 },
        { itemId: 'guardian_armor', quantity: 1 },
      ],
    },
  },

  // --- SIDE QUESTS ---
  sq_lyra_herbs: {
    id: 'sq_lyra_herbs',
    title: 'Thảo Dược Rừng Sâu',
    isSideQuest: true,
    giverNpcId: 'merchant_lyra',
    description:
      'Thương Nhân Lyra cần Tinh Hoa Rừng Xanh và Thảo Mộc Ánh Sao để điều chế thần dược cho lữ khách. Hãy thu thập từ khu rừng hoặc hạ gục Sói Huyết Ám rồi quay lại gặp Lyra.',
    objectives: [
      {
        id: 'sq_collect_essence',
        description: 'Thu thập Tinh Hoa Rừng Xanh',
        type: 'collect_item',
        targetId: 'forest_essence',
        current: 0,
        required: 3,
      },
      {
        id: 'sq_collect_starherb',
        description: 'Thu thập Thảo Mộc Ánh Sao',
        type: 'collect_item',
        targetId: 'starlight_herb',
        current: 0,
        required: 2,
      },
    ],
    rewards: {
      exp: 140,
      gold: 110,
      items: [
        { itemId: 'bloodstone_pendant', quantity: 1 },
        { itemId: 'healing_elixir', quantity: 2 },
      ],
    },
  },

  sq_blacksmith_materials: {
    id: 'sq_blacksmith_materials',
    title: 'Khoáng Thạch Lò Rèn',
    isSideQuest: true,
    giverNpcId: 'blacksmith_kael',
    description:
      'Thợ Rèn Kael muốn khôi phục kỹ nghệ rèn cổ xưa bằng Quặng Sắt và Mảnh Đá Mặt Trời hiếm có. Hãy thu thập đủ nguyên liệu từ các mỏ quặng hoặc Hiệp Sĩ Bóng Đêm rồi giao cho Kael.',
    objectives: [
      {
        id: 'sq_collect_ore',
        description: 'Thu thập Quặng Sắt',
        type: 'collect_item',
        targetId: 'iron_ore',
        current: 0,
        required: 4,
      },
      {
        id: 'sq_collect_sunstone',
        description: 'Thu thập Mảnh Đá Mặt Trời',
        type: 'collect_item',
        targetId: 'sunstone_shard',
        current: 0,
        required: 2,
      },
    ],
    rewards: {
      exp: 185,
      gold: 145,
      items: [
        { itemId: 'forest_ranger_cloak', quantity: 1 },
        { itemId: 'magic_crystal', quantity: 2 },
      ],
    },
  },

  sq_ancient_artifacts: {
    id: 'sq_ancient_artifacts',
    title: 'Cổ Vật Bảy Vương Quốc',
    isSideQuest: true,
    giverNpcId: 'elder_eldrin',
    description:
      'Ba cổ vật thất lạc của Elyndra đang ẩn giấu trong các rương kho báu ở Tàn Tích Cổ Đại và Mật Thất Hầm Ngục. Hãy tìm đủ Thiên Văn Bàn Mặt Trời, Phiến Đá Nhật Thực và Lăng Kính Nguyệt Quang mang về cho Trưởng Lão Eldrin.',
    objectives: [
      {
        id: 'sq_art_astrolabe',
        description: 'Tìm Thiên Văn Bàn Mặt Trời',
        type: 'collect_item',
        targetId: 'solar_astrolabe',
        current: 0,
        required: 1,
      },
      {
        id: 'sq_art_tablet',
        description: 'Tìm Phiến Đá Nhật Thực',
        type: 'collect_item',
        targetId: 'eclipse_tablet',
        current: 0,
        required: 1,
      },
      {
        id: 'sq_art_prism',
        description: 'Tìm Lăng Kính Nguyệt Quang',
        type: 'collect_item',
        targetId: 'lunar_prism',
        current: 0,
        required: 1,
      },
    ],
    rewards: {
      exp: 280,
      gold: 220,
      items: [{ itemId: 'astral_chronometer', quantity: 1 }],
    },
  },

  sq_dungeon_sanctum: {
    id: 'sq_dungeon_sanctum',
    title: 'Bí Ẩn Hầm Ngục Nhật Thực',
    isSideQuest: true,
    giverNpcId: 'elder_eldrin',
    description:
      'Bên trong Hầm Ngục Nhật Thực có Bắc Mật Thất và Nam Tế Đàn Hư Không do các tinh anh hắc ám canh giữ. Hãy tiến vào Hầm Ngục, khám phá và thanh tẩy 3 quái vật tinh anh tại đây rồi báo cáo với Eldrin.',
    objectives: [
      {
        id: 'sq_reach_dungeon',
        description: 'Khám phá Hầm Ngục Nhật Thực',
        type: 'reach_region',
        targetId: 'dungeon',
        current: 0,
        required: 1,
      },
      {
        id: 'sq_kill_dungeon_foes',
        description: 'Hạ gục quái tinh anh trong Tàn Tích/Hầm Ngục',
        type: 'kill_enemies',
        targetId: 'dungeon_enemies',
        current: 0,
        required: 3,
      },
    ],
    rewards: {
      exp: 340,
      gold: 260,
      items: [{ itemId: 'crown_of_solaris', quantity: 1 }],
    },
  },
};

export const QUEST_ORDER = [
  'q1_awakening',
  'q2_village',
  'q3_corrupted',
  'q4_ruins_key',
  'q5_guardian',
  'sq_lyra_herbs',
  'sq_blacksmith_materials',
  'sq_ancient_artifacts',
  'sq_dungeon_sanctum',
];
