import React from 'react';
import { AnimalId, CropId, DecorId, ProduceId } from '../../types';

const OUTLINE = '#2b1d14';

/** Render a 16-bit style SVG sprite of a crop at growth stage 0..3 */
export const CropSprite: React.FC<{
  cropId: CropId;
  stage: number;
  className?: string;
}> = ({ cropId, stage, className = 'w-11 h-11' }) => {
  // Stage 0: freshly planted seeds in soil
  if (stage <= 0) {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
        <rect x="4" y="10" width="2" height="2" fill="#e9c46a" />
        <rect x="9" y="11" width="2" height="2" fill="#d4a373" />
        <rect x="7" y="8" width="2" height="2" fill="#f4d35e" />
        <rect x="5" y="12" width="1" height="1" fill="#3a2618" />
        <rect x="11" y="9" width="1" height="1" fill="#3a2618" />
      </svg>
    );
  }

  // Stage 1: tiny cute sprout
  if (stage === 1) {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
        <rect x="7" y="9" width="2" height="5" fill="#2d6a4f" />
        <rect x="4" y="7" width="3" height="2" fill="#52b788" />
        <rect x="5" y="6" width="2" height="1" fill="#74c69d" />
        <rect x="9" y="7" width="3" height="2" fill="#52b788" />
        <rect x="9" y="6" width="2" height="1" fill="#74c69d" />
      </svg>
    );
  }

  // Stage 2: leafy growing plant
  if (stage === 2) {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
        <rect x="7" y="7" width="2" height="7" fill="#1b4332" />
        <rect x="3" y="8" width="4" height="3" fill="#40916c" />
        <rect x="4" y="7" width="3" height="1" fill="#74c69d" />
        <rect x="9" y="8" width="4" height="3" fill="#40916c" />
        <rect x="9" y="7" width="3" height="1" fill="#74c69d" />
        <rect x="5" y="4" width="6" height="3" fill="#52b788" />
        <rect x="6" y="3" width="4" height="1" fill="#95d5b2" />
      </svg>
    );
  }

  // Stage 3: ripe harvestable crop!
  switch (cropId) {
    case 'turnip':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
          {/* leaves */}
          <rect x="4" y="2" width="3" height="4" fill="#40916c" />
          <rect x="7" y="1" width="2" height="5" fill="#74c69d" />
          <rect x="9" y="2" width="3" height="4" fill="#40916c" />
          {/* bulb */}
          <rect x="4" y="7" width="8" height="6" fill={OUTLINE} />
          <rect x="5" y="6" width="6" height="8" fill={OUTLINE} />
          <rect x="5" y="7" width="6" height="5" fill="#e9d8fd" />
          <rect x="5" y="7" width="6" height="2" fill="#a855f7" />
          <rect x="6" y="9" width="2" height="2" fill="#ffffff" />
          <rect x="6" y="12" width="4" height="1" fill="#f3e8ff" />
          <rect x="7" y="13" width="2" height="1" fill="#d8b4fe" />
        </svg>
      );
    case 'carrot':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
          <rect x="5" y="1" width="2" height="4" fill="#40916c" />
          <rect x="7" y="2" width="2" height="4" fill="#74c69d" />
          <rect x="9" y="1" width="2" height="4" fill="#40916c" />
          <rect x="5" y="5" width="6" height="5" fill={OUTLINE} />
          <rect x="6" y="10" width="4" height="3" fill={OUTLINE} />
          <rect x="7" y="13" width="2" height="1" fill={OUTLINE} />
          <rect x="6" y="6" width="4" height="4" fill="#f97316" />
          <rect x="6" y="6" width="2" height="3" fill="#fdba74" />
          <rect x="7" y="10" width="2" height="3" fill="#ea580c" />
          <rect x="8" y="8" width="1" height="1" fill="#c2410c" />
        </svg>
      );
    case 'strawberry':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
          <rect x="3" y="4" width="10" height="8" fill="#2d6a4f" />
          <rect x="4" y="3" width="8" height="2" fill="#52b788" />
          <rect x="4" y="6" width="4" height="5" fill="#e11d48" />
          <rect x="5" y="7" width="1" height="1" fill="#fef08a" />
          <rect x="6" y="9" width="1" height="1" fill="#fef08a" />
          <rect x="9" y="7" width="4" height="5" fill="#f43f5e" />
          <rect x="10" y="8" width="1" height="1" fill="#fef08a" />
          <rect x="11" y="10" width="1" height="1" fill="#fef08a" />
          <rect x="6" y="11" width="4" height="4" fill="#e11d48" />
          <rect x="7" y="12" width="1" height="1" fill="#fda4af" />
          <rect x="5" y="5" width="2" height="1" fill="#74c69d" />
          <rect x="9" y="5" width="2" height="1" fill="#74c69d" />
        </svg>
      );
    case 'corn':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
          <rect x="7" y="1" width="2" height="13" fill="#2d6a4f" />
          <rect x="3" y="6" width="4" height="3" fill="#52b788" />
          <rect x="9" y="7" width="4" height="3" fill="#52b788" />
          <rect x="4" y="9" width="3" height="4" fill="#40916c" />
          <rect x="9" y="10" width="3" height="3" fill="#40916c" />
          {/* golden cob */}
          <rect x="6" y="3" width="4" height="7" fill={OUTLINE} />
          <rect x="7" y="4" width="2" height="5" fill="#facc15" />
          <rect x="7" y="4" width="1" height="2" fill="#fef08a" />
          <rect x="8" y="6" width="1" height="2" fill="#eab308" />
        </svg>
      );
    case 'pumpkin':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
          <rect x="7" y="3" width="2" height="3" fill="#4d7c0f" />
          <rect x="9" y="4" width="2" height="1" fill="#65a30d" />
          <rect x="2" y="6" width="12" height="7" fill={OUTLINE} />
          <rect x="3" y="5" width="10" height="9" fill={OUTLINE} />
          <rect x="3" y="6" width="3" height="7" fill="#ea580c" />
          <rect x="6" y="6" width="4" height="7" fill="#f97316" />
          <rect x="10" y="6" width="3" height="7" fill="#ea580c" />
          <rect x="7" y="7" width="2" height="3" fill="#fdba74" />
          <rect x="4" y="7" width="1" height="2" fill="#fb923c" />
        </svg>
      );
    case 'starfruit':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
          <rect x="7" y="1" width="2" height="3" fill={OUTLINE} />
          <rect x="5" y="4" width="6" height="2" fill={OUTLINE} />
          <rect x="2" y="6" width="12" height="3" fill={OUTLINE} />
          <rect x="4" y="9" width="8" height="3" fill={OUTLINE} />
          <rect x="3" y="12" width="3" height="2" fill={OUTLINE} />
          <rect x="10" y="12" width="3" height="2" fill={OUTLINE} />
          {/* golden star body */}
          <rect x="7" y="2" width="2" height="10" fill="#facc15" />
          <rect x="5" y="5" width="6" height="6" fill="#fde047" />
          <rect x="3" y="7" width="10" height="2" fill="#facc15" />
          <rect x="4" y="11" width="2" height="2" fill="#eab308" />
          <rect x="10" y="11" width="2" height="2" fill="#eab308" />
          <rect x="6" y="6" width="2" height="2" fill="#fefce8" />
          <rect x="8" y="8" width="1" height="1" fill="#ca8a04" />
        </svg>
      );
  }
};

