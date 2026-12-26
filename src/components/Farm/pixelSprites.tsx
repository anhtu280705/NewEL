import React, { useEffect, useState } from 'react';
import { AnimalId, CropId, DecorId, ProduceId } from '../../types';

import cropTurnip from '../../assets/farm/crop-turnip.png';
import cropCarrot from '../../assets/farm/crop-carrot.png';
import cropStrawberry from '../../assets/farm/crop-strawberry.png';
import cropCorn from '../../assets/farm/crop-corn.png';
import cropPumpkin from '../../assets/farm/crop-pumpkin.png';
import cropStarfruit from '../../assets/farm/crop-starfruit.png';

import animalChicken from '../../assets/farm/animal-chicken.png';
import animalCow from '../../assets/farm/animal-cow.png';
import animalSheep from '../../assets/farm/animal-sheep.png';
import animalDog from '../../assets/farm/animal-dog.png';

import decorWindmill from '../../assets/farm/decor-windmill.png';
import decorScarecrow from '../../assets/farm/decor-scarecrow.png';
import decorSunflower from '../../assets/farm/decor-sunflower.png';
import decorAppleTree from '../../assets/farm/decor-apple_tree.png';
import decorGazebo from '../../assets/farm/decor-gazebo.png';
import decorLantern from '../../assets/farm/decor-lantern.png';

import charFarmerDown0 from '../../assets/farm/char-farmer-down-0.png';
import charFarmerDown1 from '../../assets/farm/char-farmer-down-1.png';
import charFarmerDown2 from '../../assets/farm/char-farmer-down-2.png';
import charFarmerUp0 from '../../assets/farm/char-farmer-up-0.png';
import charFarmerUp1 from '../../assets/farm/char-farmer-up-1.png';
import charFarmerSide1 from '../../assets/farm/char-farmer-side-1.png';
import charFarmerSide2 from '../../assets/farm/char-farmer-side-2.png';
import charFarmerAction from '../../assets/farm/char-farmer-action.png';
import npcBaker from '../../assets/farm/npc-baker.png';
import npcMerchant from '../../assets/farm/npc-merchant.png';

import itemFish from '../../assets/farm/item-fish.png';
import itemMushroom from '../../assets/farm/item-mushroom.png';
import itemBerry from '../../assets/farm/item-berry.png';

const CROP_IMAGES: Record<CropId, string> = {
  turnip: cropTurnip,
  carrot: cropCarrot,
  strawberry: cropStrawberry,
  corn: cropCorn,
  pumpkin: cropPumpkin,
  starfruit: cropStarfruit,
};

const ANIMAL_IMAGES: Record<AnimalId, string> = {
  chicken: animalChicken,
  cow: animalCow,
  sheep: animalSheep,
  dog: animalDog,
};

const DECOR_IMAGES: Partial<Record<DecorId, string>> = {
  windmill: decorWindmill,
  scarecrow: decorScarecrow,
  sunflower: decorSunflower,
  apple_tree: decorAppleTree,
  gazebo: decorGazebo,
  lantern: decorLantern,
};

const OUTLINE = '#3a2312';

/** Render a crop at growth stage 0..3 using authentic Stardew pixel art */
export const CropSprite: React.FC<{
  cropId: CropId;
  stage: number;
  className?: string;
}> = ({ cropId, stage, className = 'w-11 h-11' }) => {
  // Stage 0: freshly sown seeds tucked into tilled soil
  if (stage <= 0) {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
        <rect x="4" y="10" width="2" height="2" fill="#f2cc6e" />
        <rect x="4" y="12" width="2" height="1" fill="#4a2e19" />
        <rect x="9" y="9" width="2" height="2" fill="#e0a94d" />
        <rect x="9" y="11" width="2" height="1" fill="#4a2e19" />
        <rect x="7" y="12" width="2" height="2" fill="#f7e097" />
        <rect x="11" y="12" width="1" height="1" fill="#f2cc6e" />
      </svg>
    );
  }

  // Stage 1: tender green sprout
  if (stage === 1) {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
        <rect x="7" y="9" width="2" height="5" fill="#2d6a4f" />
        <rect x="4" y="7" width="3" height="2" fill="#40916c" />
        <rect x="4" y="6" width="3" height="1" fill="#95d5b2" />
        <rect x="9" y="7" width="3" height="2" fill="#40916c" />
        <rect x="9" y="6" width="3" height="1" fill="#95d5b2" />
        <rect x="6" y="13" width="4" height="1" fill="#1b4332" opacity="0.55" />
      </svg>
    );
  }

  // Stage 2: leafy growing plant
  if (stage === 2) {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
        <rect x="7" y="6" width="2" height="8" fill="#1b4332" />
        <rect x="3" y="8" width="4" height="3" fill="#2d6a4f" />
        <rect x="3" y="7" width="4" height="2" fill="#52b788" />
        <rect x="4" y="6" width="2" height="1" fill="#95d5b2" />
        <rect x="9" y="8" width="4" height="3" fill="#2d6a4f" />
        <rect x="9" y="7" width="4" height="2" fill="#52b788" />
        <rect x="10" y="6" width="2" height="1" fill="#95d5b2" />
        <rect x="5" y="4" width="6" height="3" fill="#40916c" />
        <rect x="6" y="3" width="4" height="2" fill="#74c69d" />
        <rect x="7" y="2" width="2" height="1" fill="#b7e4c7" />
      </svg>
    );
  }

  // Stage 3: ripe Stardew pixel crop PNG!
  return (
    <img
      src={CROP_IMAGES[cropId]}
      alt={cropId}
      draggable={false}
      className={`pixel-art object-contain drop-shadow-[0_2px_2px_rgba(0,0,0,0.45)] ${className}`}
    />
  );
};

