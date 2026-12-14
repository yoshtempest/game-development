import { type ReactNode } from "react";
import { ToastProvider } from "@/contexts/ToastContext";
import { SoundEffectsProvider } from "@/contexts/SoundEffectsContext";
import { NavbarProvider } from "@/contexts/Navbar/NavbarContext";
import { FlagProvider } from "@/contexts/FlagContext";
import { InventoryProvider } from "@/contexts/Navbar/InventoryContext";
import { QuestProvider } from "@/contexts/Navbar/QuestContext";
import { CharacterProgressProvider } from "@/contexts/Progress/CharacterProgressContext";
import { PlayTimeProvider } from "@/contexts/Navbar/PlayTimeContext";
import { EquipmentProvider } from "@/contexts/Navbar/EquipmentContext";
import { TitleProvider } from "@/contexts/Navbar/TitleContext";
import { BestiaryProvider } from "@/contexts/Navbar/BestiaryContext";
import { PetProgressProvider } from "@/contexts/Progress/PetProgressContext";
import { ProfessionProgressProvider } from "@/contexts/Progress/ProfessionProgressContext";
import { ProfessionBadgeProvider } from "@/contexts/Navbar/ProfessionBadgeContext";
import { TombstoneProvider } from "@/contexts/Item/TombstoneContext";
import { GroundItemProvider } from "@/contexts/Item/GroundItemContext";
import { PlayerProvider } from "@/contexts/PlayerContext";
import { BattleEmoteProvider } from "@/contexts/Battle/BattleEmoteContext";
import { BattleNavbarProvider } from "@/contexts/Battle/BattleNavbarContext";
import { GameControlsProvider } from "@/contexts/GameControlsContext";
import { CharacterUnlockProvider } from "@/contexts/CharacterUnlockContext";
import { TouchControlsLayoutProvider } from "@/contexts/TouchControlsLayoutContext";

export function GameProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <SoundEffectsProvider>
        <NavbarProvider>
          <FlagProvider>
            <InventoryProvider>
              <QuestProvider>
                <CharacterProgressProvider>
                  <PetProgressProvider>
                    <ProfessionProgressProvider>
                      <ProfessionBadgeProvider>
                        <TombstoneProvider>
                          <GroundItemProvider>
                            <EquipmentProvider>
                              <TitleProvider>
                                <BestiaryProvider>
                                  <PlayerProvider>
                                    <BattleEmoteProvider>
                                      <PlayTimeProvider>
                                        <BattleNavbarProvider>
                                          <GameControlsProvider>
                                            <TouchControlsLayoutProvider>
                                              <CharacterUnlockProvider>
                                                {children}
                                              </CharacterUnlockProvider>
                                            </TouchControlsLayoutProvider>
                                          </GameControlsProvider>
                                        </BattleNavbarProvider>
                                      </PlayTimeProvider>
                                    </BattleEmoteProvider>
                                  </PlayerProvider>
                                </BestiaryProvider>
                              </TitleProvider>
                            </EquipmentProvider>
                          </GroundItemProvider>
                        </TombstoneProvider>
                      </ProfessionBadgeProvider>
                    </ProfessionProgressProvider>
                  </PetProgressProvider>
                </CharacterProgressProvider>
              </QuestProvider>
            </InventoryProvider>
          </FlagProvider>
        </NavbarProvider>
      </SoundEffectsProvider>
    </ToastProvider>
  );
}