/** 16-bit pixel animals for the live pasture */
export const AnimalSprite: React.FC<{
  type: AnimalId;
  className?: string;
}> = ({ type, className = 'w-10 h-10' }) => {
  switch (type) {
    case 'chicken':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
          {/* comb */}
          <rect x="6" y="2" width="3" height="2" fill="#ef4444" />
          {/* body */}
          <rect x="4" y="4" width="8" height="8" fill={OUTLINE} />
          <rect x="3" y="6" width="10" height="5" fill={OUTLINE} />
          <rect x="5" y="5" width="6" height="6" fill="#fffbeb" />
          <rect x="4" y="7" width="8" height="3" fill="#fef3c7" />
          {/* eye & beak */}
          <rect x="9" y="6" width="1" height="1" fill="#1e293b" />
          <rect x="12" y="7" width="2" height="2" fill="#f59e0b" />
          {/* wing */}
          <rect x="5" y="8" width="4" height="2" fill="#fde68a" />
          {/* legs */}
          <rect x="6" y="12" width="1" height="2" fill="#d97706" />
          <rect x="9" y="12" width="1" height="2" fill="#d97706" />
        </svg>
      );
    case 'cow':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
          <rect x="2" y="4" width="12" height="8" fill={OUTLINE} />
          <rect x="3" y="5" width="10" height="6" fill="#f8fafc" />
          {/* spots */}
          <rect x="4" y="5" width="3" height="3" fill="#334155" />
          <rect x="8" y="8" width="3" height="2" fill="#334155" />
          {/* snout */}
          <rect x="11" y="7" width="3" height="3" fill="#fda4af" />
          <rect x="12" y="6" width="1" height="1" fill="#0f172a" />
          {/* horns */}
          <rect x="10" y="2" width="1" height="2" fill="#fde68a" />
          <rect x="13" y="2" width="1" height="2" fill="#fde68a" />
          {/* tail */}
          <rect x="1" y="6" width="1" height="4" fill="#334155" />
          {/* legs */}
          <rect x="4" y="12" width="2" height="3" fill="#1e293b" />
          <rect x="10" y="12" width="2" height="3" fill="#1e293b" />
        </svg>
      );
    case 'sheep':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
          <rect x="3" y="4" width="9" height="8" fill={OUTLINE} />
          <rect x="2" y="5" width="11" height="6" fill={OUTLINE} />
          <rect x="4" y="5" width="7" height="6" fill="#f1f5f9" />
          <rect x="3" y="6" width="9" height="4" fill="#ffffff" />
          <rect x="5" y="6" width="2" height="1" fill="#cbd5e1" />
          <rect x="8" y="8" width="2" height="1" fill="#cbd5e1" />
          {/* face */}
          <rect x="11" y="6" width="3" height="4" fill="#334155" />
          <rect x="12" y="7" width="1" height="1" fill="#ffffff" />
          {/* legs */}
          <rect x="4" y="12" width="2" height="3" fill="#1e293b" />
          <rect x="9" y="12" width="2" height="3" fill="#1e293b" />
        </svg>
      );
    case 'dog':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
          {/* tail */}
          <rect x="2" y="6" width="2" height="2" fill="#d97706" />
          <rect x="1" y="5" width="1" height="2" fill="#f59e0b" />
          {/* body */}
          <rect x="3" y="6" width="10" height="6" fill={OUTLINE} />
          <rect x="4" y="7" width="8" height="4" fill="#f59e0b" />
          {/* head & ear */}
          <rect x="9" y="3" width="5" height="6" fill={OUTLINE} />
          <rect x="10" y="4" width="3" height="4" fill="#fbbf24" />
          <rect x="9" y="3" width="2" height="2" fill="#b45309" />
          <rect x="12" y="5" width="1" height="1" fill="#1e293b" />
          <rect x="14" y="6" width="1" height="1" fill="#1e293b" />
          {/* red collar */}
          <rect x="9" y="8" width="3" height="1" fill="#ef4444" />
          {/* legs */}
          <rect x="4" y="12" width="2" height="3" fill="#b45309" />
          <rect x="10" y="12" width="2" height="3" fill="#b45309" />
        </svg>
      );
  }
};

