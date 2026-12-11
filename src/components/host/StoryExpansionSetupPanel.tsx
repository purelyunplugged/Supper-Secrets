import React from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  KeyRound,
  Lock,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useArchive } from '../../context/ArchiveContext';
import {
  CLASSIC_PRESET_STORY_IDS,
  createClassicPresetSetupState,
  getStoryCatalogEntry,
  STORY_EXPANSION_CATALOG,
} from '../../data/storyExpansionCatalog';
import { HostStorySetupState, LiteraryStoryId } from '../../types/archive';
import { createDefaultSherlockContent } from '../../data/sherlockExpansionData';
import { createDefaultPrideContent } from '../../data/prideExpansionData';
import { createDefaultMusketeersContent } from '../../data/musketeersExpansionData';
import { createDefaultPeterPanContent } from '../../data/peterPanExpansionData';
import {
  buildDefaultProposedMystery,
  getAllAvailableThemesForStories,
  getAllAvailableWitnessesForStories,
  resolveActiveMystery,
} from '../../data/customMysteryResolver';
import { buildAnalogueSetupGuideHtml, triggerDownloadHtml } from '../../utils/archivistPrintKit';
import { buildAnalogueGuideDataFromResolved } from '../../utils/analogueGuideBuilder';
import { archiveAudio } from '../../utils/sound';

interface PoolWitnessOption {
  id: string;
  name: string;
  storyId: LiteraryStoryId;
  storyTitle: string;
  perspective: string;
}

