import React, { useEffect, useState } from 'react';
import { playFarmSfx } from '../../utils/farmAudio';
import { NpcId, NpcSprite } from './pixelSprites';

export interface DialogueNpcInfo {
  id: NpcId;
  name: string;
  role: string;
}

export const FarmDialogueBox: React.FC<{
  npc: DialogueNpcInfo;
  lines: string[];
  questReady: boolean;
  cooldownSec: number;
  onAcceptQuest: () => void;
  onAskMore: () => void;
  onClose: () => void;
}> = ({ npc, lines, questReady, cooldownSec, onAcceptQuest, onAskMore, onClose }) => {
  const [lineIndex, setLineIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);

  const fullText = lines[lineIndex] ?? '';
  const isTyping = charCount < fullText.length;
  const isLastLine = lineIndex >= lines.length - 1;

  // Reset cursor when new lines arrive (e.g. clicking "Nghe mẹo tiếng Anh")
  useEffect(() => {
    setLineIndex(0);
    setCharCount(0);
  }, [lines]);

  // Play a warm NPC voice chirp at the start of each line
  useEffect(() => {
    if (!fullText) return;
    playFarmSfx(npc.id === 'baker' ? 'npc-talk-female' : 'npc-talk-male');
  }, [npc.id, lineIndex, fullText]);

  // Smooth typewriter reveal (~22ms per character)
  useEffect(() => {
    if (charCount >= fullText.length) return;
    const timer = window.setTimeout(() => {
      setCharCount((c) => Math.min(fullText.length, c + 1));
    }, 22);
    return () => window.clearTimeout(timer);
  }, [charCount, fullText.length]);

  const advanceDialogue = () => {
    if (isTyping) {
      setCharCount(fullText.length);
      return;
    }
    if (!isLastLine) {
      setLineIndex((i) => i + 1);
      setCharCount(0);
    }
  };

  // Keyboard shortcuts: Space / E finish or advance, Escape closes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        playFarmSfx('ui-click');
        onClose();
        return;
      }
      if (e.code === 'Space' || e.key.toLowerCase() === 'e') {
        e.preventDefault();
        e.stopPropagation();
        if (isTyping || !isLastLine) {
          advanceDialogue();
        }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      className="farm-dialogue-enter absolute inset-x-3 bottom-3 sm:inset-x-6 sm:bottom-4 z-[245]"
    >
      <div
        onClick={advanceDialogue}
        className="sdv-parchment rounded-xl p-3 sm:p-4 flex items-end gap-3 sm:gap-4 cursor-pointer shadow-[0_12px_32px_rgba(0,0,0,0.55)]"
      >
        {/* Framed Pixel Portrait */}
        <div className="shrink-0 flex flex-col items-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg bg-[#e7c68a] border-2 border-[#6b3818] shadow-inner flex items-center justify-center overflow-hidden">
            <div className={isTyping ? 'farm-npc-talk-hop' : 'farm-idle-breathe'}>
              <NpcSprite npcId={npc.id} className="w-14 h-14 sm:w-16 sm:h-16" />
            </div>
          </div>
          <span className="mt-1 px-2 py-0.5 rounded bg-[#47250e] text-[#fef08a] text-[10px] sm:text-xs font-bold leading-tight whitespace-nowrap">
            {npc.name}
          </span>
        </div>

        {/* Speech Body & Actions */}
        <div className="flex-1 min-w-0 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-semibold text-[#7c5c36] uppercase tracking-wide truncate">
              {npc.role}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                playFarmSfx('ui-click');
                onClose();
              }}
              className="px-2 py-0.5 rounded bg-[#d2a863] hover:bg-[#c5964f] border border-[#6b3818] text-[10px] font-bold text-[#361d0b] cursor-pointer"
            >
              Đóng (Esc)
            </button>
          </div>

          <div className="min-h-[42px] sm:min-h-[48px] text-sm sm:text-[15px] leading-snug text-[#2b1708] font-medium">
            {fullText.slice(0, charCount)}
            {isTyping && <span className="inline-block w-1.5 h-3.5 ml-0.5 bg-[#7c4d25] align-middle animate-pulse" />}
            {!isTyping && !isLastLine && (
              <span className="inline-block ml-1.5 text-xs font-bold text-[#b45309] animate-bounce">
                ▼
              </span>
            )}
          </div>

          {/* RPG Response Choices on final line */}
          {!isTyping && isLastLine && (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {questReady ? (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playFarmSfx('ui-click');
                      onAcceptQuest();
                    }}
                    className="h-8 px-3 rounded-lg border-2 border-[#14532d] bg-[#22c55e] hover:bg-[#16a34a] text-white text-xs font-bold shadow-[0_2px_0_#14532d] active:translate-y-0.5 cursor-pointer transition-all"
                  >
                    ✨ Nhận nhiệm vụ ôn 2 từ (+Vàng &amp; Hạt giống)
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playFarmSfx('ui-click');
                      onAskMore();
                    }}
                    className="h-8 px-2.5 rounded-lg border-2 border-[#8c5a2b] bg-[#fef0c7] hover:bg-[#fde68a] text-[#451a03] text-xs font-bold cursor-pointer"
                  >
                    💬 Nghe mẹo tiếng Anh
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playFarmSfx('ui-click');
                      onClose();
                    }}
                    className="h-8 px-2.5 rounded-lg border-2 border-[#a68346] bg-[#e7d5a8] hover:bg-[#dac289] text-[#4a2e19] text-xs font-semibold cursor-pointer"
                  >
                    👋 Tạm biệt
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playFarmSfx('ui-click');
                      onAskMore();
                    }}
                    className="h-8 px-3 rounded-lg border-2 border-[#8c5a2b] bg-[#fef0c7] hover:bg-[#fde68a] text-[#451a03] text-xs font-bold cursor-pointer"
                  >
                    💬 Nghe thêm mẹo tiếng Anh
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playFarmSfx('ui-click');
                      onClose();
                    }}
                    className="h-8 px-2.5 rounded-lg border-2 border-[#a68346] bg-[#e7d5a8] hover:bg-[#dac289] text-[#4a2e19] text-xs font-semibold cursor-pointer"
                  >
                    👋 Hẹn gặp lại ({cooldownSec}s)
                  </button>
                </>
              )}
            </div>
          )}

          {isTyping && (
            <div className="text-[10px] font-mono text-[#7c5c36]">
              Bấm hoặc nhấn Space/E để hiện nhanh...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