/** Authentic Stardew pixel animals for the live pasture */
export const AnimalSprite: React.FC<{
  type: AnimalId;
  className?: string;
}> = ({ type, className = 'w-12 h-12' }) => (
  <img
    src={ANIMAL_IMAGES[type]}
    alt={type}
    draggable={false}
    className={`pixel-art object-contain drop-shadow-[0_3px_2px_rgba(0,0,0,0.38)] ${className}`}
  />
);

/** Authentic Stardew pixel decorations around the farm */
export const DecorSprite: React.FC<{
  decorId: DecorId;
  className?: string;
}> = ({ decorId, className = 'w-14 h-14' }) => {
  const png = DECOR_IMAGES[decorId];
  if (png) {
    return (
      <img
        src={png}
        alt={decorId}
        draggable={false}
        className={`pixel-art object-contain drop-shadow-[0_4px_3px_rgba(0,0,0,0.4)] ${className}`}
      />
    );
  }

  if (decorId === 'pond') {
    return (
      <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
        <rect x="3" y="8" width="18" height="11" fill="#57534e" />
        <rect x="2" y="10" width="20" height="7" fill="#78716c" />
        <rect x="4" y="9" width="16" height="9" fill="#0284c7" />
        <rect x="6" y="10" width="12" height="6" fill="#38bdf8" />
        <rect x="6" y="11" width="4" height="1" fill="#e0f2fe" />
        <rect x="13" y="13" width="3" height="1" fill="#fb923c" />
        <rect x="15" y="13" width="1" height="1" fill="#ffffff" />
        <rect x="7" y="14" width="3" height="2" fill="#22c55e" />
      </svg>
    );
  }

  // fence
  return (
    <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
      <rect x="3" y="9" width="3" height="12" fill="#5c3114" />
      <rect x="4" y="9" width="2" height="12" fill="#9a5b25" />
      <rect x="10" y="9" width="4" height="12" fill="#6b3818" />
      <rect x="11" y="9" width="2" height="12" fill="#b67332" />
      <rect x="18" y="9" width="3" height="12" fill="#5c3114" />
      <rect x="19" y="9" width="2" height="12" fill="#9a5b25" />
      <rect x="2" y="12" width="20" height="2" fill="#b67332" />
      <rect x="2" y="16" width="20" height="2" fill="#7d451a" />
      <rect x="3" y="8" width="3" height="1" fill="#e9b96e" />
      <rect x="10" y="8" width="4" height="1" fill="#e9b96e" />
      <rect x="18" y="8" width="3" height="1" fill="#e9b96e" />
    </svg>
  );
};