/** 16-bit pixel decorations around the farm */
export const DecorSprite: React.FC<{
  decorId: DecorId;
  className?: string;
}> = ({ decorId, className = 'w-12 h-12' }) => {
  switch (decorId) {
    case 'windmill':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
          <rect x="9" y="10" width="6" height="13" fill="#b45309" />
          <rect x="8" y="14" width="8" height="9" fill="#92400e" />
          <rect x="10" y="17" width="4" height="6" fill="#451a03" />
          <rect x="10" y="7" width="4" height="4" fill="#dc2626" />
          <rect x="11" y="6" width="2" height="1" fill="#991b1b" />
          {/* rotating pixel sails */}
          <g className="farm-spin" style={{ transformOrigin: '12px 9px' }}>
            <rect x="11" y="1" width="2" height="16" fill="#fef3c7" />
            <rect x="4" y="8" width="16" height="2" fill="#fef3c7" />
            <rect x="11" y="2" width="1" height="5" fill="#d97706" />
            <rect x="12" y="11" width="1" height="5" fill="#d97706" />
            <rect x="5" y="8" width="5" height="1" fill="#d97706" />
            <rect x="14" y="9" width="5" height="1" fill="#d97706" />
            <rect x="11" y="8" width="2" height="2" fill="#451a03" />
          </g>
        </svg>
      );
    case 'pond':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
          <rect x="3" y="8" width="18" height="11" fill="#78716c" />
          <rect x="2" y="10" width="20" height="7" fill="#a8a29e" />
          <rect x="4" y="9" width="16" height="9" fill="#0ea5e9" />
          <rect x="6" y="11" width="12" height="5" fill="#38bdf8" />
          {/* shimmer + koi */}
          <rect x="6" y="10" width="4" height="1" fill="#e0f2fe" />
          <rect x="13" y="13" width="3" height="1" fill="#f97316" />
          <rect x="15" y="13" width="1" height="1" fill="#ffffff" />
          <rect x="7" y="15" width="3" height="2" fill="#22c55e" />
        </svg>
      );
    case 'fence':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
          <rect x="3" y="9" width="3" height="12" fill="#92400e" />
          <rect x="10" y="9" width="4" height="12" fill="#b45309" />
          <rect x="18" y="9" width="3" height="12" fill="#92400e" />
          <rect x="2" y="12" width="20" height="2" fill="#d97706" />
          <rect x="2" y="16" width="20" height="2" fill="#b45309" />
          <rect x="3" y="8" width="3" height="1" fill="#f59e0b" />
          <rect x="10" y="8" width="4" height="1" fill="#f59e0b" />
          <rect x="18" y="8" width="3" height="1" fill="#f59e0b" />
        </svg>
      );
    case 'sunflower':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
          <rect x="11" y="11" width="2" height="11" fill="#15803d" />
          <rect x="7" y="15" width="4" height="2" fill="#22c55e" />
          <rect x="13" y="14" width="4" height="2" fill="#22c55e" />
          <rect x="7" y="4" width="10" height="10" fill="#facc15" />
          <rect x="6" y="6" width="12" height="6" fill="#eab308" />
          <rect x="9" y="6" width="6" height="6" fill="#713f12" />
          <rect x="10" y="7" width="2" height="2" fill="#a16207" />
        </svg>
      );
    case 'scarecrow':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
          <rect x="11" y="8" width="2" height="15" fill="#78350f" />
          <rect x="4" y="11" width="16" height="2" fill="#78350f" />
          <rect x="8" y="10" width="8" height="7" fill="#3b82f6" />
          <rect x="9" y="11" width="6" height="5" fill="#60a5fa" />
          <rect x="9" y="5" width="6" height="5" fill="#fde68a" />
          <rect x="10" y="7" width="1" height="1" fill="#1e293b" />
          <rect x="13" y="7" width="1" height="1" fill="#1e293b" />
          <rect x="6" y="4" width="12" height="2" fill="#a16207" />
          <rect x="9" y="2" width="6" height="2" fill="#ca8a04" />
        </svg>
      );
    case 'gazebo':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
          <rect x="3" y="8" width="18" height="3" fill="#dc2626" />
          <rect x="5" y="5" width="14" height="3" fill="#ef4444" />
          <rect x="9" y="3" width="6" height="2" fill="#b91c1c" />
          <rect x="5" y="11" width="2" height="10" fill="#92400e" />
          <rect x="17" y="11" width="2" height="10" fill="#92400e" />
          <rect x="3" y="19" width="18" height="3" fill="#b45309" />
          <rect x="7" y="16" width="10" height="2" fill="#fde68a" />
        </svg>
      );
    case 'lantern':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
          <rect x="11" y="13" width="2" height="10" fill="#57534e" />
          <rect x="8" y="21" width="8" height="2" fill="#44403c" />
          <rect x="8" y="7" width="8" height="6" fill="#78350f" />
          <rect x="9" y="8" width="6" height="4" fill="#fef08a" />
          <rect x="10" y="9" width="4" height="2" fill="#ffffff" />
          <rect x="7" y="6" width="10" height="1" fill="#44403c" />
        </svg>
      );
    case 'apple_tree':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
          <rect x="10" y="14" width="4" height="8" fill="#78350f" />
          <rect x="5" y="5" width="14" height="10" fill="#15803d" />
          <rect x="7" y="3" width="10" height="4" fill="#16a34a" />
          <rect x="6" y="7" width="12" height="6" fill="#22c55e" />
          {/* apples */}
          <rect x="8" y="7" width="2" height="2" fill="#ef4444" />
          <rect x="14" y="9" width="2" height="2" fill="#ef4444" />
          <rect x="11" y="11" width="2" height="2" fill="#dc2626" />
          <rect x="13" y="5" width="2" height="2" fill="#ef4444" />
        </svg>
      );
  }
};

