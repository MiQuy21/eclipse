interface ItemIconProps {
  iconKey: string;
  className?: string;
}

export function ItemIcon({ iconKey, className = 'w-8 h-8' }: ItemIconProps) {
  switch (iconKey) {
    case 'sword_blue':
    case 'sword_moon':
    case 'sword_sunfire':
    case 'sword_eclipse':
    case 'sword_astral': {
      const bladeColor =
        iconKey === 'sword_astral'
          ? '#fde047'
          : iconKey === 'sword_eclipse'
          ? '#c084fc'
          : iconKey === 'sword_sunfire'
          ? '#fb923c'
          : iconKey === 'sword_moon'
          ? '#e2e8f0'
          : '#38bdf8';
      const glowColor =
        iconKey === 'sword_astral'
          ? '#38bdf8'
          : iconKey === 'sword_eclipse'
          ? '#38bdf8'
          : iconKey === 'sword_sunfire'
          ? '#f59e0b'
          : iconKey === 'sword_moon'
          ? '#7dd3fc'
          : '#0ea5e9';
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <path
            d="M25 5L14 16L16 18L27 7L25 5Z"
            fill={bladeColor}
            stroke={glowColor}
            strokeWidth="1.5"
          />
          <path d="M11 15L17 21" stroke="#eab308" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M13 19L8 24" stroke="#92400e" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="7" cy="25" r="2" fill="#eab308" />
        </svg>
      );
    }

    case 'armor_coat':
    case 'armor_ranger':
    case 'armor_knight':
    case 'armor_archmage':
    case 'armor_guardian': {
      const fillCol =
        iconKey === 'armor_guardian'
          ? '#3b0764'
          : iconKey === 'armor_archmage'
          ? '#1e1b4b'
          : iconKey === 'armor_knight'
          ? '#475569'
          : iconKey === 'armor_ranger'
          ? '#065f46'
          : '#1e3a8a';
      const trimCol =
        iconKey === 'armor_coat' ? '#94a3b8' : iconKey === 'armor_archmage' ? '#38bdf8' : '#eab308';
      const gemCol =
        iconKey === 'armor_guardian'
          ? '#c084fc'
          : iconKey === 'armor_archmage'
          ? '#7dd3fc'
          : iconKey === 'armor_ranger'
          ? '#34d399'
          : '#38bdf8';
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <path
            d="M9 7L12 5H20L23 7L26 12L23 15L21 13V26H11V13L9 15L6 12L9 7Z"
            fill={fillCol}
            stroke={trimCol}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="13" r="2.2" fill={gemCol} />
        </svg>
      );
    }

    case 'ring_sapphire':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <circle cx="16" cy="18" r="7.5" stroke="#eab308" strokeWidth="2.8" />
          <polygon points="16,6 20,10 16,14 12,10" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1" />
        </svg>
      );

    case 'amulet_blood':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <path d="M10 6L16 12L22 6" stroke="#cbd5e1" strokeWidth="1.8" />
          <polygon points="16,11 22,18 16,26 10,18" fill="#e11d48" stroke="#fda4af" strokeWidth="1.6" />
        </svg>
      );

    case 'amulet_eclipse':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <path d="M10 6L16 12L22 6" stroke="#eab308" strokeWidth="1.8" />
          <circle cx="16" cy="18" r="7" fill="#1e1b4b" stroke="#eab308" strokeWidth="2" />
          <circle cx="16" cy="18" r="4.5" fill="#020617" stroke="#c084fc" strokeWidth="1.5" />
        </svg>
      );

    case 'artifact_chronometer':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <circle cx="16" cy="17" r="9" fill="#0f172a" stroke="#eab308" strokeWidth="2" />
          <circle cx="16" cy="17" r="6" stroke="#38bdf8" strokeWidth="1.2" />
          <path d="M16 17V12M16 17L20 19" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="14" y="4" width="4" height="3" fill="#eab308" />
        </svg>
      );

    case 'artifact_crown':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <path
            d="M5 23L7 10L12 16L16 7L20 16L25 10L27 23H5Z"
            fill="#f59e0b"
            stroke="#fef08a"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="18" r="2.2" fill="#38bdf8" />
        </svg>
      );

    case 'artifact_astrolabe':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <circle cx="16" cy="16" r="10" stroke="#fbbf24" strokeWidth="2" />
          <ellipse cx="16" cy="16" rx="9" ry="4" stroke="#38bdf8" strokeWidth="1.4" />
          <circle cx="16" cy="16" r="3" fill="#fde047" />
        </svg>
      );

    case 'artifact_tablet':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <path d="M9 5H23L25 26H7L9 5Z" fill="#1e293b" stroke="#c084fc" strokeWidth="1.8" />
          <circle cx="16" cy="13" r="3.5" stroke="#eab308" strokeWidth="1.5" />
          <path d="M12 20H20" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'artifact_prism':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <polygon points="16,5 26,24 6,24" fill="#1e3a8a" stroke="#7dd3fc" strokeWidth="1.8" />
          <polygon points="16,10 21,21 11,21" fill="#38bdf8" opacity="0.65" />
        </svg>
      );

    case 'potion_hp':
    case 'potion_mp':
    case 'potion_starlight':
    case 'potion_elixir': {
      const liquid =
        iconKey === 'potion_hp'
          ? '#ef4444'
          : iconKey === 'potion_mp'
          ? '#38bdf8'
          : iconKey === 'potion_starlight'
          ? '#fde047'
          : '#a855f7';
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <rect x="13" y="5" width="6" height="4" rx="1" fill="#d97706" />
          <path
            d="M13 9H19V12L24 18C25 19.5 24 26 16 26C8 26 7 19.5 8 18L13 12V9Z"
            fill="#0f172a"
            stroke="#cbd5e1"
            strokeWidth="1.5"
          />
          <path
            d="M9.5 18.5C9.5 22.5 11.5 24.5 16 24.5C20.5 24.5 22.5 22.5 22.5 18.5H9.5Z"
            fill={liquid}
          />
        </svg>
      );
    }

    case 'mat_crystal':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <polygon points="16,4 24,14 19,27 13,27 8,14" fill="#38bdf8" stroke="#bae6fd" strokeWidth="1.4" />
          <path d="M16 4V27" stroke="#e0f2fe" strokeWidth="1.2" />
        </svg>
      );

    case 'mat_fragment':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <polygon points="8,9 21,6 25,18 15,26 7,21" fill="#334155" stroke="#c084fc" strokeWidth="1.6" />
          <path d="M13 12L19 16L14 21" stroke="#e9d5ff" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'mat_essence':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <path
            d="M16 5C16 5 24 14 24 19.5C24 23.8 20.4 27 16 27C11.6 27 8 23.8 8 19.5C8 14 16 5 16 5Z"
            fill="#10b981"
            stroke="#a7f3d0"
            strokeWidth="1.5"
          />
        </svg>
      );

    case 'mat_starherb':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <path d="M16 26V13" stroke="#34d399" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="16" cy="10" r="4" fill="#fde047" />
          <circle cx="11" cy="14" r="3" fill="#38bdf8" />
          <circle cx="21" cy="14" r="3" fill="#38bdf8" />
        </svg>
      );

    case 'mat_ore':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <polygon points="8,22 10,11 19,8 25,15 22,24 12,25" fill="#475569" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="13" y="13" width="4" height="4" fill="#fb923c" />
          <rect x="18" y="17" width="3" height="3" fill="#fdba74" />
        </svg>
      );

    case 'mat_sunstone':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <polygon points="16,4 26,14 21,26 11,26 6,14" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.5" />
          <circle cx="16" cy="16" r="3.5" fill="#fffbeb" />
        </svg>
      );

    case 'mat_void':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <circle cx="16" cy="16" r="10" fill="#3b0764" stroke="#c084fc" strokeWidth="1.8" />
          <circle cx="16" cy="16" r="4.5" fill="#f0abfc" />
        </svg>
      );

    case 'quest_key':
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <circle cx="11" cy="13" r="5" stroke="#fbbf24" strokeWidth="2.4" fill="#451a03" />
          <path d="M15 16L25 26M21 22L24 19M23 24L26 21" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={className} fill="none">
          <rect x="7" y="7" width="18" height="18" rx="4" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
        </svg>
      );
  }
}