/** Cute pixel caterpillar pest */
export const PestSprite: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art ${className}`}>
    <rect x="1" y="6" width="10" height="4" fill={OUTLINE} />
    <rect x="2" y="6" width="3" height="3" fill="#65a30d" />
    <rect x="4" y="5" width="3" height="3" fill="#a3e635" />
    <rect x="7" y="6" width="3" height="3" fill="#ef4444" />
    <rect x="8" y="7" width="1" height="1" fill="#1e293b" />
    <rect x="9" y="4" width="1" height="2" fill="#7c2d12" />
  </svg>
);

export type NpcId = 'baker' | 'merchant';
export type FarmerDirection = 'down' | 'up' | 'left' | 'right';
export type FarmerActionKind =
  | 'plant'
  | 'water'
  | 'harvest'
  | 'forage'
  | 'dig'
  | 'pest'
  | 'fertilize'
  | 'fish'
  | 'pet'
  | 'pray'
  | 'celebrate';

export const FARMER_SPRITE_URLS: string[] = [
  charFarmerDown0,
  charFarmerDown1,
  charFarmerDown2,
  charFarmerUp0,
  charFarmerUp1,
  charFarmerSide1,
  charFarmerSide2,
  charFarmerAction,
];

const NPC_IMAGES: Record<NpcId, string> = {
  baker: npcBaker,
  merchant: npcMerchant,
};

/** 4-direction self-animated Farmer sprite with pixel tool overlays for actions */
export const FarmerSprite: React.FC<{
  className?: string;
  facing?: FarmerDirection;
  walking?: boolean;
  stepFrame?: number;
  action?: FarmerActionKind | null;
}> = ({
  className = 'w-12 h-12',
  facing = 'down',
  walking = false,
  stepFrame,
  action = null,
}) => {
  const [internalFrame, setInternalFrame] = useState(0);

  useEffect(() => {
    if (!walking || stepFrame !== undefined) {
      setInternalFrame(0);
      return;
    }
    const id = window.setInterval(() => {
      setInternalFrame((f) => (f + 1) % 4);
    }, 125);
    return () => window.clearInterval(id);
  }, [walking, stepFrame]);

  const frame = stepFrame ?? internalFrame;
  let src = charFarmerDown0;
  let mirror = false;
  let strideLift = false;

  if (
    action === 'harvest' ||
    action === 'forage' ||
    action === 'celebrate' ||
    action === 'pray'
  ) {
    src = charFarmerAction;
  } else if (action === 'fish') {
    src = charFarmerSide1;
    mirror = facing === 'left';
  } else if (walking) {
    strideLift = frame % 2 === 1;
    if (facing === 'up') {
      if (frame % 2 === 1) {
        src = charFarmerUp1;
        mirror = frame % 4 === 3;
      } else {
        src = charFarmerUp0;
      }
    } else if (facing === 'left' || facing === 'right') {
      mirror = facing === 'left';
      src = frame % 2 === 0 ? charFarmerSide1 : charFarmerSide2;
    } else {
      const cycle = [charFarmerDown1, charFarmerDown0, charFarmerDown2, charFarmerDown0];
      src = cycle[frame % 4];
    }
  } else {
    // Clean feet-together standing idle pose (never freeze mid-stride with legs wide!)
    src = facing === 'up' ? charFarmerUp0 : charFarmerDown0;
  }

  let motionCls = '';
  if (action === 'harvest' || action === 'forage' || action === 'celebrate') {
    motionCls = 'farm-action-hop';
  } else if (
    action === 'plant' ||
    action === 'water' ||
    action === 'dig' ||
    action === 'pet'
  ) {
    motionCls = 'farm-action-stoop';
  } else if (!walking && !action) {
    motionCls = 'farm-idle-breathe';
  }

  const toolSideCls = facing === 'left' ? '-left-6 scale-x-[-1]' : '-right-6';
  const imgTransform = `${mirror ? 'scaleX(-1)' : 'scaleX(1)'}${strideLift ? ' translateY(-2px)' : ''}`;

  return (
    <div className="relative inline-flex items-end justify-center">
      <div className={motionCls}>
        <img
          src={src}
          alt="Nông dân"
          draggable={false}
          style={{ transform: imgTransform }}
          className={`pixel-art object-contain drop-shadow-[0_3px_2px_rgba(0,0,0,0.45)] ${className}`}
        />
      </div>

      {/* Animated Pixel Tool Overlays */}
      {action === 'water' && (
        <div
          className={`pointer-events-none absolute bottom-1 ${toolSideCls} z-20 flex flex-col items-center`}
        >
          <svg
            viewBox="0 0 18 14"
            shapeRendering="crispEdges"
            className="w-8 h-6 pixel-art -rotate-12 drop-shadow"
          >
            <rect x="4" y="5" width="8" height="7" fill="#334155" />
            <rect x="5" y="6" width="6" height="5" fill="#94a3b8" />
            <rect x="5" y="6" width="6" height="1" fill="#e2e8f0" />
            <rect x="1" y="6" width="3" height="2" fill="#475569" />
            <rect x="1" y="8" width="3" height="3" fill="#64748b" />
            <rect x="12" y="4" width="4" height="2" fill="#64748b" />
            <rect x="15" y="3" width="2" height="4" fill="#38bdf8" />
          </svg>
          <div className="relative w-6 h-4 -mt-1 ml-3">
            <span
              className="farm-water-drop absolute w-1.5 h-1.5 rounded-full bg-[#38bdf8]"
              style={{ '--dx': '0px' } as React.CSSProperties}
            />
            <span
              className="farm-water-drop absolute w-1.5 h-1.5 rounded-full bg-[#bae6fd]"
              style={{ '--dx': '5px', animationDelay: '0.1s' } as React.CSSProperties}
            />
            <span
              className="farm-water-drop absolute w-1.5 h-1.5 rounded-full bg-[#0ea5e9]"
              style={{ '--dx': '-3px', animationDelay: '0.18s' } as React.CSSProperties}
            />
          </div>
        </div>
      )}

      {action === 'dig' && (
        <svg
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          className={`pointer-events-none absolute bottom-3 ${toolSideCls} w-8 h-8 pixel-art farm-hoe-swing z-20 drop-shadow`}
        >
          <rect x="3" y="11" width="2" height="3" fill="#5c3114" />
          <rect x="5" y="9" width="2" height="3" fill="#8b4d23" />
          <rect x="7" y="7" width="2" height="3" fill="#a86432" />
          <rect x="9" y="5" width="2" height="3" fill="#8b4d23" />
          <rect x="10" y="2" width="5" height="3" fill="#475569" />
          <rect x="11" y="3" width="4" height="3" fill="#cbd5e1" />
          <rect x="13" y="5" width="2" height="2" fill="#94a3b8" />
        </svg>
      )}

      {action === 'pest' && (
        <svg
          viewBox="0 0 18 18"
          shapeRendering="crispEdges"
          className={`pointer-events-none absolute bottom-3 ${toolSideCls} w-9 h-9 pixel-art farm-net-swipe z-20 drop-shadow`}
        >
          <rect x="2" y="12" width="2" height="4" fill="#5c3114" />
          <rect x="4" y="10" width="2" height="3" fill="#a86432" />
          <rect x="6" y="8" width="2" height="3" fill="#8b4d23" />
          <rect x="8" y="3" width="8" height="6" fill="#e2e8f0" />
          <rect x="9" y="4" width="6" height="4" fill="#dcfce7" />
          <rect x="8" y="2" width="8" height="1" fill="#16a34a" />
          <rect x="8" y="9" width="8" height="1" fill="#16a34a" />
        </svg>
      )}

      {action === 'fish' && (
        <svg
          viewBox="0 0 42 26"
          shapeRendering="crispEdges"
          className="pointer-events-none absolute bottom-1 -right-12 sm:-right-16 w-20 sm:w-24 h-12 sm:h-14 pixel-art farm-rod-cast z-20 drop-shadow"
        >
          <rect x="0" y="12" width="5" height="2" fill="#5c3114" />
          <rect x="4" y="11" width="6" height="2" fill="#8b4d23" />
          <rect x="10" y="9" width="6" height="2" fill="#a86432" />
          <rect x="16" y="7" width="6" height="2" fill="#b67332" />
          <rect x="22" y="5" width="7" height="2" fill="#d99f5e" />
          {/* Fishing line & bobber */}
          <rect x="28" y="7" width="1" height="14" fill="#f8fafc" opacity="0.9" />
          <rect x="26" y="20" width="5" height="2" fill="#ef4444" />
          <rect x="26" y="22" width="5" height="2" fill="#f8fafc" />
          <rect x="24" y="23" width="9" height="1" fill="#bae6fd" opacity="0.7" />
        </svg>
      )}

      {(action === 'plant' || action === 'fertilize') && (
        <div
          className={`pointer-events-none absolute bottom-2 ${toolSideCls} z-20 flex items-center gap-0.5 text-sm`}
        >
          <span className="animate-bounce">{action === 'plant' ? '🌱' : '✨'}</span>
        </div>
      )}
    </div>
  );
};

/** Town NPC character sprites */
export const NpcSprite: React.FC<{
  npcId: NpcId;
  className?: string;
}> = ({ npcId, className = 'w-12 h-12' }) => (
  <img
    src={NPC_IMAGES[npcId]}
    alt={npcId}
    draggable={false}
    className={`pixel-art object-contain drop-shadow-[0_3px_2px_rgba(0,0,0,0.45)] ${className}`}
  />
);

/** Icon for any ProduceId (crops + egg + milk + wool + fish + mushroom + berry) */
export const ProduceIcon: React.FC<{
  produceId: ProduceId;
  className?: string;
}> = ({ produceId, className = 'w-6 h-6' }) => {
  if (produceId === 'fish') {
    return (
      <img
        src={itemFish}
        alt="Cá vàng sông"
        draggable={false}
        className={`pixel-art object-contain drop-shadow-[0_2px_2px_rgba(0,0,0,0.4)] ${className}`}
      />
    );
  }
  if (produceId === 'mushroom') {
    return (
      <img
        src={itemMushroom}
        alt="Nấm rừng đỏ"
        draggable={false}
        className={`pixel-art object-contain drop-shadow-[0_2px_2px_rgba(0,0,0,0.4)] ${className}`}
      />
    );
  }
  if (produceId === 'berry') {
    return (
      <img
        src={itemBerry}
        alt="Quả mọng rừng"
        draggable={false}
        className={`pixel-art object-contain drop-shadow-[0_2px_2px_rgba(0,0,0,0.4)] ${className}`}
      />
    );
  }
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
        <rect x="6" y="2" width="4" height="3" fill="#dc2626" />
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