/** Cozy pixel farmhouse with chimney smoke */
export const FarmhouseSprite: React.FC<{ className?: string }> = ({ className = 'w-28 h-24' }) => (
  <svg viewBox="0 0 40 32" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
    {/* chimney */}
    <rect x="28" y="3" width="5" height="9" fill="#9a3412" />
    <rect x="27" y="2" width="7" height="2" fill="#7c2d12" />
    {/* roof */}
    <rect x="2" y="12" width="36" height="4" fill="#dc2626" />
    <rect x="5" y="9" width="30" height="3" fill="#ef4444" />
    <rect x="9" y="6" width="22" height="3" fill="#b91c1c" />
    <rect x="14" y="4" width="12" height="2" fill="#991b1b" />
    {/* walls */}
    <rect x="5" y="16" width="30" height="14" fill="#fef3c7" />
    <rect x="5" y="16" width="30" height="2" fill="#d97706" />
    {/* door */}
    <rect x="16" y="21" width="8" height="9" fill="#78350f" />
    <rect x="17" y="22" width="6" height="8" fill="#92400e" />
    <rect x="21" y="26" width="1" height="1" fill="#facc15" />
    {/* windows */}
    <rect x="8" y="20" width="5" height="5" fill="#78350f" />
    <rect x="9" y="21" width="3" height="3" fill="#fde047" />
    <rect x="27" y="20" width="5" height="5" fill="#78350f" />
    <rect x="28" y="21" width="3" height="3" fill="#fde047" />
    {/* foundation */}
    <rect x="4" y="29" width="32" height="3" fill="#78716c" />
  </svg>
);

