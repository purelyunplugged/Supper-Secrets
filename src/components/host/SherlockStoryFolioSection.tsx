import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Edit3,
  Eye,
  FileSearch,
  HelpCircle,
  KeyRound,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';
import { useArchive } from '../../context/ArchiveContext';
import { createDefaultSherlockContent } from '../../data/sherlockExpansionData';
import {
  QuizOptionLetter,
  SherlockExpansionEditableContent,
} from '../../types/archive';
import { archiveAudio } from '../../utils/sound';
import { getExpansionWitnessPortraitUrl } from '../../data/witnessPortraits';

type SherlockSubTab =
  | 'identity'
  | 'witnesses'
  | 'evidence'
  | 'clues'
  | 'quiz-themes';

export function SherlockStoryFolioSection() {
  const { state, updateStoryExpansionSetup } = useArchive();
  const [activeTab, setActiveTab] = useState<SherlockSubTab>('identity');
  const [editMode, setEditMode] = useState(false);

  const sherlock: SherlockExpansionEditableContent =
    state.storyExpansionSetup?.sherlockContent || createDefaultSherlockContent();

  const updateSherlock = (
    updater: (curr: SherlockExpansionEditableContent) => SherlockExpansionEditableContent
  ) => {
    updateStoryExpansionSetup((currSetup) => {
      const base = currSetup.sherlockContent || createDefaultSherlockContent();
      const updated = updater(base);
      return {
        ...currSetup,
        sherlockContent: updated,
      };
    });
  };

  const handleApproveMaterial = () => {
    archiveAudio.playChime();
    updateSherlock((curr) => ({
      ...curr,
      approvedByHost: true,
      approvedAt: new Date().toISOString(),
    }));
  };

  const handleResetDefaults = () => {
    archiveAudio.playTick();
    updateStoryExpansionSetup((currSetup) => ({
      ...currSetup,
      sherlockContent: createDefaultSherlockContent(),
    }));
  };

  const tabs: { id: SherlockSubTab; label: string; icon: React.ElementType }[] = [
    { id: 'identity', label: 'Identity & Cipher', icon: BookOpen },
    { id: 'witnesses', label: 'Witness Pool & Suspects', icon: Users },
    { id: 'evidence', label: 'Evidence Props (8)', icon: FileSearch },
    { id: 'clues', label: 'Clue Cards (6)', icon: Sparkles },
    { id: 'quiz-themes', label: 'Quiz & Themes', icon: HelpCircle },
  ];

  return (
    <div
      style={{ overflowAnchor: 'none' }}
      className="mt-8 pt-7 border-t border-[#C9A86A]/30 space-y-6"
    >
      {/* Host Edit & Approval Controls */}
      <div className="border border-[#C9A86A]/45 bg-[#07130E]/90 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A86A] mb-1">
            Host-Editable Literary Module · Sherlock Holmes
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg sm:text-xl font-display font-semibold text-[#F2E4C4]">
              Case Material, Witnesses, Props &amp; Quiz Bank
            </h2>
            <span
              className={`px-2.5 py-0.5 border text-[10px] uppercase tracking-[0.14em] ${
                sherlock.approvedByHost
                  ? 'border-emerald-400/55 bg-emerald-950/50 text-emerald-200'
                  : 'border-amber-400/45 bg-amber-950/35 text-amber-200'
              }`}
            >
              {sherlock.approvedByHost ? 'Approved by Host' : 'Awaiting Host Approval'}
            </span>
          </div>
          <p className="text-xs text-[#BFB49C] mt-1">
            All new Sherlock Holmes material below can be edited and approved by the host without
            altering the Classic Four-Story Preset.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              archiveAudio.playTick();
              setEditMode((v) => !v);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 border text-[11px] uppercase tracking-[0.15em] transition-colors ${
              editMode
                ? 'border-[#C9A86A] bg-[#C9A86A] text-[#091711] font-semibold'
                : 'border-[#C9A86A]/50 bg-[#091711] text-[#DFCA9B] hover:border-[#C9A86A]'
            }`}
          >
            {editMode ? (
              <>
                <Eye className="w-3.5 h-3.5" strokeWidth={1.3} />
                <span>Preview Mode</span>
              </>
            ) : (
              <>
                <Edit3 className="w-3.5 h-3.5" strokeWidth={1.3} />
                <span>Edit Material</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/35 bg-[#091711] text-[11px] uppercase tracking-[0.15em] text-[#BFB49C] hover:text-[#F2E4C4] hover:border-[#C9A86A]/70 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.3} />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleApproveMaterial}
            className={`inline-flex items-center gap-1.5 px-4 py-2 border text-[11px] uppercase tracking-[0.15em] font-semibold transition-colors ${
              sherlock.approvedByHost
                ? 'border-emerald-400/60 bg-emerald-950/55 text-emerald-200'
                : 'border-[#C9A86A] bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.35} />
            <span>
              {sherlock.approvedByHost ? 'Material Approved' : 'Approve Sherlock Material'}
            </span>
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#C9A86A]/20 pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                archiveAudio.playTick();
                const preservedY = window.scrollY;
                setActiveTab(tab.id);
                requestAnimationFrame(() => {
                  window.scrollTo({ top: preservedY, behavior: 'auto' });
                });
              }}
              className={`inline-flex items-center gap-2 px-3.5 py-2 border text-[11px] uppercase tracking-[0.15em] transition-colors ${
                active
                  ? 'border-[#C9A86A] bg-[#12291E] text-[#F2E4C4] font-semibold'
                  : 'border-[#C9A86A]/25 bg-[#07130E] text-[#BFB49C] hover:text-[#DFCA9B] hover:border-[#C9A86A]/55'
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.3} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Literary Identity & Cipher */}
      {activeTab === 'identity' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="archival-card p-4 space-y-2">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#C9A86A]">
                Literary Identity
              </p>
              {editMode ? (
                <textarea
                  rows={4}
                  value={sherlock.literaryIdentity}
                  onChange={(e) =>
                    updateSherlock((curr) => ({
                      ...curr,
                      literaryIdentity: e.target.value,
                      approvedByHost: false,
                    }))
                  }
                  className="w-full bg-[#07130E] border border-[#C9A86A]/40 p-2.5 text-xs text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
              ) : (
                <p className="text-xs sm:text-sm leading-relaxed text-[#EDE3CE]/90">
                  {sherlock.literaryIdentity}
                </p>
              )}
            </div>

            <div className="archival-card p-4 space-y-2">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#C9A86A]">
                Mystery Style &amp; Forensic Focus
              </p>
              {editMode ? (
                <textarea
                  rows={4}
                  value={sherlock.mysteryStyle}
                  onChange={(e) =>
                    updateSherlock((curr) => ({
                      ...curr,
                      mysteryStyle: e.target.value,
                      approvedByHost: false,
                    }))
                  }
                  className="w-full bg-[#07130E] border border-[#C9A86A]/40 p-2.5 text-xs text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
              ) : (
                <p className="text-xs sm:text-sm leading-relaxed text-[#EDE3CE]/90">
                  {sherlock.mysteryStyle}
                </p>
              )}
            </div>
          </div>

          <div className="archival-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1">
                Archival Symbol
              </p>
              {editMode ? (
                <input
                  type="text"
                  value={sherlock.symbolLabel}
                  onChange={(e) =>
                    updateSherlock((curr) => ({
                      ...curr,
                      symbolLabel: e.target.value,
                      approvedByHost: false,
                    }))
                  }
                  className="w-full bg-[#07130E] border border-[#C9A86A]/40 px-2.5 py-1.5 text-xs text-[#F2E4C4]"
                />
              ) : (
                <p className="text-sm font-semibold text-[#F2E4C4]">{sherlock.symbolLabel}</p>
              )}
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1">
                Cipher Keyword
              </p>
              {editMode ? (
                <input
                  type="text"
                  value={sherlock.cipherWord}
                  onChange={(e) =>
                    updateSherlock((curr) => ({
                      ...curr,
                      cipherWord: e.target.value.toUpperCase(),
                      approvedByHost: false,
                    }))
                  }
                  className="w-full bg-[#07130E] border border-[#C9A86A]/40 px-2.5 py-1.5 font-mono text-xs text-[#F2E4C4]"
                />
              ) : (
                <p className="font-mono text-sm font-semibold text-[#DFCA9B] flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.3} />
                  <span>{sherlock.cipherWord}</span>
                </p>
              )}
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1">
                Codex Reference Coordinate
              </p>
              {editMode ? (
                <input
                  type="text"
                  value={sherlock.cipherReference}
                  onChange={(e) =>
                    updateSherlock((curr) => ({
                      ...curr,
                      cipherReference: e.target.value,
                      approvedByHost: false,
                    }))
                  }
                  className="w-full bg-[#07130E] border border-[#C9A86A]/40 px-2.5 py-1.5 text-xs text-[#F2E4C4]"
                />
              ) : (
                <p className="text-xs text-[#BFB49C] leading-snug">{sherlock.cipherReference}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 6 Witness Pool + 4 Secondary Suspects */}
      {activeTab === 'witnesses' && (
        <div className="space-y-6">
          <div className="border border-[#C9A86A]/30 bg-[#07130E]/75 p-3.5 text-xs text-[#DFCA9B] leading-relaxed">
            <strong>Witness Pool Notice:</strong> These six characters form Sherlock Holmes’s pool
            of potential witnesses. When setting up a mixed four-story game in the Host Control Desk,
            select six witnesses across all four chosen books with varied loyalties and
            perspectives—not six additional witnesses added to every game.
          </div>

          <div className="space-y-4">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C9A86A]">
              Prepared Witness Pool (6 Characters)
            </p>
            <div className="grid grid-cols-1 gap-4">
              {sherlock.witnesses.map((w, idx) => (
                <div
                  key={w.id}
                  className="archival-card p-4 sm:p-5 space-y-3 border border-[#C9A86A]/35"
                >
                  <div className="flex items-start gap-3.5 border-b border-[#C9A86A]/15 pb-3">
                    <div className="w-14 h-[74px] shrink-0 border border-[#C9A86A]/45 bg-[#07130E] overflow-hidden">
                      <img
                        src={getExpansionWitnessPortraitUrl(w.id, w.name)}
                        alt={`Portrait of ${w.name}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                        Pool Witness 0{idx + 1} · {w.loyaltyPerspective}
                      </span>
                      <h3 className="font-display text-lg font-semibold text-[#F2E4C4]">
                        {w.name}
                      </h3>
                      <p className="text-xs text-[#BFB49C] italic">{w.traits}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                        Witness Statement
                      </p>
                      {editMode ? (
                        <textarea
                          rows={5}
                          value={w.statement}
                          onChange={(e) =>
                            updateSherlock((curr) => ({
                              ...curr,
                              approvedByHost: false,
                              witnesses: curr.witnesses.map((item) =>
                                item.id === w.id ? { ...item, statement: e.target.value } : item
                              ),
                            }))
                          }
                          className="w-full bg-[#07130E] border border-[#C9A86A]/40 p-2 text-xs text-[#F2E4C4]"
                        />
                      ) : (
                        <p className="text-xs text-[#EDE3CE]/90 whitespace-pre-line leading-relaxed">
                          {w.statement}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.16em] text-amber-300/90">
                          Host-Only Witness Secret
                        </p>
                        {editMode ? (
                          <textarea
                            rows={2}
                            value={w.secret}
                            onChange={(e) =>
                              updateSherlock((curr) => ({
                                ...curr,
                                approvedByHost: false,
                                witnesses: curr.witnesses.map((item) =>
                                  item.id === w.id ? { ...item, secret: e.target.value } : item
                                ),
                              }))
                            }
                            className="w-full bg-[#07130E] border border-[#C9A86A]/40 p-2 text-xs text-[#F2E4C4]"
                          />
                        ) : (
                          <p className="text-xs text-amber-100/90 leading-relaxed">{w.secret}</p>
                        )}
                      </div>

                      <div className="border-t border-[#C9A86A]/15 pt-2 space-y-2">
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                            Question A &amp; Reply
                          </p>
                          {editMode ? (
                            <div className="space-y-1.5 mt-1">
                              <input
                                type="text"
                                value={w.questionA}
                                onChange={(e) =>
                                  updateSherlock((curr) => ({
                                    ...curr,
                                    approvedByHost: false,
                                    witnesses: curr.witnesses.map((item) =>
                                      item.id === w.id
                                        ? { ...item, questionA: e.target.value }
                                        : item
                                    ),
                                  }))
                                }
                                className="w-full bg-[#07130E] border border-[#C9A86A]/40 px-2 py-1 text-xs text-[#F2E4C4]"
                              />
                              <textarea
                                rows={2}
                                value={w.answerA}
                                onChange={(e) =>
                                  updateSherlock((curr) => ({
                                    ...curr,
                                    approvedByHost: false,
                                    witnesses: curr.witnesses.map((item) =>
                                      item.id === w.id
                                        ? { ...item, answerA: e.target.value }
                                        : item
                                    ),
                                  }))
                                }
                                className="w-full bg-[#07130E] border border-[#C9A86A]/40 p-2 text-xs text-[#DFCA9B]"
                              />
                            </div>
                          ) : (
                            <>
                              <p className="text-xs font-semibold text-[#F2E4C4]">Q: {w.questionA}</p>
                              <p className="text-xs text-[#BFB49C] mt-0.5">A: {w.answerA}</p>
                            </>
                          )}
                        </div>

                        <div>
                          <p className="text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                            Question B &amp; Reply
                          </p>
                          {editMode ? (
                            <div className="space-y-1.5 mt-1">
                              <input
                                type="text"
                                value={w.questionB}
                                onChange={(e) =>
                                  updateSherlock((curr) => ({
                                    ...curr,
                                    approvedByHost: false,
                                    witnesses: curr.witnesses.map((item) =>
                                      item.id === w.id
                                        ? { ...item, questionB: e.target.value }
                                        : item
                                    ),
                                  }))
                                }
                                className="w-full bg-[#07130E] border border-[#C9A86A]/40 px-2 py-1 text-xs text-[#F2E4C4]"
                              />
                              <textarea
                                rows={2}
                                value={w.answerB}
                                onChange={(e) =>
                                  updateSherlock((curr) => ({
                                    ...curr,
                                    approvedByHost: false,
                                    witnesses: curr.witnesses.map((item) =>
                                      item.id === w.id
                                        ? { ...item, answerB: e.target.value }
                                        : item
                                    ),
                                  }))
                                }
                                className="w-full bg-[#07130E] border border-[#C9A86A]/40 p-2 text-xs text-[#DFCA9B]"
                              />
                            </div>
                          ) : (
                            <>
                              <p className="text-xs font-semibold text-[#F2E4C4]">Q: {w.questionB}</p>
                              <p className="text-xs text-[#BFB49C] mt-0.5">A: {w.answerB}</p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Secondary Characters / Possible Suspects */}
          <div className="space-y-3 pt-2">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C9A86A] flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" strokeWidth={1.3} />
              <span>Secondary Characters &amp; Possible Suspects (4)</span>
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {sherlock.secondarySuspects.map((sus) => (
                <div key={sus.id} className="archival-card p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display text-base font-semibold text-[#F2E4C4]">
                      {sus.name}
                    </h4>
                    <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#C9A86A]">
                      {sus.storySource}
                    </span>
                  </div>
                  {editMode ? (
                    <div className="space-y-1.5">
                      <textarea
                        rows={2}
                        value={sus.roleSummary}
                        onChange={(e) =>
                          updateSherlock((curr) => ({
                            ...curr,
                            approvedByHost: false,
                            secondarySuspects: curr.secondarySuspects.map((item) =>
                              item.id === sus.id
                                ? { ...item, roleSummary: e.target.value }
                                : item
                            ),
                          }))
                        }
                        className="w-full bg-[#07130E] border border-[#C9A86A]/40 p-2 text-xs text-[#F2E4C4]"
                      />
                      <textarea
                        rows={2}
                        value={sus.suspicionAngle}
                        onChange={(e) =>
                          updateSherlock((curr) => ({
                            ...curr,
                            approvedByHost: false,
                            secondarySuspects: curr.secondarySuspects.map((item) =>
                              item.id === sus.id
                                ? { ...item, suspicionAngle: e.target.value }
                                : item
                            ),
                          }))
                        }
                        className="w-full bg-[#07130E] border border-[#C9A86A]/40 p-2 text-xs text-[#DFCA9B]"
                      />
                    </div>
                  ) : (
                    <>
                      <p className="text-xs text-[#EDE3CE]/90 leading-relaxed">
                        {sus.roleSummary}
                      </p>
                      <p className="text-[11px] text-[#BFB49C] border-t border-[#C9A86A]/15 pt-1.5">
                        <strong className="text-[#DFCA9B]">Suspicion Angle:</strong>{' '}
                        {sus.suspicionAngle}
                      </p>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Story-Specific Optional Evidence Props */}
      {activeTab === 'evidence' && (
        <div className="space-y-4">
          <div className="border border-[#C9A86A]/30 bg-[#07130E]/75 p-3.5 text-xs text-[#DFCA9B]">
            <strong>Optional Mystery Props:</strong> These eight forensic exhibits draw from Doyle’s
            cases. Toggle which items stay available in the prop pool or customize their wording—they
            are flexible ingredients rather than mandatory items in every game.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {sherlock.evidenceProps.map((ev) => (
              <div key={ev.id} className="archival-card p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                      {ev.categoryLabel}
                    </span>
                    {editMode ? (
                      <input
                        type="text"
                        value={ev.title}
                        onChange={(e) =>
                          updateSherlock((curr) => ({
                            ...curr,
                            approvedByHost: false,
                            evidenceProps: curr.evidenceProps.map((item) =>
                              item.id === ev.id ? { ...item, title: e.target.value } : item
                            ),
                          }))
                        }
                        className="w-full mt-1 bg-[#07130E] border border-[#C9A86A]/40 px-2 py-1 text-xs font-semibold text-[#F2E4C4]"
                      />
                    ) : (
                      <h4 className="font-display text-sm font-semibold text-[#F2E4C4] tracking-[0.04em]">
                        {ev.title}
                      </h4>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      updateSherlock((curr) => ({
                        ...curr,
                        approvedByHost: false,
                        evidenceProps: curr.evidenceProps.map((item) =>
                          item.id === ev.id
                            ? { ...item, includedAsOptionalProp: !item.includedAsOptionalProp }
                            : item
                        ),
                      }))
                    }
                    className={`px-2 py-0.5 border text-[9px] uppercase tracking-[0.14em] shrink-0 ${
                      ev.includedAsOptionalProp
                        ? 'border-emerald-400/50 bg-emerald-950/45 text-emerald-200'
                        : 'border-[#C9A86A]/30 bg-[#07130E] text-[#BFB49C]'
                    }`}
                  >
                    {ev.includedAsOptionalProp ? 'Included in Pool' : 'Benched'}
                  </button>
                </div>

                {editMode ? (
                  <div className="space-y-1.5">
                    <textarea
                      rows={2}
                      value={ev.description}
                      onChange={(e) =>
                        updateSherlock((curr) => ({
                          ...curr,
                          approvedByHost: false,
                          evidenceProps: curr.evidenceProps.map((item) =>
                            item.id === ev.id ? { ...item, description: e.target.value } : item
                          ),
                        }))
                      }
                      className="w-full bg-[#07130E] border border-[#C9A86A]/40 p-2 text-xs text-[#F2E4C4]"
                    />
                    <textarea
                      rows={2}
                      value={ev.forensicNote}
                      onChange={(e) =>
                        updateSherlock((curr) => ({
                          ...curr,
                          approvedByHost: false,
                          evidenceProps: curr.evidenceProps.map((item) =>
                            item.id === ev.id ? { ...item, forensicNote: e.target.value } : item
                          ),
                        }))
                      }
                      className="w-full bg-[#07130E] border border-[#C9A86A]/40 p-2 text-xs text-[#DFCA9B]"
                    />
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-[#EDE3CE]/90 leading-relaxed">{ev.description}</p>
                    <p className="text-[11px] text-[#BFB49C] border-t border-[#C9A86A]/15 pt-1.5">
                      <strong className="text-[#DFCA9B]">Investigative Use:</strong>{' '}
                      {ev.forensicNote}
                    </p>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Literary Clue Cards */}
      {activeTab === 'clues' && (
        <div className="space-y-4">
          <div className="border border-[#C9A86A]/30 bg-[#07130E]/75 p-3.5 text-xs text-[#DFCA9B]">
            <strong>Accessible Literary Clues:</strong> Each card pairs recognizable Sherlock Holmes
            motifs (observation, Watson’s medical notes, Irene Adler’s photograph, the vanishing
            bridegroom, Boscombe Valley, and challenging obvious accusations) with a self-contained
            hint so guests never need prior reading to solve them.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {sherlock.clueCards.map((clue, idx) => (
              <div key={clue.id} className="archival-card p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                    Clue Card 0{idx + 1} · {clue.referenceTopic}
                  </span>
                </div>
                {editMode ? (
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={clue.title}
                      onChange={(e) =>
                        updateSherlock((curr) => ({
                          ...curr,
                          approvedByHost: false,
                          clueCards: curr.clueCards.map((item) =>
                            item.id === clue.id ? { ...item, title: e.target.value } : item
                          ),
                        }))
                      }
                      className="w-full bg-[#07130E] border border-[#C9A86A]/40 px-2 py-1 text-xs font-semibold text-[#F2E4C4]"
                    />
                    <textarea
                      rows={3}
                      value={clue.text}
                      onChange={(e) =>
                        updateSherlock((curr) => ({
                          ...curr,
                          approvedByHost: false,
                          clueCards: curr.clueCards.map((item) =>
                            item.id === clue.id ? { ...item, text: e.target.value } : item
                          ),
                        }))
                      }
                      className="w-full bg-[#07130E] border border-[#C9A86A]/40 p-2 text-xs text-[#F2E4C4]"
                    />
                    <textarea
                      rows={2}
                      value={clue.solvableHint}
                      onChange={(e) =>
                        updateSherlock((curr) => ({
                          ...curr,
                          approvedByHost: false,
                          clueCards: curr.clueCards.map((item) =>
                            item.id === clue.id ? { ...item, solvableHint: e.target.value } : item
                          ),
                        }))
                      }
                      className="w-full bg-[#07130E] border border-[#C9A86A]/40 p-2 text-xs text-[#DFCA9B]"
                    />
                  </div>
                ) : (
                  <>
                    <h4 className="font-display text-base font-semibold text-[#F2E4C4]">
                      {clue.title}
                    </h4>
                    <p className="text-xs text-[#EDE3CE]/90 leading-relaxed">{clue.text}</p>
                    <p className="text-[11px] text-[#BFB49C] border-t border-[#C9A86A]/15 pt-1.5">
                      <strong className="text-[#DFCA9B]">Guest-Friendly Anchor:</strong>{' '}
                      {clue.solvableHint}
                    </p>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: Quiz Bank & 5 Mystery Themes */}
      {activeTab === 'quiz-themes' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C9A86A]">
              Possible Cross-Book Mystery Themes (5 Templates)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {sherlock.mysteryThemes.map((theme, idx) => (
                <div key={theme.id} className="archival-card p-4 space-y-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                    Theme 0{idx + 1}
                  </span>
                  {editMode ? (
                    <div className="space-y-1.5">
                      <input
                        type="text"
                        value={theme.title}
                        onChange={(e) =>
                          updateSherlock((curr) => ({
                            ...curr,
                            approvedByHost: false,
                            mysteryThemes: curr.mysteryThemes.map((item) =>
                              item.id === theme.id ? { ...item, title: e.target.value } : item
                            ),
                          }))
                        }
                        className="w-full bg-[#07130E] border border-[#C9A86A]/40 px-2 py-1 text-xs font-semibold text-[#F2E4C4]"
                      />
                      <textarea
                        rows={2}
                        value={theme.description}
                        onChange={(e) =>
                          updateSherlock((curr) => ({
                            ...curr,
                            approvedByHost: false,
                            mysteryThemes: curr.mysteryThemes.map((item) =>
                              item.id === theme.id ? { ...item, description: e.target.value } : item
                            ),
                          }))
                        }
                        className="w-full bg-[#07130E] border border-[#C9A86A]/40 p-2 text-xs text-[#DFCA9B]"
                      />
                    </div>
                  ) : (
                    <>
                      <h4 className="font-display text-base font-semibold text-[#F2E4C4]">
                        {theme.title}
                      </h4>
                      <p className="text-xs text-[#BFB49C] leading-relaxed">{theme.description}</p>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C9A86A]">
              Sherlock Holmes Quiz Bank (Accessible &amp; Challenging)
            </p>
            <div className="space-y-3">
              {sherlock.quizQuestions.map((q) => (
                <div key={q.id} className="archival-card p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                      Question {String(q.id).padStart(2, '0')} ·{' '}
                      {q.tier === 'level-1' ? 'Accessible Clue' : 'Deep Investigation'}
                    </span>
                    <span className="font-mono text-[10px] text-emerald-300">
                      Answer: {q.correctOption}
                    </span>
                  </div>

                  {editMode ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={q.prompt}
                        onChange={(e) =>
                          updateSherlock((curr) => ({
                            ...curr,
                            approvedByHost: false,
                            quizQuestions: curr.quizQuestions.map((item) =>
                              item.id === q.id ? { ...item, prompt: e.target.value } : item
                            ),
                          }))
                        }
                        className="w-full bg-[#07130E] border border-[#C9A86A]/40 px-2.5 py-1.5 text-xs text-[#F2E4C4]"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {(['A', 'B', 'C', 'D'] as QuizOptionLetter[]).map((letter) => (
                          <div key={letter} className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateSherlock((curr) => ({
                                  ...curr,
                                  approvedByHost: false,
                                  quizQuestions: curr.quizQuestions.map((item) =>
                                    item.id === q.id ? { ...item, correctOption: letter } : item
                                  ),
                                }))
                              }
                              className={`px-2 py-1 border font-mono text-[10px] ${
                                q.correctOption === letter
                                  ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200'
                                  : 'border-[#C9A86A]/35 text-[#BFB49C]'
                              }`}
                            >
                              {letter}
                            </button>
                            <input
                              type="text"
                              value={q.options[letter]}
                              onChange={(e) =>
                                updateSherlock((curr) => ({
                                  ...curr,
                                  approvedByHost: false,
                                  quizQuestions: curr.quizQuestions.map((item) =>
                                    item.id === q.id
                                      ? {
                                          ...item,
                                          options: { ...item.options, [letter]: e.target.value },
                                        }
                                      : item
                                  ),
                                }))
                              }
                              className="w-full bg-[#07130E] border border-[#C9A86A]/35 px-2 py-1 text-xs text-[#EDE3CE]"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-xs sm:text-sm font-semibold text-[#F2E4C4]">{q.prompt}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                        {(['A', 'B', 'C', 'D'] as QuizOptionLetter[]).map((letter) => (
                          <p
                            key={letter}
                            className={`px-2.5 py-1.5 border ${
                              q.correctOption === letter
                                ? 'border-emerald-400/45 bg-emerald-950/35 text-emerald-200'
                                : 'border-[#C9A86A]/15 bg-[#07130E]/70 text-[#BFB49C]'
                            }`}
                          >
                            <span className="font-mono mr-1.5">{letter}.</span>
                            {q.options[letter]}
                          </p>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