export function StoryExpansionSetupPanel({
  onOpenAnalogueGuide,
}: {
  onOpenAnalogueGuide?: () => void;
}) {
  const {
    state,
    navigateTo,
    updateStoryExpansionSetup,
    activateCustomMysterySetup,
    restoreClassicStoryPreset,
  } = useArchive();

  const setup: HostStorySetupState =
    state.storyExpansionSetup || createClassicPresetSetupState();

  const selectedIds = setup.selectedStoryIds || CLASSIC_PRESET_STORY_IDS;
  const selectedEntries = selectedIds.map((id) => getStoryCatalogEntry(id));
  const allFourSelected = selectedIds.length === 4;

  const isClassicQuartetSelected =
    selectedIds.length === 4 &&
    CLASSIC_PRESET_STORY_IDS.every((id) => selectedIds.includes(id));

  const isExactClassicSelection =
    isClassicQuartetSelected &&
    setup.selectedVictimStoryId === 'alice-in-wonderland' &&
    setup.selectedVictimId === 'alice';

  const isUsingCanonicalClassicPreset = isExactClassicSelection && !setup.classicCustomCourse;

  const pendingStoriesInSelection = selectedEntries.filter(
    (entry) => entry.status !== 'classic-preset' && entry.status !== 'ready'
  );
  const hasPendingStoriesSelected = pendingStoriesInSelection.length > 0;

  const selectedVictimEntry = setup.selectedVictimStoryId
    ? getStoryCatalogEntry(setup.selectedVictimStoryId)
    : null;
  const selectedVictimSlot = selectedVictimEntry?.victimSlots.find(
    (slot) => slot.id === setup.selectedVictimId
  );

  const sherlockContent = setup.sherlockContent || createDefaultSherlockContent();
  const sherlockIncluded = selectedIds.includes('sherlock-holmes');
  const prideContent = setup.prideContent || createDefaultPrideContent();
  const prideIncluded = selectedIds.includes('pride-and-prejudice');
  const musketeersContent = setup.musketeersContent || createDefaultMusketeersContent();
  const musketeersIncluded = selectedIds.includes('the-three-musketeers');
  const peterPanContent = setup.peterPanContent || createDefaultPeterPanContent();
  const peterPanIncluded = selectedIds.includes('peter-pan');

  const combinedExpansionThemes = getAllAvailableThemesForStories(setup, selectedIds);

  const availablePoolWitnesses: PoolWitnessOption[] = getAllAvailableWitnessesForStories(
    setup,
    selectedIds
  ).map((item) => ({
    id: item.witness.id,
    name: item.witness.name,
    storyId: item.storyId,
    storyTitle: item.witness.origin,
    perspective: item.loyaltyPerspective,
  }));

  const selectedWitnessIds =
    setup.selectedWitnessIds && setup.selectedWitnessIds.length > 0
      ? setup.selectedWitnessIds.filter((id) =>
          availablePoolWitnesses.some((w) => w.id === id)
        )
      : availablePoolWitnesses
          .filter(
            (w) =>
              w.name.toLowerCase() !== (setup.selectedVictimName || '').toLowerCase()
          )
          .slice(0, 6)
          .map((w) => w.id);

  const canActivateSelection =
    allFourSelected &&
    Boolean(setup.selectedVictimStoryId && selectedIds.includes(setup.selectedVictimStoryId)) &&
    Boolean(setup.selectedVictimId) &&
    Boolean(selectedVictimSlot?.ready) &&
    (isUsingCanonicalClassicPreset || selectedWitnessIds.length === 6) &&
    (!sherlockIncluded || sherlockContent.approvedByHost) &&
    (!prideIncluded || prideContent.approvedByHost) &&
    (!musketeersIncluded || musketeersContent.approvedByHost) &&
    (!peterPanIncluded || peterPanContent.approvedByHost) &&
    setup.hostReviewApproved &&
    !hasPendingStoriesSelected;

  const handleToggleStory = (storyId: LiteraryStoryId) => {
    archiveAudio.playTick();
    updateStoryExpansionSetup((curr) => {
      const exists = curr.selectedStoryIds.includes(storyId);
      let nextIds: LiteraryStoryId[];
      if (exists) {
        nextIds = curr.selectedStoryIds.filter((id) => id !== storyId);
      } else {
        if (curr.selectedStoryIds.length >= 4) {
          return curr;
        }
        nextIds = [...curr.selectedStoryIds, storyId];
      }

      const victimStillInSelection =
        curr.selectedVictimStoryId && nextIds.includes(curr.selectedVictimStoryId);
      const nextVictimStoryId = victimStillInSelection
        ? curr.selectedVictimStoryId
        : nextIds[0] || null;
      const nextVictimEntry = nextVictimStoryId
        ? getStoryCatalogEntry(nextVictimStoryId)
        : null;
      const firstSlot = nextVictimEntry?.victimSlots[0];

      const isNextClassicFour =
        nextIds.length === 4 &&
        CLASSIC_PRESET_STORY_IDS.every((id) => nextIds.includes(id));

      return {
        ...curr,
        mode: 'custom-setup',
        classicCustomCourse: isNextClassicFour ? curr.classicCustomCourse : true,
        selectedStoryIds: nextIds,
        selectedVictimStoryId: nextVictimStoryId,
        selectedVictimId: victimStillInSelection
          ? curr.selectedVictimId
          : firstSlot?.id || '',
        selectedVictimName: victimStillInSelection
          ? curr.selectedVictimName
          : firstSlot?.label || '',
        selectedWitnessIds: nextIds.length === 4 ? [] : curr.selectedWitnessIds,
        proposedMystery: undefined,
        hostReviewApproved: false,
        status: nextIds.length === 4 ? 'ready-for-review' : 'drafting',
      };
    });
  };

  const handleSelectVictim = (storyId: LiteraryStoryId, victimId: string, victimName: string) => {
    archiveAudio.playTick();
    updateStoryExpansionSetup((curr) => {
      const isNonAliceVictim = storyId !== 'alice-in-wonderland' || victimId !== 'alice';
      return {
        ...curr,
        mode: 'custom-setup',
        classicCustomCourse: isNonAliceVictim ? true : curr.classicCustomCourse,
        selectedVictimStoryId: storyId,
        selectedVictimId: victimId,
        selectedVictimName: victimName,
        proposedMystery: undefined,
        hostReviewApproved: false,
        status: curr.selectedStoryIds.length === 4 ? 'ready-for-review' : 'drafting',
      };
    });
  };

  const handleApproveReview = () => {
    if (!allFourSelected || !setup.selectedVictimStoryId) return;
    archiveAudio.playChime();
    updateStoryExpansionSetup((curr) => ({
      ...curr,
      proposedMystery: curr.proposedMystery || buildDefaultProposedMystery({ ...curr, selectedWitnessIds }),
      hostReviewApproved: true,
      status: 'approved',
      approvedAt: new Date().toISOString(),
    }));
  };

  const handleActivateSetup = () => {
    if (!canActivateSelection) return;
    if (isUsingCanonicalClassicPreset) {
      restoreClassicStoryPreset();
      return;
    }
    activateCustomMysterySetup();
  };

  const handleToggleWitness = (witnessId: string) => {
    archiveAudio.playTick();
    updateStoryExpansionSetup((curr) => {
      const currentList = (curr.selectedWitnessIds || selectedWitnessIds).filter((id) =>
        availablePoolWitnesses.some((w) => w.id === id)
      );
      const exists = currentList.includes(witnessId);
      let nextList: string[];
      if (exists) {
        nextList = currentList.filter((id) => id !== witnessId);
      } else {
        if (currentList.length >= 6) return curr;
        nextList = [...currentList, witnessId];
      }
      return {
        ...curr,
        mode: 'custom-setup',
        classicCustomCourse: isClassicQuartetSelected ? true : curr.classicCustomCourse,
        selectedWitnessIds: nextList,
        proposedMystery: undefined,
        hostReviewApproved: false,
      };
    });
  };

  const handleAutoBalanceWitnesses = () => {
    archiveAudio.playChime();
    const victimNameLower = (setup.selectedVictimName || '').toLowerCase();
    // Pick up to 6 witnesses spread across selected stories, avoiding the selected victim where possible
    const picked: string[] = [];
    const byStory: Record<string, PoolWitnessOption[]> = {};
    const nonVictimPool = availablePoolWitnesses.filter(
      (w) => w.name.toLowerCase() !== victimNameLower
    );
    const sourcePool = nonVictimPool.length >= 6 ? nonVictimPool : availablePoolWitnesses;
    sourcePool.forEach((w) => {
      byStory[w.storyId] = byStory[w.storyId] || [];
      byStory[w.storyId].push(w);
    });
    let round = 0;
    while (picked.length < 6 && round < 8) {
      for (const sid of selectedIds) {
        const list = byStory[sid] || [];
        if (list[round] && !picked.includes(list[round].id)) {
          picked.push(list[round].id);
          if (picked.length >= 6) break;
        }
      }
      round += 1;
    }
    updateStoryExpansionSetup((curr) => ({
      ...curr,
      mode: 'custom-setup',
      classicCustomCourse: isClassicQuartetSelected ? true : curr.classicCustomCourse,
      selectedWitnessIds: picked,
      proposedMystery: undefined,
      hostReviewApproved: false,
    }));
  };

  const rawProposal = setup.proposedMystery || buildDefaultProposedMystery({
    ...setup,
    selectedWitnessIds,
  });
  const activeProposal = {
    ...rawProposal,
    finalCipherSentence: 'LOOK BEHIND THE CLOCK.',
  };

  const updateProposalField = (patch: Partial<typeof activeProposal>) => {
    updateStoryExpansionSetup((curr) => ({
      ...curr,
      mode: 'custom-setup',
      hostReviewApproved: false,
      proposedMystery: {
        ...(curr.proposedMystery || buildDefaultProposedMystery({ ...curr, selectedWitnessIds })),
        ...patch,
      },
    }));
  };

  const originalFour = STORY_EXPANSION_CATALOG.filter((s) => s.isClassicPreset);
  const futureFour = STORY_EXPANSION_CATALOG.filter((s) => !s.isClassicPreset);

  return (
    <div className="space-y-6">
      {/* Host-Only Notice + Active Preset Status */}
      <section className="archival-folio p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#C9A86A] mb-1">
              Host-Only Game Setup · 8-Story Archive Expansion
            </p>
            <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#F2E4C4]">
              LITERARY PRESET &amp; CUSTOM MYSTERY SETUP
            </h2>
            <p className="text-sm text-[#BFB49C] mt-1.5 max-w-3xl leading-relaxed">
              The original four-story investigation remains preserved as the active preset. Use this
              host-only staging desk to inspect all eight individual story pages, select any four
              stories, assign one victim from the selected quartet, and review before activation.
            </p>
          </div>

          <button
            type="button"
            onClick={() => restoreClassicStoryPreset()}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#C9A86A] bg-[#07130E] text-xs uppercase tracking-[0.16em] text-[#DFCA9B] hover:bg-[#C9A86A] hover:text-[#091711] transition-colors shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.3} />
            <span>Restore Classic 4-Story Preset</span>
          </button>
        </div>

        <div className="border border-[#C9A86A]/40 bg-[#07130E]/90 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" strokeWidth={1.35} />
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#F2E4C4] font-semibold">
                {setup.mode === 'classic-preset' || setup.status === 'preset-active'
                  ? 'Active Live Game: Classic Four-Story Preset (Preserved Unchanged)'
                  : setup.status === 'activated'
                    ? `Custom Mystery Setup Approved & Activated: ${selectedEntries.map((e) => e.title).join(', ')}`
                    : `Custom Draft Status: ${setup.status.replace(/-/g, ' ').toUpperCase()} · Classic 4-Story Game Remains Intact`}
              </p>
              <p className="text-[11px] text-[#BFB49C] mt-0.5">
                {setup.mode === 'classic-preset' || setup.status === 'preset-active'
                  ? "Current Live Quartet: Alice's Adventures in Wonderland, The Great Gatsby, Romeo and Juliet, Frankenstein · Victim: Alice"
                  : `Staged Quartet: ${selectedEntries.map((e) => e.title).join(', ')} · Victim: ${setup.selectedVictimName || 'Unassigned'} · Witnesses: ${selectedWitnessIds.length}/6`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {onOpenAnalogueGuide && (
              <button
                type="button"
                onClick={onOpenAnalogueGuide}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#C9A86A] text-[#091711] text-[10px] uppercase tracking-[0.15em] font-semibold hover:bg-[#DFCA9B] transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" strokeWidth={1.35} />
                <span>Open Real-Life Setup &amp; Quiz Pack</span>
              </button>
            )}
            <span className="px-3 py-1 border border-emerald-400/50 bg-emerald-950/50 text-[10px] uppercase tracking-[0.16em] text-emerald-200">
              Classic Preset Intact
            </span>
          </div>
        </div>
      </section>

      {/* STEP 1: Select Any Four of the Eight Stories */}
      <section className="archival-folio p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C9A86A]/20 pb-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C9A86A]">Step 1 of 3</p>
            <h3 className="text-xl font-display font-semibold text-[#F2E4C4]">
              Select Four of the Eight Literary Stories
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1 border font-mono text-xs ${
                allFourSelected
                  ? 'border-emerald-400/60 bg-emerald-950/40 text-emerald-200'
                  : 'border-[#C9A86A]/45 bg-[#07130E] text-[#DFCA9B]'
              }`}
            >
              {selectedIds.length} / 4 Selected
            </span>
          </div>
        </div>

        {/* Original Four */}
        <div className="space-y-2.5">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#DFCA9B]">
            Original Four Stories (Classic Preset · Fully Playable)
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {originalFour.map((story) => {
              const isSelected = selectedIds.includes(story.id);
              const disableAdd = !isSelected && selectedIds.length >= 4;
              return (
                <div
                  key={story.id}
                  className={`border p-4 transition-colors flex flex-col justify-between gap-3 ${
                    isSelected
                      ? 'border-[#C9A86A] bg-[#10261C]'
                      : 'border-[#C9A86A]/25 bg-[#07130E]/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                          Vol. 0{story.additionNumber}
                        </span>
                        <span className="px-2 py-0.5 border border-emerald-400/45 bg-emerald-950/45 text-[9px] uppercase tracking-[0.14em] text-emerald-200">
                          Classic Preset · Ready
                        </span>
                      </div>
                      <h4 className="font-display text-lg font-semibold text-[#F2E4C4]">
                        {story.title}
                      </h4>
                      <p className="text-xs text-[#BFB49C]">
                        {story.author} ({story.year}) · Symbol: {story.symbolLabel}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={disableAdd}
                      onClick={() => handleToggleStory(story.id)}
                      className={`px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] border transition-colors shrink-0 ${
                        isSelected
                          ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                          : disableAdd
                            ? 'border-[#C9A86A]/15 text-[#BFB49C]/40 cursor-not-allowed'
                            : 'border-[#C9A86A]/45 text-[#DFCA9B] hover:border-[#C9A86A]'
                      }`}
                    >
                      {isSelected ? 'Selected' : 'Select'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#C9A86A]/15">
                    <span className="text-[11px] text-[#BFB49C]/85">
                      Individual folio &amp; all 4 chapter mechanics intact
                    </span>
                    <button
                      type="button"
                      onClick={() => navigateTo(story.pageId)}
                      className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:text-[#C9A86A] transition-colors shrink-0"
                    >
                      <BookOpen className="w-3.5 h-3.5" strokeWidth={1.25} />
                      <span>Open Story Page</span>
                      <ExternalLink className="w-3 h-3" strokeWidth={1.25} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Expansion Additions */}
        <div className="space-y-2.5 pt-2">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#DFCA9B]">
            Expansion Additions (Added One at a Time · 4 of 4 Ready)
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {futureFour.map((story) => {
              const isSelected = selectedIds.includes(story.id);
              const disableAdd = !isSelected && selectedIds.length >= 4;
              const isReady = story.status === 'ready';
              return (
                <div
                  key={story.id}
                  className={`border p-4 transition-colors flex flex-col justify-between gap-3 ${
                    isSelected
                      ? 'border-[#C9A86A] bg-[#10261C]'
                      : 'border-[#C9A86A]/25 bg-[#07130E]/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                          {isReady ? `Vol. 0${story.additionNumber}` : `Slot 0${story.additionNumber}`}
                        </span>
                        <span
                          className={`px-2 py-0.5 border text-[9px] uppercase tracking-[0.14em] ${
                            isReady
                              ? 'border-emerald-400/45 bg-emerald-950/45 text-emerald-200'
                              : 'border-[#C9A86A]/40 bg-[#091711] text-[#DFCA9B]'
                          }`}
                        >
                          {isReady ? 'Addition Ready · Editable' : 'Awaiting Story Addition'}
                        </span>
                      </div>
                      <h4 className="font-display text-lg font-semibold text-[#F2E4C4]">
                        {story.title}
                      </h4>
                      <p className="text-xs text-[#BFB49C]">
                        {story.author} ({story.year}) ·{' '}
                        {isReady ? `Symbol: ${story.symbolLabel}` : 'Individual page scaffolded'}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={disableAdd}
                      onClick={() => handleToggleStory(story.id)}
                      className={`px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] border transition-colors shrink-0 ${
                        isSelected
                          ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                          : disableAdd
                            ? 'border-[#C9A86A]/15 text-[#BFB49C]/40 cursor-not-allowed'
                            : 'border-[#C9A86A]/45 text-[#DFCA9B] hover:border-[#C9A86A]'
                      }`}
                    >
                      {isSelected ? 'Selected' : isReady ? 'Select' : 'Stage Slot'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#C9A86A]/15">
                    {isReady ? (
                      <span className="text-[11px] text-emerald-200/90 inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" strokeWidth={1.3} />
                        <span>
                          {story.id === 'sherlock-holmes' && !sherlockContent.approvedByHost
                            ? 'Ready · Host approval recommended'
                            : story.id === 'pride-and-prejudice' && !prideContent.approvedByHost
                              ? 'Ready · Host approval recommended'
                              : story.id === 'the-three-musketeers' &&
                                  !musketeersContent.approvedByHost
                                ? 'Ready · Host approval recommended'
                                : story.id === 'peter-pan' && !peterPanContent.approvedByHost
                                  ? 'Ready · Host approval recommended'
                                  : 'Folio, clues, 6-witness pool & quiz ready'}
                        </span>
                      </span>
                    ) : (
                      <span className="text-[11px] text-[#BFB49C]/85 inline-flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-[#C9A86A]" strokeWidth={1.25} />
                        <span>Story, clues &amp; witnesses pending addition</span>
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => navigateTo(story.pageId)}
                      className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:text-[#C9A86A] transition-colors shrink-0"
                    >
                      <BookOpen className="w-3.5 h-3.5" strokeWidth={1.25} />
                      <span>{isReady ? 'Open & Edit Page' : 'Open Story Page'}</span>
                      <ExternalLink className="w-3 h-3" strokeWidth={1.25} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* STEP 2: Choose One Victim from the Selected Stories */}
      <section className="archival-folio p-6 sm:p-8 space-y-5">
        <div className="border-b border-[#C9A86A]/20 pb-4">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C9A86A]">Step 2 of 3</p>
          <h3 className="text-xl font-display font-semibold text-[#F2E4C4]">
            Choose One Victim from the Selected Stories
          </h3>
          <p className="text-xs text-[#BFB49C] mt-1">
            Only the {selectedEntries.length} currently selected{' '}
            {selectedEntries.length === 1 ? 'story' : 'stories'} appear below as victim sources.
          </p>
        </div>

        {selectedEntries.length === 0 ? (
          <div className="border border-[#C9A86A]/25 bg-[#07130E] p-4 text-xs text-[#BFB49C]">
            Select at least one story in Step 1 to assign a victim.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {selectedEntries.map((story) => (
              <div
                key={story.id}
                className="border border-[#C9A86A]/30 bg-[#07130E]/85 p-4 space-y-2.5"
              >
                <p className="text-xs uppercase tracking-[0.16em] text-[#C9A86A] font-semibold">
                  {story.title}
                </p>
                <div className="space-y-2">
                  {story.victimSlots.map((slot) => {
                    const activeVictim =
                      setup.selectedVictimStoryId === story.id &&
                      setup.selectedVictimId === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => handleSelectVictim(story.id, slot.id, slot.label)}
                        className={`w-full text-left p-3 border transition-colors flex items-start justify-between gap-2.5 ${
                          activeVictim
                            ? 'border-[#C9A86A] bg-[#12291E]'
                            : 'border-[#C9A86A]/20 bg-[#091711] hover:border-[#C9A86A]/50'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#F2E4C4] flex items-center gap-1.5">
                            <UserCheck className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.3} />
                            <span>{slot.label}</span>
                          </p>
                          <p className="text-[11px] text-[#BFB49C] mt-0.5">{slot.roleNote}</p>
                        </div>
                        <span
                          className={`px-2 py-0.5 border text-[9px] uppercase tracking-[0.14em] shrink-0 ${
                            activeVictim
                              ? 'border-[#C9A86A] bg-[#C9A86A] text-[#091711] font-semibold'
                              : 'border-[#C9A86A]/30 text-[#BFB49C]'
                          }`}
                        >
                          {activeVictim ? 'Chosen' : 'Choose'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Game Course Selection when the Original Four Stories are selected */}
        {isClassicQuartetSelected && (
          <div className="border border-[#C9A86A]/40 bg-[#07130E]/90 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#C9A86A] flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.3} />
                  <span>Original Four Stories · Course Mode Before Starting</span>
                </p>
                <p className="text-xs text-[#BFB49C] mt-0.5">
                  Preserve the untouched Canonical Classic game, or unlock the full custom course
                  editor (witness roster, mystery theme, six-word message, prologue &amp; final
                  dispatch) for these four original books.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  archiveAudio.playTick();
                  updateStoryExpansionSetup((curr) => ({
                    ...curr,
                    classicCustomCourse: false,
                    selectedVictimStoryId: 'alice-in-wonderland',
                    selectedVictimId: 'alice',
                    selectedVictimName: 'Alice',
                    selectedMysteryThemeId: undefined,
                    proposedMystery: undefined,
                    hostReviewApproved: true,
                    status: curr.mode === 'classic-preset' ? 'preset-active' : 'approved',
                  }));
                }}
                className={`text-left p-3 border transition-colors ${
                  isUsingCanonicalClassicPreset
                    ? 'border-[#C9A86A] bg-[#12291E]'
                    : 'border-[#C9A86A]/25 bg-[#091711] hover:border-[#C9A86A]/55'
                }`}
              >
                <p className="text-xs font-semibold text-[#F2E4C4]">
                  Canonical Classic 4-Story Game (Preserved Original)
                </p>
                <p className="text-[11px] text-[#BFB49C] mt-0.5">
                  Keeps Alice’s original resurrection mystery, 6 canonical witnesses, original quiz
                  &amp; original cipher untouched.
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  archiveAudio.playTick();
                  updateStoryExpansionSetup((curr) => ({
                    ...curr,
                    mode: 'custom-setup',
                    classicCustomCourse: true,
                    hostReviewApproved: false,
                    status: 'ready-for-review',
                  }));
                }}
                className={`text-left p-3 border transition-colors ${
                  !isUsingCanonicalClassicPreset
                    ? 'border-[#C9A86A] bg-[#12291E]'
                    : 'border-[#C9A86A]/25 bg-[#091711] hover:border-[#C9A86A]/55'
                }`}
              >
                <p className="text-xs font-semibold text-[#F2E4C4]">
                  Custom Mystery Course With These 4 Stories
                </p>
                <p className="text-[11px] text-[#BFB49C] mt-0.5">
                  Choose any victim, pick any 6 classic witnesses, set the mystery theme, six-word
                  message, prologue &amp; final dispatch before starting.
                </p>
              </button>
            </div>
          </div>
        )}

        {/* Witness Pool Roster Builder (6 Witnesses Across Selected Quartet) */}
        {!isUsingCanonicalClassicPreset && availablePoolWitnesses.length > 0 && (
          <div className="pt-4 border-t border-[#C9A86A]/20 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#C9A86A]">
                  Witness Pool Selection ({selectedWitnessIds.length} / 6 Chosen Across Selected Books)
                </p>
                <p className="text-xs text-[#BFB49C] mt-0.5">
                  Select six witnesses from the chosen stories’ character pools with varied loyalties
                  and perspectives rather than adding extra witnesses to every game.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAutoBalanceWitnesses}
                className="px-3 py-1.5 border border-[#C9A86A]/55 bg-[#07130E] text-[10px] uppercase tracking-[0.15em] text-[#DFCA9B] hover:border-[#C9A86A]"
              >
                Auto-Balance 6 Witnesses
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {availablePoolWitnesses.map((w) => {
                const chosen = selectedWitnessIds.includes(w.id);
                const disableMore = !chosen && selectedWitnessIds.length >= 6;
                const matchesVictim =
                  w.name.toLowerCase() === (setup.selectedVictimName || '').toLowerCase();
                return (
                  <button
                    key={w.id}
                    type="button"
                    disabled={disableMore}
                    onClick={() => handleToggleWitness(w.id)}
                    className={`text-left p-3 border transition-colors flex items-start justify-between gap-2 ${
                      chosen
                        ? 'border-[#C9A86A] bg-[#12291E]'
                        : disableMore
                          ? 'border-[#C9A86A]/15 bg-[#07130E]/40 opacity-50 cursor-not-allowed'
                          : 'border-[#C9A86A]/25 bg-[#07130E]/80 hover:border-[#C9A86A]/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#F2E4C4] truncate">
                        {w.name}
                        {matchesVictim ? ' (Assigned Victim)' : ''}
                      </p>
                      <p className="text-[10px] text-[#C9A86A]">{w.storyTitle}</p>
                      <p className="text-[10px] text-[#BFB49C] mt-0.5 line-clamp-1">
                        {w.perspective}
                      </p>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 border text-[9px] uppercase tracking-[0.12em] shrink-0 ${
                        chosen
                          ? 'border-[#C9A86A] bg-[#C9A86A] text-[#091711] font-semibold'
                          : 'border-[#C9A86A]/30 text-[#BFB49C]'
                      }`}
                    >
                      {chosen ? 'In' : 'Pick'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* STEP 3: Review & Approve Before Activating */}
      <section className="archival-folio p-6 sm:p-8 space-y-5">
        <div className="border-b border-[#C9A86A]/20 pb-4">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C9A86A]">Step 3 of 3</p>
          <h3 className="text-xl font-display font-semibold text-[#F2E4C4]">
            Review &amp; Approve Mystery Setup Before Activating
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="archival-card p-4 space-y-2.5">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#C9A86A] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" strokeWidth={1.25} />
              <span>Selected Quartet ({selectedEntries.length}/4)</span>
            </p>
            <ul className="space-y-1.5 text-xs text-[#F2E4C4]">
              {selectedEntries.map((entry, idx) => (
                <li
                  key={entry.id}
                  className="flex items-center justify-between gap-2 border-b border-[#C9A86A]/15 pb-1.5 last:border-b-0 last:pb-0"
                >
                  <span>
                    {idx + 1}. {entry.title}
                  </span>
                  <span
                    className={`text-[10px] uppercase tracking-[0.12em] ${
                      entry.status === 'classic-preset' || entry.status === 'ready'
                        ? 'text-emerald-300'
                        : 'text-[#DFCA9B]'
                    }`}
                  >
                    {entry.status === 'classic-preset' || entry.status === 'ready'
                      ? 'Ready'
                      : 'Pending Addition'}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="archival-card p-4 space-y-2.5">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#C9A86A] flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5" strokeWidth={1.25} />
              <span>Assigned Victim &amp; Readiness</span>
            </p>
            <p className="text-sm font-semibold text-[#F2E4C4]">
              Victim: {setup.selectedVictimName || 'Not Selected'}
            </p>
            <p className="text-xs text-[#BFB49C]">
              Source Story: {selectedVictimEntry?.title || 'None selected'}
            </p>
            <div className="pt-2 border-t border-[#C9A86A]/15 text-[11px] space-y-1">
              <p className={allFourSelected ? 'text-emerald-300' : 'text-amber-300'}>
                {allFourSelected
                  ? '✓ Exactly 4 stories selected'
                  : '• Select 4 stories before review'}
              </p>
              <p
                className={
                  setup.selectedVictimStoryId && setup.selectedVictimId
                    ? 'text-emerald-300'
                    : 'text-amber-300'
                }
              >
                {setup.selectedVictimStoryId && setup.selectedVictimId
                  ? '✓ Victim selected from chosen stories'
                  : '• Choose 1 victim from the selected stories'}
              </p>
              <p className={!hasPendingStoriesSelected ? 'text-emerald-300' : 'text-[#DFCA9B]'}>
                {!hasPendingStoriesSelected &&
                (selectedVictimSlot?.ready ?? false)
                  ? '✓ All selected stories and victim variant are playable'
                  : '• Contains slots awaiting future story/victim content additions'}
              </p>
              {sherlockIncluded && (
                <p
                  className={
                    sherlockContent.approvedByHost ? 'text-emerald-300' : 'text-amber-300'
                  }
                >
                  {sherlockContent.approvedByHost
                    ? '✓ Sherlock Holmes custom material approved by Host'
                    : '• Open Sherlock Holmes Story Page to review & approve editable material'}
                </p>
              )}
              {prideIncluded && (
                <p
                  className={
                    prideContent.approvedByHost ? 'text-emerald-300' : 'text-amber-300'
                  }
                >
                  {prideContent.approvedByHost
                    ? '✓ Pride and Prejudice custom material approved by Host'
                    : '• Open Pride and Prejudice Story Page to review & approve editable material'}
                </p>
              )}
              {musketeersIncluded && (
                <p
                  className={
                    musketeersContent.approvedByHost ? 'text-emerald-300' : 'text-amber-300'
                  }
                >
                  {musketeersContent.approvedByHost
                    ? '✓ The Three Musketeers custom material approved by Host'
                    : '• Open The Three Musketeers Story Page to review & approve editable material'}
                </p>
              )}
              {peterPanIncluded && (
                <p
                  className={
                    peterPanContent.approvedByHost ? 'text-emerald-300' : 'text-amber-300'
                  }
                >
                  {peterPanContent.approvedByHost
                    ? '✓ Peter Pan and Wendy custom material approved by Host'
                    : '• Open Peter Pan and Wendy Story Page to review & approve editable material'}
                </p>
              )}
              {!isUsingCanonicalClassicPreset && (
                <p
                  className={
                    selectedWitnessIds.length === 6 ? 'text-emerald-300' : 'text-amber-300'
                  }
                >
                  {selectedWitnessIds.length === 6
                    ? '✓ 6 witnesses chosen across the selected quartet'
                    : `• Choose 6 witnesses across selected books (${selectedWitnessIds.length}/6)`}
                </p>
              )}
            </div>
          </div>
        </div>

        {!isUsingCanonicalClassicPreset && combinedExpansionThemes.length > 0 && (
          <div className="archival-card p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#C9A86A]">
                Mystery Theme Selection (Cross-Book Original Case)
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {sherlockIncluded && (
                  <button
                    type="button"
                    onClick={() => navigateTo('story:sherlock-holmes')}
                    className="text-[10px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:text-[#C9A86A] underline underline-offset-4"
                  >
                    Edit &amp; Approve Sherlock Holmes
                  </button>
                )}
                {prideIncluded && (
                  <button
                    type="button"
                    onClick={() => navigateTo('story:pride-and-prejudice')}
                    className="text-[10px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:text-[#C9A86A] underline underline-offset-4"
                  >
                    Edit &amp; Approve Pride &amp; Prejudice
                  </button>
                )}
                {musketeersIncluded && (
                  <button
                    type="button"
                    onClick={() => navigateTo('story:the-three-musketeers')}
                    className="text-[10px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:text-[#C9A86A] underline underline-offset-4"
                  >
                    Edit &amp; Approve The Three Musketeers
                  </button>
                )}
                {peterPanIncluded && (
                  <button
                    type="button"
                    onClick={() => navigateTo('story:peter-pan')}
                    className="text-[10px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:text-[#C9A86A] underline underline-offset-4"
                  >
                    Edit &amp; Approve Peter Pan &amp; Wendy
                  </button>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {combinedExpansionThemes.map((theme) => {
                const activeTheme =
                  (setup.selectedMysteryThemeId || combinedExpansionThemes[0]?.id) ===
                  theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      archiveAudio.playTick();
                      updateStoryExpansionSetup((curr) => ({
                        ...curr,
                        mode: 'custom-setup',
                        classicCustomCourse: isClassicQuartetSelected ? true : curr.classicCustomCourse,
                        selectedMysteryThemeId: theme.id,
                        proposedMystery: undefined,
                        hostReviewApproved: false,
                      }));
                    }}
                    className={`text-left p-2.5 border transition-colors ${
                      activeTheme
                        ? 'border-[#C9A86A] bg-[#12291E]'
                        : 'border-[#C9A86A]/20 bg-[#07130E]/75 hover:border-[#C9A86A]/55'
                    }`}
                  >
                    <p className="text-[9px] font-mono uppercase tracking-[0.14em] text-[#C9A86A]">
                      {theme.sourceLabel}
                    </p>
                    <p className="text-xs font-semibold text-[#F2E4C4]">{theme.title}</p>
                    <p className="text-[10px] text-[#BFB49C] mt-0.5 line-clamp-2">
                      {theme.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Complete Proposed Mystery Preview & Host Editing */}
        {!isUsingCanonicalClassicPreset && allFourSelected && (
          <div className="archival-card p-5 space-y-4 border border-[#C9A86A]/45">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C9A86A]/20 pb-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#C9A86A]">
                  Complete Proposed Mystery Blueprint
                </p>
                <h4 className="font-display text-lg text-[#F2E4C4] font-semibold">
                  {activeProposal.title} · {activeProposal.themeTitle}
                </h4>
                <p className="text-xs text-[#BFB49C] mt-0.5">
                  Coherently derived from your 4 chosen volumes, 1 victim, and 6 witnesses. Review
                  or adjust any field before approving and activating.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  archiveAudio.playTick();
                  updateStoryExpansionSetup((curr) => ({
                    ...curr,
                    proposedMystery: buildDefaultProposedMystery({ ...curr, selectedWitnessIds }),
                    hostReviewApproved: false,
                  }));
                }}
                className="px-3 py-1.5 border border-[#C9A86A]/50 bg-[#07130E] text-[10px] uppercase tracking-[0.15em] text-[#DFCA9B] hover:border-[#C9A86A]"
              >
                Regenerate From Selected Stories
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="border border-[#C9A86A]/20 bg-[#07130E]/75 p-3 space-y-1">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                  6 Chosen Witnesses &amp; Evidence
                </p>
                <p className="text-[#F2E4C4]">
                  {selectedWitnessIds
                    .map((id) => availablePoolWitnesses.find((w) => w.id === id)?.name)
                    .filter(Boolean)
                    .join(', ') || 'Select 6 witnesses above'}
                </p>
                <p className="text-[11px] text-[#BFB49C]">
                  24 clue cards (6 per volume), 6 physical exhibits across the quartet, and balanced
                  Level-1 + Deep quiz bank automatically linked.
                </p>
              </div>
              <div className="border border-[#C9A86A]/20 bg-[#07130E]/75 p-3 space-y-1">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                  Publication Chronology &amp; Final Cipher
                </p>
                <p className="text-[#F2E4C4]">
                  {[...selectedEntries]
                    .sort((a, b) => a.year - b.year)
                    .map((b) => `${b.year} ${b.title}`)
                    .join(' → ')}
                </p>
                <p className="text-[11px] font-mono text-[#DFCA9B]">
                  Final Cipher Target: {activeProposal.finalCipherSentence}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1">
                  Chapter III Six-Word Message (6 Words)
                </label>
                <input
                  type="text"
                  value={activeProposal.sixWordSentence}
                  onChange={(e) => updateProposalField({ sixWordSentence: e.target.value })}
                  className="w-full bg-[#07130E] border border-[#C9A86A]/35 px-3 py-2 text-xs font-mono text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1">
                  Chapter IV Final Cipher Sentence (All Combinations)
                </label>
                <input
                  type="text"
                  value={activeProposal.finalCipherSentence}
                  readOnly
                  className="w-full bg-[#07130E]/70 border border-[#C9A86A]/25 px-3 py-2 text-xs font-mono text-[#DFCA9B]"
                />
                <p className="text-[11px] text-[#BFB49C] mt-1">
                  Each chosen volume contributes one verified word from its Reference Codex so the
                  final instruction always reads <strong className="text-[#F2E4C4]">LOOK BEHIND THE CLOCK.</strong>{' '}
                  Check the <strong className="text-[#DFCA9B]">Schedule &amp; Checklist</strong> tab after activating for the complete Analogue Host Setup Guide.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1">
                  Prologue Incident Report
                </label>
                <textarea
                  rows={4}
                  value={activeProposal.prologueBody}
                  onChange={(e) => updateProposalField({ prologueBody: e.target.value })}
                  className="w-full bg-[#07130E] border border-[#C9A86A]/35 px-3 py-2 text-xs text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1">
                  Final Envelope Dispatch ({activeProposal.victimLetterTitle})
                </label>
                <textarea
                  rows={4}
                  value={activeProposal.victimLetterBody}
                  onChange={(e) => updateProposalField({ victimLetterBody: e.target.value })}
                  className="w-full bg-[#07130E] border border-[#C9A86A]/35 px-3 py-2 text-xs text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="host-mystery-review-notes"
            className="block text-[11px] uppercase tracking-[0.18em] text-[#C9A86A] mb-2"
          >
            Host Review Notes
          </label>
          <textarea
            id="host-mystery-review-notes"
            rows={2}
            value={setup.hostReviewNotes}
            onChange={(e) =>
              updateStoryExpansionSetup((curr) => ({
                ...curr,
                hostReviewNotes: e.target.value,
              }))
            }
            placeholder="Record host review notes before approving this quartet and victim..."
            className="w-full bg-[#07130E] border border-[#C9A86A]/35 px-3.5 py-2.5 text-xs sm:text-sm text-[#F2E4C4] placeholder:text-[#BFB49C]/45 focus:outline-none focus:border-[#C9A86A]"
          />
        </div>

        {hasPendingStoriesSelected && (
          <div className="border border-[#C9A86A]/45 bg-[#07130E]/90 p-3.5 flex items-start gap-2.5 text-xs text-[#DFCA9B]">
            <AlertCircle className="w-4 h-4 text-[#C9A86A] shrink-0 mt-0.5" strokeWidth={1.3} />
            <p>
              Your staged draft includes planned addition slot(s) ({pendingStoriesInSelection
                .map((s) => s.title)
                .join(', ')}
              ). You can review and save this draft now; live activation remains locked until
              those volumes are added one at a time, keeping the Classic Four-Story game intact.
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            disabled={!allFourSelected || !setup.selectedVictimStoryId}
            onClick={handleApproveReview}
            className={`inline-flex items-center gap-2 px-5 py-3 border text-xs uppercase tracking-[0.16em] font-semibold transition-colors ${
              setup.hostReviewApproved
                ? 'border-emerald-400/60 bg-emerald-950/50 text-emerald-200'
                : allFourSelected && setup.selectedVictimStoryId
                  ? 'border-[#C9A86A] bg-[#07130E] text-[#DFCA9B] hover:bg-[#11281E]'
                  : 'border-[#C9A86A]/20 text-[#BFB49C]/40 cursor-not-allowed'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" strokeWidth={1.3} />
            <span>
              {setup.hostReviewApproved
                ? 'Host Review Approved'
                : 'Approve Mystery Setup'}
            </span>
          </button>

          <button
            type="button"
            disabled={!canActivateSelection}
            onClick={handleActivateSetup}
            className={`inline-flex items-center gap-2 px-6 py-3 text-xs uppercase tracking-[0.18em] font-semibold transition-colors ${
              canActivateSelection
                ? 'bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B]'
                : 'bg-[#C9A86A]/20 text-[#BFB49C]/50 border border-[#C9A86A]/20 cursor-not-allowed'
            }`}
          >
            {!canActivateSelection && <Lock className="w-3.5 h-3.5" strokeWidth={1.3} />}
            <span>
              {isUsingCanonicalClassicPreset
                ? 'Activate Classic 4-Story Preset'
                : 'Activate Approved Setup'}
            </span>
          </button>

          {onOpenAnalogueGuide && (
            <button
              type="button"
              onClick={onOpenAnalogueGuide}
              className="inline-flex items-center gap-2 px-5 py-3 border border-[#C9A86A] bg-[#07130E] text-xs uppercase tracking-[0.16em] text-[#DFCA9B] hover:bg-[#163326] transition-colors"
            >
              <BookOpen className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.3} />
              <span>Real-Life Host &amp; Quiz Pack</span>
            </button>
          )}
        </div>
      </section>

      {/* Complete Real-Life Host Preparation Pack for Chosen Stories, Victim, Witnesses & Course */}
      {allFourSelected &&
        Boolean(setup.selectedVictimId) &&
        !hasPendingStoriesSelected &&
        (isUsingCanonicalClassicPreset || selectedWitnessIds.length === 6) &&
        (() => {
          const previewSetupState: HostStorySetupState = isUsingCanonicalClassicPreset
            ? createClassicPresetSetupState()
            : {
                ...setup,
                mode: 'custom-setup',
                classicCustomCourse: isClassicQuartetSelected ? true : setup.classicCustomCourse,
                status: 'activated',
                selectedWitnessIds,
                proposedMystery: activeProposal,
              };
          const previewResolved = resolveActiveMystery({
            ...state,
            storyExpansionSetup: previewSetupState,
          });
          const isStagedAlreadyActive = isUsingCanonicalClassicPreset
            ? setup.mode === 'classic-preset' || setup.status === 'preset-active'
            : setup.status === 'activated';
          const guideData = buildAnalogueGuideDataFromResolved(state, previewResolved, {
            useLiveChapterOverrides: isStagedAlreadyActive,
          });

          const handleDownloadCompleteKit = () => {
            archiveAudio.playChime();
            const { filename, html } = buildAnalogueSetupGuideHtml(guideData);
            triggerDownloadHtml(filename, html);
          };

          return (
            <section className="archival-folio p-6 sm:p-8 space-y-5 border border-[#C9A86A]/45">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#C9A86A]/20 pb-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#C9A86A] flex items-center gap-1.5">
                    <PackageCheck className="w-4 h-4" strokeWidth={1.3} />
                    <span>
                      {isStagedAlreadyActive
                        ? 'Live Game Ready · Complete Real-Life Preparation Kit'
                        : 'Ready For Your Chosen Game · Complete Real-Life Preparation Kit'}
                    </span>
                  </p>
                  <h3 className="text-xl font-display font-semibold text-[#F2E4C4] mt-0.5">
                    {guideData.mysteryTitle}
                  </h3>
                  <p className="text-xs text-[#BFB49C] mt-1 max-w-2xl">
                    Tailored automatically to your selected 4 books, victim ({previewResolved.victimName}),
                    6 witnesses, and mystery course—everything you need to set up and run the evening in
                    real life.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadCompleteKit}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#DFCA9B] transition-colors"
                  >
                    <Download className="w-4 h-4" strokeWidth={1.4} />
                    <span>Download Complete Printable Kit (.html)</span>
                  </button>
                  {onOpenAnalogueGuide && (
                    <button
                      type="button"
                      onClick={onOpenAnalogueGuide}
                      className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#C9A86A] bg-[#07130E] text-xs uppercase tracking-[0.16em] text-[#DFCA9B] hover:bg-[#142D22] transition-colors"
                    >
                      <BookOpen className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.3} />
                      <span>Open Interactive Quiz &amp; Checklist</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                <div className="border border-[#C9A86A]/25 bg-[#07130E]/85 p-3.5 space-y-1.5">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                    1. Physical Books &amp; Codex Codes (4)
                  </p>
                  <ul className="space-y-1 text-[#F2E4C4]">
                    {guideData.books.map((b) => (
                      <li key={b.title} className="flex justify-between gap-2 text-[11px]">
                        <span className="truncate">
                          {b.chronologyIndex}. {b.title} ({b.year})
                        </span>
                        <span className="font-mono text-[#DFCA9B] shrink-0">
                          P.{b.digitalPage} L.{b.digitalLine} W.{b.digitalWord} → {b.expectedWord}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border border-[#C9A86A]/25 bg-[#07130E]/85 p-3.5 space-y-1.5">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                    2. Envelopes, Clue Cards &amp; Evidence (6+24+6)
                  </p>
                  <p className="text-[11px] text-[#F2E4C4]">
                    Prepare {guideData.envelopes.length} clue envelopes ({guideData.envelopes.reduce((acc, e) => acc + e.cards.length, 0)} guest-friendly clue cards total) plus 6 Prologue slips.
                  </p>
                  <p className="text-[11px] text-[#BFB49C]">
                    <strong className="text-[#DFCA9B]">6 Evidence Props:</strong>{' '}
                    {guideData.evidenceItems.map((ev) => ev.title).join(', ')}.
                  </p>
                </div>

                <div className="border border-[#C9A86A]/25 bg-[#07130E]/85 p-3.5 space-y-1.5">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                    3. Chosen Witnesses ({guideData.witnesses.length})
                  </p>
                  <p className="text-[11px] text-[#F2E4C4] leading-relaxed">
                    {guideData.witnesses.map((w) => w.name).join(' · ')}
                  </p>
                  <p className="text-[10px] text-[#BFB49C]">
                    Full statements, Q&amp;A answers, and hidden secrets included in the downloadable kit.
                  </p>
                </div>

                <div className="border border-[#C9A86A]/25 bg-[#07130E]/85 p-3.5 space-y-1.5">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                    4. Chapter III Ordered Quiz ({guideData.quizQuestions?.length || 0} Qs)
                  </p>
                  <p className="text-[11px] text-[#F2E4C4]">
                    Ordered Level-1 first, then Deep Investigation across your 4 chosen volumes, with full host answer key in the download kit.
                  </p>
                </div>

                <div className="border border-[#C9A86A]/25 bg-[#07130E]/85 p-3.5 space-y-1.5">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                    5. Chapter III Word Envelopes (6 Slips)
                  </p>
                  <p className="text-[11px] font-mono text-[#DFCA9B]">
                    {guideData.sixWordTokens.length === 6
                      ? guideData.sixWordTokens.join(' · ')
                      : 'Classic 6-Word Slips Ready'}
                  </p>
                  {guideData.sixWordTargetSentence && (
                    <p className="text-[10px] text-[#BFB49C]">
                      Target: {guideData.sixWordTargetSentence}
                    </p>
                  )}
                </div>

                <div className="border border-[#C9A86A]/25 bg-[#07130E]/85 p-3.5 space-y-1.5">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                    6. Final Cipher &amp; Clock Hiding Spot
                  </p>
                  <p className="text-xs font-mono font-semibold text-[#F2E4C4]">
                    {guideData.finalCipherSentence}
                  </p>
                  <p className="text-[10px] text-[#BFB49C]">
                    Seal “{guideData.victimLetterTitle}” behind your room’s clock before guests arrive.
                  </p>
                </div>
              </div>
            </section>
          );
        })()}
    </div>
  );
}