/** Cute pixel delivery truck for Daily Orders */
export const TruckSprite: React.FC<{ className?: string }> = ({ className = 'w-20 h-14' }) => (
  <svg viewBox="0 0 28 18" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
    {/* cargo box */}
    <rect x="2" y="3" width="16" height="10" fill="#fef3c7" />
    <rect x="2" y="3" width="16" height="2" fill="#d97706" />
    <rect x="5" y="7" width="10" height="3" fill="#22c55e" />
    {/* cab */}
    <rect x="18" y="6" width="7" height="7" fill="#ef4444" />
    <rect x="20" y="7" width="4" height="3" fill="#bae6fd" />
    {/* wheels */}
    <rect x="5" y="12" width="5" height="5" fill="#1e293b" />
    <rect x="7" y="14" width="1" height="1" fill="#cbd5e1" />
    <rect x="19" y="12" width="5" height="5" fill="#1e293b" />
    <rect x="21" y="14" width="1" height="1" fill="#cbd5e1" />
  </svg>
);

/** Animated pixel caterpillar pest */
export const PestSprite: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
    <rect x="2" y="6" width="3" height="3" fill="#84cc16" />
    <rect x="4" y="5" width="3" height="3" fill="#a3e635" />
    <rect x="7" y="6" width="3" height="3" fill="#ef4444" />
    <rect x="8" y="7" width="1" height="1" fill="#1e293b" />
    <rect x="9" y="4" width="1" height="2" fill="#7c2d12" />
  </svg>
);

/** Pixel icon for any ProduceId (crops + egg + milk + wool) */
export const ProduceIcon: React.FC<{
  produceId: ProduceId;
  className?: string;
}> = ({ produceId, className = 'w-6 h-6' }) => {
  if (produceId === 'egg') {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
        <rect x="5" y="3" width="6" height="10" fill={OUTLINE} />
        <rect x="4" y="6" width="8" height="5" fill={OUTLINE} />
        <rect x="6" y="4" width="4" height="8" fill="#fef3c7" />
        <rect x="5" y="6" width="6" height="5" fill="#fffbeb" />
        <rect x="6" y="6" width="2" height="2" fill="#ffffff" />
      </svg>
    );
  }
  if (produceId === 'milk') {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
        <rect x="6" y="2" width="4" height="3" fill="#ef4444" />
        <rect x="4" y="5" width="8" height="9" fill={OUTLINE} />
        <rect x="5" y="6" width="6" height="7" fill="#ffffff" />
        <rect x="5" y="8" width="6" height="3" fill="#38bdf8" />
        <rect x="6" y="9" width="2" height="1" fill="#e0f2fe" />
      </svg>
    );
  }
  if (produceId === 'wool') {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
        <rect x="4" y="4" width="8" height="8" fill={OUTLINE} />
        <rect x="3" y="6" width="10" height="4" fill={OUTLINE} />
        <rect x="5" y="5" width="6" height="6" fill="#f1f5f9" />
        <rect x="4" y="6" width="8" height="4" fill="#ffffff" />
        <rect x="6" y="7" width="3" height="1" fill="#cbd5e1" />
        <rect x="5" y="9" width="4" height="1" fill="#cbd5e1" />
      </svg>
    );
  }
  return <CropSprite cropId={produceId} stage={3} className={className} />;
};
