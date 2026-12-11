import { ResolvedArchiveMystery } from '../data/customMysteryResolver';
import { ArchiveProgressState, Chapter4SymbolId } from '../types/archive';
import { AnalogueSetupGuideData } from './archivistPrintKit';

export function buildAnalogueGuideDataFromResolved(
  state: ArchiveProgressState,
  resolved: ResolvedArchiveMystery,
  options?: { useLiveChapterOverrides?: boolean }
): AnalogueSetupGuideData {
  const useLive = options?.useLiveChapterOverrides ?? true;
  const orderedGuestCount = Object.keys(state.guestProfiles || {}).length;
  const isThreePlayerMode = orderedGuestCount === 3;

  const envelopeEntries = isThreePlayerMode
    ? Object.entries(resolved.chapter1ThreePlayerEnvelopes).map(([envId, group], idx) => ({
        id: envId,
        label: `Envelope ${['I', 'II', 'III'][idx] || envId.toUpperCase()}`,
        cards: group.cards,
      }))
    : Object.entries(resolved.chapter1EnvelopeClues).map(([envId, group], idx) => ({
        id: envId,
        label: `Envelope ${['I', 'II', 'III', 'IV', 'V', 'VI'][idx] || envId.toUpperCase()}`,
        cards: group.cards,
      }));

  const codeConfigsList = (['rose', 'creature', 'rabbit', 'green-light'] as Chapter4SymbolId[]).map(
    (sym) =>
      useLive
        ? state.chapter4.codeConfigs[sym] || resolved.chapter4DefaultCodeCards[sym]
        : resolved.chapter4DefaultCodeCards[sym]
  );

  const workTagMap: Record<'alice' | 'gatsby' | 'frankenstein' | 'romeo', string> =
    resolved.isClassicPreset
      ? {
          romeo: 'Romeo and Juliet',
          gatsby: 'The Great Gatsby',
          frankenstein: 'Frankenstein',
          alice: "Alice's Adventures in Wonderland",
        }
      : {
          alice:
            resolved.chapter1AnswerKey[0]?.correctTitle ||
            resolved.revealVolumes[0]?.title ||
            'Book I',
          gatsby:
            resolved.chapter1AnswerKey[1]?.correctTitle ||
            resolved.revealVolumes[1]?.title ||
            'Book II',
          frankenstein:
            resolved.chapter1AnswerKey[2]?.correctTitle ||
            resolved.revealVolumes[2]?.title ||
            'Book III',
          romeo:
            resolved.chapter1AnswerKey[3]?.correctTitle ||
            resolved.revealVolumes[3]?.title ||
            'Book IV',
        };

  const analogueBooks = resolved.chapter4ChronologyOrderBookIds.map((bookId, idx) => {
    const vol = resolved.revealVolumes.find((v) => v.id === bookId);
    const cfg =
      codeConfigsList.find((c) => c.bookId === bookId) ||
      codeConfigsList[idx] ||
      codeConfigsList[0];
    return {
      chronologyIndex: idx + 1,
      title: vol?.title || cfg.bookTitle,
      author: vol?.author || '',
      year: vol?.year || '',
      symbolLabel: vol?.symbolTitle || cfg.symbolLabel,
      editionNote: vol?.editionNote || cfg.editionLabel,
      dossierTitle: cfg.dossierTitle,
      archivePage: cfg.archivePage,
      archiveLine: cfg.line,
      archiveWord: cfg.word,
      digitalPage: cfg.digitalPage || cfg.archivePage,
      digitalLine: cfg.digitalLine || cfg.line,
      digitalWord: cfg.digitalWord || cfg.word,
      expectedWord: cfg.expectedWord,
      insertLines: cfg.insertLines,
      riddles: cfg.riddles,
      ruleFragmentText: cfg.ruleFragmentText,
    };
  });

  const liveSixWords = (state.chapter3.hostEnvelopeWords || [])
    .map((w) => w.trim())
    .filter(Boolean);
  const displaySixWords =
    useLive && liveSixWords.length === 6
      ? liveSixWords
      : resolved.sixWordDefaultWords.length === 6
        ? resolved.sixWordDefaultWords
        : liveSixWords.length === 6
          ? liveSixWords
          : [];
  const displayTargetSentence = (
    (useLive ? state.chapter3.hostTargetSentence : '') ||
    resolved.sixWordDefaultSentence ||
    state.chapter3.hostTargetSentence ||
    ''
  ).trim();

  const orderedQuizForGuide = resolved.quizQuestions.map((q, idx) => {
    const ans = resolved.quizAnswerKey[q.id];
    return {
      flowNumber: idx + 1,
      id: q.id,
      numberLabel: q.numberLabel,
      bookTitle: q.bookTitle,
      tierLabel: q.tierLabel || (q.tier === 'level-1' ? 'Level 1 – Easier' : 'Deep Investigation'),
      prompt: q.prompt,
      options: q.options,
      correctOption: ans?.correctOption || 'A',
      correctText: ans?.correctText || '',
    };
  });

  const witnessesForGuide = resolved.witnesses.map((w) => {
    const hostInfo = resolved.chapter2HostData[w.id];
    return {
      name: w.name,
      origin: w.origin,
      role: w.numberLabel,
      statement: w.statement,
      questionA: w.questionA,
      answerA: hostInfo?.answerA,
      questionB: w.questionB,
      answerB: hostInfo?.answerB,
      secret: hostInfo?.secret,
      investigativeSignificance: hostInfo?.investigativeSignificance,
    };
  });

  const reportStepsForGuide = resolved.reportStepMeta.map((s) => ({
    number: s.number,
    question: s.question,
    expectedHint: s.preparedHint,
  }));

  const ruleOrderStepsForGuide = resolved.chapter4RuleOrderSymbols.map((sym, idx) => {
    const cfg = useLive
      ? state.chapter4.codeConfigs[sym] || resolved.chapter4DefaultCodeCards[sym]
      : resolved.chapter4DefaultCodeCards[sym];
    return {
      stepNumber: idx + 1,
      symbolLabel: cfg.symbolLabel,
      ruleFragmentText: cfg.ruleFragmentText,
    };
  });

  const chronologySummaryForGuide = analogueBooks
    .map((b) => `${b.title} (${b.year})`)
    .join(' → ');

  return {
    mysteryTitle: resolved.isClassicPreset
      ? 'The Chaptered Archive — Classic Four-Story Investigation'
      : `The Case of ${resolved.victimName}`,
    victimName: resolved.victimName,
    isClassicPreset: resolved.isClassicPreset,
    isThreePlayerMode,
    prologueTitle: resolved.prologueTitle,
    prologueBody: resolved.prologueBody,
    envelopes: envelopeEntries.map((e) => ({
      label: e.label,
      cards: e.cards,
      cardEntries: e.cards.map((card) => {
        const workKey = resolved.chapter1ClueWorkByText[card];
        return {
          text: card,
          bookHint: workKey ? workTagMap[workKey] : undefined,
        };
      }),
    })),
    books: analogueBooks,
    witnesses: witnessesForGuide,
    evidenceItems: resolved.evidence.map((ev) => ({
      title: ev.title,
      origin: ev.numberLabel,
      summary: ev.description,
    })),
    reportSteps: reportStepsForGuide,
    sixWordTokens: displaySixWords,
    sixWordTargetSentence: displayTargetSentence,
    quizQuestions: orderedQuizForGuide,
    ruleOrderSteps: ruleOrderStepsForGuide,
    chronologySummary: chronologySummaryForGuide,
    finalCipherSentence: resolved.chapter4FinalMessageTarget,
    victimLetterTitle: resolved.victimLetterTitle,
    victimLetterBody: resolved.victimLetterBody,
    mysteryExplanationTitle: resolved.mysteryExplanationTitle,
    mysteryExplanationParagraphs: resolved.mysteryExplanationParagraphs,
    hostFinalSpeechParagraphs: resolved.hostFinalSpeechParagraphs,
  };
}
