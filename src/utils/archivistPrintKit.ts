import { CHAPTER4_CATALOGUE_RECORDS, Chapter4CatalogueRecord } from '../data/archiveContent';
import { CHAPTER4_HOST_DATA } from '../data/hostKey';
import { Chapter4CodeConfig, Chapter4SymbolId } from '../types/archive';

export interface PrintKitCustomMeta {
  catalogueRecords?: Chapter4CatalogueRecord[];
  ruleOrderSymbols?: Chapter4SymbolId[];
  chronologySummary?: string;
  finalMessageTarget?: string;
}

export type PrintKitSection =
  | 'dossier-covers'
  | 'riddle-cards'
  | 'rule-fragments'
  | 'book-inserts'
  | 'answer-key';

const SYMBOL_ORDER: Chapter4SymbolId[] = ['rose', 'creature', 'rabbit', 'green-light'];

export function resolveInsertWord(
  insertLines: string[],
  lineNumber: number,
  wordNumber: number
): string | null {
  const lineIdx = lineNumber - 1;
  if (lineIdx < 0 || lineIdx >= insertLines.length) return null;
  const lineText = insertLines[lineIdx]?.trim();
  if (!lineText) return null;
  const tokens = lineText.split(/\s+/).filter(Boolean);
  const wordIdx = wordNumber - 1;
  if (wordIdx < 0 || wordIdx >= tokens.length) return null;
  return tokens[wordIdx].replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '').toUpperCase() || null;
}

export function buildArchivalSymbolSvg(symbolId: Chapter4SymbolId, size = 48): string {
  switch (symbolId) {
    case 'rose':
      return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="29" stroke="#292119" stroke-opacity="0.28" stroke-width="0.9"/><path d="M32 13C25.5 13 20.5 17.8 20.5 24C20.5 31.8 32 38 32 38C32 38 43.5 31.8 43.5 24C43.5 17.8 38.5 13 32 13Z" fill="#8B1E24" fill-opacity="0.14" stroke="#8B1E24" stroke-width="1"/><path d="M25.5 22C25.5 18.8 28.4 16.5 32 16.5C35.6 16.5 38.5 18.8 38.5 22C38.5 26 32 30 32 30C32 30 25.5 26 25.5 22Z" stroke="#8B1E24" stroke-width="0.9"/><path d="M32 38V52" stroke="#292119" stroke-width="0.95" stroke-linecap="round"/><path d="M32 43.5C35.8 41 39.8 41.5 41.8 44C38.6 46.5 34.6 46 32 43.5Z" stroke="#292119" stroke-width="0.85"/></svg>`;
    case 'creature':
      return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="29" stroke="#292119" stroke-opacity="0.28" stroke-width="0.9"/><ellipse cx="32" cy="32" rx="19" ry="23" stroke="#292119" stroke-opacity="0.25" stroke-width="0.75"/><path d="M24 51C24.5 46 25.5 42.5 25.5 39.5C23 38 21.8 34.8 22 30.8C21.5 26 23 20.5 26.8 17.5C30.2 14.8 35 15 37.8 18.2C39.2 19.8 39.5 22 39.3 24L41.8 28.5L39.6 29.8L40 32.5L38.6 33.4L39 35.8C38.5 37.8 36.2 38.8 34.2 39.2L34.5 42.5C36.8 44.2 39.2 47 40.5 51" fill="#292119" fill-opacity="0.1" stroke="#292119" stroke-width="0.95" stroke-linejoin="round"/></svg>`;
    case 'rabbit':
      return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="29" stroke="#292119" stroke-opacity="0.28" stroke-width="0.9"/><path d="M27.5 28C24.8 19.8 24.5 12 27.6 11C30.2 10.2 31.4 17.5 31.4 25.5" stroke="#292119" stroke-width="0.95"/><path d="M36.5 28C39.2 19.8 39.5 12 36.4 11C33.8 10.2 32.6 17.5 32.6 25.5" stroke="#292119" stroke-width="0.95"/><ellipse cx="32" cy="34.5" rx="9.2" ry="8.5" stroke="#292119" stroke-width="0.95"/><circle cx="28.5" cy="33" r="1.1" fill="#292119"/><circle cx="35.5" cy="33" r="1.1" fill="#292119"/><circle cx="23.5" cy="49" r="3" stroke="#5A4A3A" stroke-width="0.95"/><path d="M26.5 49H42M37.5 49V52M40.5 49V52.5" stroke="#5A4A3A" stroke-width="0.95" stroke-linecap="round"/></svg>`;
    case 'green-light':
      return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="29" stroke="#292119" stroke-opacity="0.28" stroke-width="0.9"/><circle cx="32" cy="21" r="10.5" fill="#146C43" fill-opacity="0.14"/><circle cx="32" cy="21" r="5" stroke="#146C43" stroke-width="0.95"/><circle cx="32" cy="21" r="2" fill="#146C43"/><path d="M29 27.5L26.5 41H37.5L35 27.5" stroke="#292119" stroke-width="0.9"/><path d="M13 41H51" stroke="#292119" stroke-width="0.9"/><path d="M23 45H41M26 48.5H38M29 52H35" stroke="#146C43" stroke-width="0.9" stroke-linecap="round"/></svg>`;
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const SHARED_PRINT_CSS = `
  @page { margin: 16mm; }
  * { box-sizing: border-box; }
  body { background: #ffffff; color: #211913; font-family: Georgia, "Times New Roman", serif; margin: 0; padding: 24px; }
  .sheet { max-width: 680px; margin: 0 auto 28px auto; background: #F7EFE0; border: 1.5px solid #8A6C34; padding: 38px 42px; box-shadow: inset 0 0 0 1px rgba(125,98,50,0.28); page-break-after: always; page-break-inside: avoid; }
  .sheet:last-child { page-break-after: auto; }
  .kicker { font-size: 10px; letter-spacing: 0.24em; text-transform: uppercase; color: #6B1B21; margin: 0 0 6px 0; }
  .title { font-size: 26px; margin: 0; color: #211913; font-weight: 600; }
  .subtitle { font-size: 13px; font-style: italic; color: #5A4A3A; margin: 4px 0 0 0; }
  .rule-hr { border: 0; border-top: 1px solid rgba(138,108,52,0.42); margin: 20px 0; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
  .card { background: #F7EFE0; border: 1.5px solid #8A6C34; padding: 22px 24px; box-shadow: inset 0 0 0 1px rgba(125,98,50,0.22); page-break-inside: avoid; }
  .footer { border-top: 1px solid rgba(138,108,52,0.35); padding-top: 12px; margin-top: 22px; display: flex; justify-content: space-between; font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase; color: #5A4A3A; }
`;

export function buildDownloadableHtmlKit(
  section: PrintKitSection,
  codeConfigs: Record<Chapter4SymbolId, Chapter4CodeConfig>,
  singleInsertSymbol?: Chapter4SymbolId,
  customMeta?: PrintKitCustomMeta
): { filename: string; html: string } {
  const catalogueRecords = customMeta?.catalogueRecords || CHAPTER4_CATALOGUE_RECORDS;
  const ruleOrderSymbols = customMeta?.ruleOrderSymbols || CHAPTER4_HOST_DATA.ruleOrderSymbols;
  const chronologySummary =
    customMeta?.chronologySummary ||
    'Romeo and Juliet (1597) → Frankenstein (1818) → Alice’s Adventures in Wonderland (1865) → The Great Gatsby (1925)';
  const finalMessageTarget = customMeta?.finalMessageTarget || 'LOOK BEHIND THE CLOCK.';

  if (section === 'dossier-covers') {
    const sheets = SYMBOL_ORDER.map((sym, idx) => {
      const cfg = codeConfigs[sym];
      const rec = catalogueRecords.find((r) => r.symbolId === sym);
      return `
        <div class="sheet" style="text-align:center; padding: 54px 48px;">
          <p class="kicker">The Chaptered Archive · Private Collection</p>
          <p style="font-size:11px; letter-spacing:0.26em; text-transform:uppercase; color:#5A4A3A; margin:8px 0 28px 0;">
            CONFIDENTIAL ARCHIVAL DOSSIER · FILE 0${idx + 1}
          </p>
          <div style="margin:0 auto 24px auto; width:84px;">${buildArchivalSymbolSvg(sym, 84)}</div>
          <h1 class="title" style="font-size:34px; letter-spacing:0.1em; margin-bottom:10px;">
            ${escapeHtml(cfg.dossierTitle || cfg.symbolLabel.toUpperCase())}
          </h1>
          <p style="font-size:13px; letter-spacing:0.18em; text-transform:uppercase; color:#6B1B21; margin:0 0 26px 0;">
            Emblem: ${escapeHtml(cfg.symbolLabel)}
          </p>
          <hr class="rule-hr" />
          <div style="text-align:left; max-width:440px; margin:22px auto; font-size:14px; line-height:1.75; color:#2E241C;">
            <p style="font-size:10px; letter-spacing:0.2em; text-transform:uppercase; color:#6B1B21; margin-bottom:8px;">
              Cataloguing Clues
            </p>
            ${(rec?.clues || [])
              .map((c) => `<p style="margin:6px 0;">◆ ${escapeHtml(c)}</p>`)
              .join('')}
          </div>
          <div style="border:1px solid rgba(138,108,52,0.45); background:#FBF6EA; padding:16px; margin-top:26px;">
            <p style="font-size:10px; letter-spacing:0.2em; text-transform:uppercase; color:#5A4A3A; margin:0 0 8px 0;">
              Recovered Three-Number Index
            </p>
            <p style="font-size:20px; letter-spacing:0.28em; color:#211913; margin:0;">
              [ ___ ] &nbsp;—&nbsp; [ ___ ] &nbsp;—&nbsp; [ ___ ]
            </p>
          </div>
          <div class="footer">
            <span>The Archivist’s Index</span>
            <span>Handle With Care</span>
          </div>
        </div>`;
    }).join('');

    return {
      filename: 'archivist_index_dossier_covers.html',
      html: `<!doctype html><html lang="en"><head><meta charset="utf-8"/><title>Four Archival Dossier Covers</title><style>${SHARED_PRINT_CSS}</style></head><body>${sheets}</body></html>`,
    };
  }

  if (section === 'riddle-cards') {
    const pages = SYMBOL_ORDER.map((sym, dIdx) => {
      const cfg = codeConfigs[sym];
      const cardsHtml = cfg.riddles
        .map(
          (riddle, rIdx) => `
          <div class="card" style="margin-bottom:18px;">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(138,108,52,0.35); padding-bottom:10px; margin-bottom:12px;">
              <div>
                <p class="kicker" style="margin-bottom:2px;">Dossier 0${dIdx + 1} · ${escapeHtml(cfg.dossierTitle || cfg.symbolLabel)}</p>
                <p style="font-size:16px; font-weight:600; margin:0; color:#211913;">Numerical Riddle ${rIdx === 0 ? 'I' : rIdx === 1 ? 'II' : 'III'} — Position ${rIdx + 1}</p>
              </div>
              <div>${buildArchivalSymbolSvg(sym, 38)}</div>
            </div>
            <p style="font-size:15px; line-height:1.65; color:#241B14; margin:0 0 16px 0;">
              ${escapeHtml(riddle.prompt)}
            </p>
            <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid rgba(138,108,52,0.28); padding-top:10px; font-size:11px; letter-spacing:0.16em; text-transform:uppercase; color:#5A4A3A;">
              <span>Consult: ${escapeHtml(cfg.bookTitle)}</span>
              <span>Number ${rIdx + 1}: [ &nbsp;&nbsp;&nbsp;&nbsp; ]</span>
            </div>
          </div>`
        )
        .join('');

      return `
        <div class="sheet" style="background:#ffffff; border:0; box-shadow:none; padding:12px 0;">
          <p class="kicker" style="text-align:center; margin-bottom:14px;">
            The Archivist’s Index · Twelve Riddle Cards (${escapeHtml(cfg.dossierTitle || cfg.symbolLabel)})
          </p>
          ${cardsHtml}
        </div>`;
    }).join('');

    return {
      filename: 'archivist_index_12_riddle_cards.html',
      html: `<!doctype html><html lang="en"><head><meta charset="utf-8"/><title>Twelve Numerical Riddle Cards</title><style>${SHARED_PRINT_CSS}</style></head><body>${pages}</body></html>`,
    };
  }

  if (section === 'rule-fragments') {
    const cards = SYMBOL_ORDER.map((sym, idx) => {
      const cfg = codeConfigs[sym];
      return `
        <div class="card" style="display:flex; flex-direction:column; justify-content:space-between; min-height:210px;">
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(138,108,52,0.35); padding-bottom:10px; margin-bottom:14px;">
              <div>
                <p class="kicker" style="margin-bottom:2px;">Indexing Fragment</p>
                <p style="font-size:14px; font-weight:600; margin:0; color:#211913;">Recovered From Dossier 0${idx + 1} · ${escapeHtml(cfg.symbolLabel)}</p>
              </div>
              ${buildArchivalSymbolSvg(sym, 34)}
            </div>
            <p style="font-size:16px; line-height:1.65; font-style:italic; color:#211913; margin:0;">
              “${escapeHtml(cfg.ruleFragmentText)}”
            </p>
          </div>
          <div class="footer" style="margin-top:18px;">
            <span>Archivist’s Rule Slip</span>
            <span>Arrange With Companion Fragments</span>
          </div>
        </div>`;
    }).join('');

    return {
      filename: 'archivist_index_rule_fragments.html',
      html: `<!doctype html><html lang="en"><head><meta charset="utf-8"/><title>Four Indexing Instruction Fragments</title><style>${SHARED_PRINT_CSS}</style></head><body><div class="grid-2">${cards}</div></body></html>`,
    };
  }

  if (section === 'book-inserts') {
    const targets = singleInsertSymbol ? [singleInsertSymbol] : SYMBOL_ORDER;
    const sheets = targets
      .map((sym) => {
        const cfg = codeConfigs[sym];
        const linesMarkup = cfg.insertLines
          .map(
            (line, idx) =>
              `<tr><td style="width:36px;color:#6B1B21;font-size:13px;vertical-align:top;padding:8px 12px 8px 0;">${idx + 1}.</td><td style="font-size:19px;line-height:1.7;color:#211913;padding:6px 0;">${escapeHtml(line)}</td></tr>`
          )
          .join('');
        return `
          <div class="sheet">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid rgba(138,108,52,0.4);padding-bottom:16px;margin-bottom:28px;">
              <div>
                <p class="kicker">The Chaptered Archive · Insert Leaf</p>
                <h1 class="title">${escapeHtml(cfg.bookTitle)}</h1>
                <p class="subtitle">${escapeHtml(cfg.editionLabel)}</p>
              </div>
              <div>${buildArchivalSymbolSvg(sym, 46)}</div>
            </div>
            <p style="text-align:center;font-size:13px;letter-spacing:0.28em;text-transform:uppercase;color:#5A4A3A;margin:0 0 24px 0;">
              PAGE ${cfg.archivePage}
            </p>
            <table style="width:100%;border-collapse:collapse;margin:0 auto 30px auto;">${linesMarkup}</table>
            <div class="footer">
              <span>Archive Reference Leaf</span>
              <span>Line Numbers Do Not Count As Words</span>
            </div>
          </div>`;
      })
      .join('');

    return {
      filename: singleInsertSymbol
        ? `archival_insert_${singleInsertSymbol}.html`
        : 'archivist_index_all_4_inserts.html',
      html: `<!doctype html><html lang="en"><head><meta charset="utf-8"/><title>Archival Book Inserts</title><style>${SHARED_PRINT_CSS}</style></head><body>${sheets}</body></html>`,
    };
  }

  // 'answer-key'
  const ruleLines = ruleOrderSymbols
    .map((sym, idx) => `<li><strong>Step ${idx + 1} (${escapeHtml(codeConfigs[sym].symbolLabel)}):</strong> ${escapeHtml(codeConfigs[sym].ruleFragmentText)}</li>`)
    .join('');

  const dossierKeys = SYMBOL_ORDER.map((sym, idx) => {
    const cfg = codeConfigs[sym];
    const resolved = resolveInsertWord(cfg.insertLines, cfg.line, cfg.word);
    return `
      <div class="card" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(138,108,52,0.35);padding-bottom:8px;margin-bottom:10px;">
          <div>
            <p class="kicker" style="margin-bottom:2px;">Dossier 0${idx + 1} · ${escapeHtml(cfg.symbolLabel)}</p>
            <p style="font-size:18px;font-weight:600;margin:0;">${escapeHtml(cfg.bookTitle)} — Coordinate: Page ${cfg.archivePage}, Line ${cfg.line}, Word ${cfg.word} → <span style="color:#6B1B21;">${escapeHtml(cfg.expectedWord)}</span></p>
          </div>
          ${buildArchivalSymbolSvg(sym, 34)}
        </div>
        <ol style="margin:8px 0 12px 18px;padding:0;font-size:13px;line-height:1.55;">
          ${cfg.riddles
            .map(
              (r, rIdx) =>
                `<li style="margin-bottom:6px;"><strong>${rIdx === 0 ? 'Page' : rIdx === 1 ? 'Line' : 'Word'} = ${r.expectedAnswer}</strong> — ${escapeHtml(r.prompt)}<br/><span style="color:#5A4A3A;font-style:italic;">Source: ${escapeHtml(r.sourceHint)}</span></li>`
            )
            .join('')}
        </ol>
        <p style="font-size:12px;background:#FBF6EA;border:1px solid rgba(138,108,52,0.3);padding:8px 10px;margin:0;">
          <strong>Insert Line ${cfg.line}:</strong> “${escapeHtml(cfg.insertLines[cfg.line - 1] || '—')}”
          &nbsp;|&nbsp; <strong>Word ${cfg.word} Verified:</strong> ${escapeHtml(resolved || 'Check coordinate!')}
        </p>
      </div>`;
  }).join('');

  return {
    filename: 'archivist_index_HOST_ANSWER_KEY.html',
    html: `<!doctype html><html lang="en"><head><meta charset="utf-8"/><title>Host-Only Answer Key — The Archivist's Index</title><style>${SHARED_PRINT_CSS}</style></head><body>
      <div class="sheet" style="page-break-after:auto;">
        <p class="kicker">Host-Only Confidential Key · Do Not Show Guests</p>
        <h1 class="title">THE ARCHIVIST’S INDEX — COMPLETE ANSWER KEY</h1>
        <p class="subtitle">Publication Order: ${escapeHtml(chronologySummary)}</p>
        <hr class="rule-hr" />
        <p class="kicker">Assembled Indexing Rule</p>
        <ol style="font-size:13px;line-height:1.6;margin:6px 0 18px 18px;padding:0;">${ruleLines}</ol>
        <p class="kicker">Four Dossiers, Twelve Riddles &amp; Final Words</p>
        ${dossierKeys}
        <div style="text-align:center;border:1.5px solid #6B1B21;background:#FBF6EA;padding:16px;margin-top:16px;">
          <p class="kicker">Stage VI — Final Arranged Instruction</p>
          <p style="font-size:24px;font-weight:600;letter-spacing:0.14em;color:#6B1B21;margin:4px 0 0 0;">${escapeHtml(finalMessageTarget)}</p>
        </div>
      </div>
    </body></html>`,
  };
}

export interface AnalogueSetupGuideData {
  mysteryTitle: string;
  victimName: string;
  isClassicPreset: boolean;
  isThreePlayerMode: boolean;
  prologueTitle: string;
  prologueBody: string;
  envelopes: Array<{
    label: string;
    cards: string[];
    cardEntries?: Array<{ text: string; bookHint?: string }>;
  }>;
  books: Array<{
    chronologyIndex: number;
    title: string;
    author: string;
    year: string;
    symbolLabel: string;
    editionNote: string;
    dossierTitle?: string;
    archivePage: number;
    archiveLine: number;
    archiveWord: number;
    digitalPage: number;
    digitalLine: number;
    digitalWord: number;
    expectedWord: string;
    insertLines: string[];
    riddles?: Array<{ prompt: string; expectedAnswer: number; sourceHint: string }>;
    ruleFragmentText?: string;
  }>;
  witnesses: Array<{
    name: string;
    origin: string;
    role: string;
    statement?: string;
    questionA?: string;
    answerA?: string;
    questionB?: string;
    answerB?: string;
    secret?: string;
    investigativeSignificance?: string;
  }>;
  evidenceItems: Array<{
    title: string;
    origin: string;
    summary: string;
  }>;
  reportSteps?: Array<{
    number: number;
    question: string;
    expectedHint: string;
  }>;
  sixWordTokens: string[];
  sixWordTargetSentence?: string;
  quizQuestions?: Array<{
    flowNumber: number;
    id: number;
    numberLabel: string;
    bookTitle: string;
    tierLabel: string;
    prompt: string;
    options: Record<'A' | 'B' | 'C' | 'D', string>;
    correctOption: 'A' | 'B' | 'C' | 'D';
    correctText: string;
  }>;
  ruleOrderSteps?: Array<{
    stepNumber: number;
    symbolLabel: string;
    ruleFragmentText: string;
  }>;
  chronologySummary?: string;
  finalCipherSentence: string;
  victimLetterTitle: string;
  victimLetterBody: string;
  mysteryExplanationTitle?: string;
  mysteryExplanationParagraphs?: string[];
  hostFinalSpeechParagraphs?: string[];
}

function splitPrologueIntoSixSlips(body: string): string[] {
  const paragraphs = body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (paragraphs.length === 6) return paragraphs;
  const sentences = body
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (sentences.length >= 6) {
    const slips: string[] = [];
    const chunkSize = Math.ceil(sentences.length / 6);
    for (let i = 0; i < 6; i++) {
      const slice = sentences.slice(i * chunkSize, (i + 1) * chunkSize);
      if (slice.length > 0) slips.push(slice.join(' '));
    }
    if (slips.length === 6) return slips;
  }
  return paragraphs.length > 0 ? paragraphs : [body];
}

export function buildAnalogueSetupGuideHtml(data: AnalogueSetupGuideData): {
  filename: string;
  html: string;
} {
  const extraCss = `
    .cut-card { background: #F7EFE0; border: 1.5px dashed #8A6C34; padding: 14px 16px; page-break-inside: avoid; }
    .tag { display: inline-block; border: 1px solid rgba(138,108,52,0.55); background: #FBF6EA; padding: 2px 7px; font-size: 9.5px; letter-spacing: 0.14em; text-transform: uppercase; color: #6B1B21; }
    .quiz-item { border: 1px solid rgba(138,108,52,0.42); background: #FBF6EA; padding: 11px 13px; margin-bottom: 10px; page-break-inside: avoid; }
  `;

  const prologueSlips = splitPrologueIntoSixSlips(data.prologueBody);
  const prologueSlipsHtml = prologueSlips
    .map(
      (slip, idx) => `
      <div class="cut-card" style="margin-bottom:10px;">
        <p class="kicker" style="margin-bottom:4px;">Prologue Fragment ${idx + 1} of ${prologueSlips.length} · Cut Along Dashed Line</p>
        <p style="font-size:12px;line-height:1.55;margin:0;color:#211913;">${escapeHtml(slip)}</p>
      </div>`
    )
    .join('');

  const bookWrapTagsHtml = data.books
    .map(
      (b) => `
      <div class="cut-card">
        <p class="kicker" style="margin-bottom:3px;">Wrapped Book Tag · Publication #${b.chronologyIndex} (${escapeHtml(b.year)})</p>
        <p style="font-size:15px;font-weight:600;margin:0 0 3px 0;">${escapeHtml(b.title)}</p>
        <p style="font-size:11.5px;color:#5A4A3A;margin:0 0 6px 0;">${escapeHtml(b.author)} · Emblem: ${escapeHtml(b.symbolLabel)}</p>
        <p style="font-size:10.5px;margin:0;color:#6B1B21;">Tuck Chapter IV Insert (Page ${b.archivePage}) inside before wrapping.</p>
      </div>`
    )
    .join('');

  const envelopeSummaryHtml = data.envelopes
    .map(
      (env) => `
      <div class="card" style="margin-bottom:10px;padding:14px 16px;">
        <p class="kicker" style="margin-bottom:5px;">${escapeHtml(env.label)} — Stuffing Checklist</p>
        <ul style="margin:0;padding-left:18px;font-size:11.5px;line-height:1.5;">
          ${(env.cardEntries && env.cardEntries.length > 0
            ? env.cardEntries.map(
                (entry) =>
                  `<li>${escapeHtml(entry.text)}${
                    entry.bookHint ? ` <span style="color:#6B1B21;font-style:italic;">[${escapeHtml(entry.bookHint)}]</span>` : ''
                  }</li>`
              )
            : env.cards.map((c) => `<li>${escapeHtml(c)}</li>`)
          ).join('')}
        </ul>
      </div>`
    )
    .join('');

  const cuttableClueCardsHtml = data.envelopes
    .flatMap((env) => {
      const items =
        env.cardEntries && env.cardEntries.length > 0
          ? env.cardEntries
          : env.cards.map((text) => ({ text, bookHint: undefined }));
      return items.map(
        (item, cIdx) => `
        <div class="cut-card" style="display:flex;flex-direction:column;justify-content:space-between;min-height:124px;">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(138,108,52,0.3);padding-bottom:6px;margin-bottom:8px;">
              <span class="kicker" style="margin:0;">${escapeHtml(env.label)} · Card ${cIdx + 1}</span>
              ${item.bookHint ? `<span class="tag">${escapeHtml(item.bookHint)}</span>` : ''}
            </div>
            <p style="font-size:12.5px;line-height:1.55;margin:0;color:#211913;">${escapeHtml(item.text)}</p>
          </div>
          <p style="font-size:9px;letter-spacing:0.14em;text-transform:uppercase;color:#5A4A3A;margin:10px 0 0 0;">
            Place inside ${escapeHtml(env.label)} · Cut on dashed border
          </p>
        </div>`
      );
    })
    .join('');

  const evidencePropLabelsHtml = data.evidenceItems
    .map(
      (ev) => `
      <div class="cut-card">
        <p class="kicker" style="margin-bottom:3px;">${escapeHtml(ev.origin)} · Physical Table Prop Label</p>
        <p style="font-size:15px;font-weight:600;margin:0 0 5px 0;color:#211913;">${escapeHtml(ev.title)}</p>
        <p style="font-size:11.5px;line-height:1.5;margin:0;color:#3E3228;">${escapeHtml(ev.summary)}</p>
      </div>`
    )
    .join('');

  const witnessCardsHtml = data.witnesses
    .map(
      (w) => `
      <div class="cut-card" style="margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid rgba(138,108,52,0.35);padding-bottom:6px;margin-bottom:8px;">
          <div>
            <p class="kicker" style="margin-bottom:2px;">${escapeHtml(w.role)} · ${escapeHtml(w.origin)}</p>
            <p style="font-size:17px;font-weight:600;margin:0;color:#211913;">${escapeHtml(w.name)}</p>
          </div>
          <span class="tag">Witness Folder / Table Placard</span>
        </div>
        ${w.statement ? `<p style="font-size:12px;line-height:1.55;margin:0 0 8px 0;"><strong>Opening Statement (Read Aloud / Print Inside Folder):</strong> “${escapeHtml(w.statement)}”</p>` : ''}
        ${
          w.questionA || w.answerA
            ? `<div style="background:#FBF6EA;border:1px solid rgba(138,108,52,0.3);padding:8px 10px;margin-bottom:6px;font-size:11.5px;line-height:1.5;">
                ${w.questionA ? `<p style="margin:0 0 3px 0;"><strong>Question A:</strong> ${escapeHtml(w.questionA)}</p>` : ''}
                ${w.answerA ? `<p style="margin:0;color:#211913;"><strong>Host Answer A:</strong> ${escapeHtml(w.answerA)}</p>` : ''}
              </div>`
            : ''
        }
        ${
          w.questionB || w.answerB
            ? `<div style="background:#FBF6EA;border:1px solid rgba(138,108,52,0.3);padding:8px 10px;margin-bottom:6px;font-size:11.5px;line-height:1.5;">
                ${w.questionB ? `<p style="margin:0 0 3px 0;"><strong>Question B:</strong> ${escapeHtml(w.questionB)}</p>` : ''}
                ${w.answerB ? `<p style="margin:0;color:#211913;"><strong>Host Answer B:</strong> ${escapeHtml(w.answerB)}</p>` : ''}
              </div>`
            : ''
        }
        ${
          w.secret || w.investigativeSignificance
            ? `<p style="font-size:11px;line-height:1.5;margin:4px 0 0 0;color:#6B1B21;">
                ${w.secret ? `<strong>Host-Only Secret:</strong> ${escapeHtml(w.secret)}` : ''}
                ${w.investigativeSignificance ? ` <span style="color:#5A4A3A;">(${escapeHtml(w.investigativeSignificance)})</span>` : ''}
              </p>`
            : ''
        }
      </div>`
    )
    .join('');

  const reportStepsHtml =
    data.reportSteps && data.reportSteps.length > 0
      ? `
      <div class="card" style="margin-top:12px;">
        <p class="kicker" style="margin-bottom:6px;">Chapter II · Printed Investigators’ Report Questions &amp; Host Key</p>
        <ol style="margin:0;padding-left:18px;font-size:11.5px;line-height:1.55;">
          ${data.reportSteps
            .map(
              (s) =>
                `<li style="margin-bottom:5px;"><strong>${escapeHtml(s.question)}</strong><br/><span style="color:#5A4A3A;">Host Key: ${escapeHtml(s.expectedHint)}</span></li>`
            )
            .join('')}
        </ol>
      </div>`
      : '';

  const sixWordSlipsHtml =
    data.sixWordTokens.length > 0
      ? `
      <div class="grid-2" style="margin-top:10px;">
        ${data.sixWordTokens
          .map(
            (w, idx) => `
          <div class="cut-card" style="text-align:center;padding:18px 14px;">
            <p class="kicker" style="margin-bottom:6px;">Chapter III · Seal Inside Envelope ${idx + 1}</p>
            <p style="font-size:24px;font-weight:700;letter-spacing:0.14em;margin:4px 0;color:#211913;">${escapeHtml(w.toUpperCase())}</p>
            <p style="font-size:10px;color:#5A4A3A;margin:4px 0 0 0;">Cut &amp; fold into Envelope ${idx + 1}</p>
          </div>`
          )
          .join('')}
      </div>
      ${
        data.sixWordTargetSentence
          ? `<p style="font-size:12px;background:#FBF6EA;border:1px solid rgba(138,108,52,0.4);padding:8px 12px;margin-top:12px;"><strong>Target Assembled Six-Word Message (Host Solution):</strong> <span style="color:#6B1B21;font-weight:700;">${escapeHtml(data.sixWordTargetSentence)}</span></p>`
          : ''
      }`
      : '<p style="font-size:12px;color:#5A4A3A;">Configure your 6 words privately in Chapter III Host Desk, then seal one word inside each of the 6 envelopes.</p>';

  const quizQuestionsHtml =
    data.quizQuestions && data.quizQuestions.length > 0
      ? data.quizQuestions
          .map(
            (q) => `
        <div class="quiz-item">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span class="kicker" style="margin:0;">Ask #${String(q.flowNumber).padStart(2, '0')} (${escapeHtml(q.numberLabel)}) · ${escapeHtml(q.bookTitle)}</span>
            <span class="tag">${escapeHtml(q.tierLabel)}</span>
          </div>
          <p style="font-size:13px;font-weight:600;margin:0 0 6px 0;color:#211913;">${escapeHtml(q.prompt)}</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;font-size:11.5px;margin-bottom:6px;">
            <div><strong>A:</strong> ${escapeHtml(q.options.A)}</div>
            <div><strong>B:</strong> ${escapeHtml(q.options.B)}</div>
            <div><strong>C:</strong> ${escapeHtml(q.options.C)}</div>
            <div><strong>D:</strong> ${escapeHtml(q.options.D)}</div>
          </div>
          <p style="font-size:11.5px;margin:0;color:#6B1B21;"><strong>Correct Answer:</strong> ${q.correctOption} — ${escapeHtml(q.correctText)}</p>
        </div>`
          )
          .join('')
      : '<p style="font-size:12px;color:#5A4A3A;">Quiz sequence unavailable.</p>';

  const booksHtml = data.books
    .map(
      (b) => `
      <div class="card" style="margin-bottom:14px;">
        <p class="kicker">Book #${b.chronologyIndex} in Publication Order · ${escapeHtml(b.year)} · ${escapeHtml(b.symbolLabel)}${b.dossierTitle ? ` · ${escapeHtml(b.dossierTitle)}` : ''}</p>
        <p style="font-size:17px;font-weight:600;margin:4px 0 2px 0;">${escapeHtml(b.title)} — ${escapeHtml(b.author)}</p>
        <p style="font-size:11px;font-style:italic;color:#5A4A3A;margin:0 0 8px 0;">${escapeHtml(b.editionNote)}</p>
        <p style="font-size:12px;margin:0 0 8px 0;">
          <strong>Physical Book / Archival Insert Code:</strong> Page ${b.archivePage} · Line ${b.archiveLine} · Word ${b.archiveWord}
          &nbsp;|&nbsp; <strong>Digital Codex Code:</strong> Page ${b.digitalPage} · Line ${b.digitalLine} · Word ${b.digitalWord}
          &nbsp;→&nbsp; <strong style="color:#6B1B21;">${escapeHtml(b.expectedWord)}</strong>
        </p>
        ${
          b.riddles && b.riddles.length > 0
            ? `<ol style="margin:0 0 8px 18px;padding:0;font-size:11.5px;line-height:1.5;">
                ${b.riddles
                  .map(
                    (r, rIdx) =>
                      `<li><strong>${rIdx === 0 ? 'Page' : rIdx === 1 ? 'Line' : 'Word'} = ${r.expectedAnswer}:</strong> ${escapeHtml(r.prompt)} <span style="color:#5A4A3A;font-style:italic;">(${escapeHtml(r.sourceHint)})</span></li>`
                  )
                  .join('')}
              </ol>`
            : ''
        }
        ${
          b.ruleFragmentText
            ? `<p style="font-size:11.5px;margin:0 0 8px 0;color:#6B1B21;"><strong>Indexing Rule Slip:</strong> “${escapeHtml(b.ruleFragmentText)}”</p>`
            : ''
        }
        <div class="cut-card" style="background:#FBF6EA;padding:10px 12px;font-size:12px;line-height:1.55;">
          <p class="kicker" style="margin-bottom:4px;">Cuttable Archival Insert · Tuck Inside Physical Book at Page ${b.archivePage}</p>
          <ol style="margin:4px 0 0 18px;padding:0;">
            ${b.insertLines.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
          </ol>
        </div>
      </div>`
    )
    .join('');

  const ruleOrderHtml =
    data.ruleOrderSteps && data.ruleOrderSteps.length > 0
      ? `
      <div class="card" style="margin-bottom:14px;">
        <p class="kicker" style="margin-bottom:5px;">Chapter IV · Correct Assembled Indexing Rule Order</p>
        <ol style="margin:0;padding-left:18px;font-size:12px;line-height:1.55;">
          ${data.ruleOrderSteps
            .map(
              (r) =>
                `<li><strong>Step ${r.stepNumber} (${escapeHtml(r.symbolLabel)}):</strong> ${escapeHtml(r.ruleFragmentText)}</li>`
            )
            .join('')}
        </ol>
      </div>`
      : '';

  const solutionClosingHtml =
    (data.mysteryExplanationParagraphs && data.mysteryExplanationParagraphs.length > 0) ||
    (data.hostFinalSpeechParagraphs && data.hostFinalSpeechParagraphs.length > 0)
      ? `
      <div class="sheet" style="page-break-after:auto;">
        ${
          data.mysteryExplanationParagraphs && data.mysteryExplanationParagraphs.length > 0
            ? `<p class="kicker">Host Finale Reference · Mystery Resolution</p>
               <h2 class="title" style="font-size:21px;margin-bottom:8px;">${escapeHtml(data.mysteryExplanationTitle || 'The Mystery Resolved')}</h2>
               ${data.mysteryExplanationParagraphs
                 .map((p) => `<p style="font-size:12.5px;line-height:1.6;margin:0 0 8px 0;">${escapeHtml(p)}</p>`)
                 .join('')}
               <hr class="rule-hr" />`
            : ''
        }
        ${
          data.hostFinalSpeechParagraphs && data.hostFinalSpeechParagraphs.length > 0
            ? `<p class="kicker">Host Closing Speech (Read Aloud After Epilogue)</p>
               ${data.hostFinalSpeechParagraphs
                 .map((p) => `<p style="font-size:12.5px;line-height:1.6;margin:0 0 8px 0;font-style:italic;">${escapeHtml(p)}</p>`)
                 .join('')}`
            : ''
        }
      </div>`
      : '';

  return {
    filename: 'chaptered_archive_REAL_LIFE_START_KIT.html',
    html: `<!doctype html><html lang="en"><head><meta charset="utf-8"/><title>Real-Life Host Start Kit — ${escapeHtml(data.mysteryTitle)}</title><style>${SHARED_PRINT_CSS}${extraCss}</style></head><body>
      <div class="sheet">
        <p class="kicker">Host-Only Complete Real-Life Game Kit · Do Not Show Guests Before Play</p>
        <h1 class="title">COMPLETE ANALOGUE HOST &amp; QUIZ KIT</h1>
        <p class="subtitle">${escapeHtml(data.mysteryTitle)} · Victim: ${escapeHtml(data.victimName)} (${data.isClassicPreset ? 'Classic Four-Story Preset' : 'Custom 8-Story Selection'})</p>
        <hr class="rule-hr" />

        <p class="kicker">1. Prologue — 6 Cuttable Opening Report Fragments (${escapeHtml(data.prologueTitle)})</p>
        <p style="font-size:12px;line-height:1.5;margin:4px 0 8px 0;">Cut along the dashed lines and mix the 6 paper slips on the table so guests piece the opening report together before Chapter I.</p>
        <div class="grid-2">${prologueSlipsHtml}</div>

        <hr class="rule-hr" />
        <p class="kicker">2. The 4 Physical Books to Acquire, Tag &amp; Wrap</p>
        <div class="grid-2" style="margin-top:8px;">${bookWrapTagsHtml}</div>
      </div>

      <div class="sheet">
        <p class="kicker">3. Chapter I — Envelope Stuffing Reference (${data.isThreePlayerMode ? '3 Envelopes · 12 Cards' : '6 Envelopes · 24 Cards'})</p>
        <p style="font-size:12px;line-height:1.5;margin:4px 0 10px 0;">Prepare ${data.isThreePlayerMode ? '3' : '6'} numbered physical envelopes. Place 1 clue card per book inside each envelope using the cuttable cards on the next pages.</p>
        <div class="grid-2">${envelopeSummaryHtml}</div>
      </div>

      <div class="sheet">
        <p class="kicker">3B. Chapter I — Printable Cuttable Clue Cards (${data.isThreePlayerMode ? '12 Cards' : '24 Cards'})</p>
        <p style="font-size:12px;line-height:1.5;margin:4px 0 10px 0;">Cut out each card along the dashed border and place it into its matching numbered envelope.</p>
        <div class="grid-2">${cuttableClueCardsHtml}</div>
      </div>

      <div class="sheet">
        <p class="kicker">4. Chapter II — 6 Cuttable Physical Evidence Prop Labels &amp; Extraordinary Card</p>
        <p style="font-size:12px;line-height:1.5;margin:4px 0 10px 0;">Arrange the 6 physical props on the table beside these cuttable exhibit labels, plus 1 blank Extraordinary Question card.</p>
        <div class="grid-2">${evidencePropLabelsHtml}</div>
        <div class="cut-card" style="margin-top:12px;">
          <p class="kicker" style="margin-bottom:3px;">Extraordinary Question Card · Table Prop</p>
          <p style="font-size:12px;margin:0;color:#211913;">After questioning all 6 witnesses, investigators select ONE witness and ask one Extraordinary Question. Host answers verbally in character from that witness’s Host-Only Secret below.</p>
        </div>
        ${reportStepsHtml}
      </div>

      <div class="sheet">
        <p class="kicker">5. Chapter II — Printable Witness Statement Folders &amp; Host Interrogation Key</p>
        <p style="font-size:12px;line-height:1.5;margin:4px 0 10px 0;">Place the 6 Witness Name Cards / Statement Folders on the table. Keep the Host Answer A, Answer B, and Confidential Secret notes behind your Host screen.</p>
        ${witnessCardsHtml}
      </div>

      <div class="sheet">
        <p class="kicker">6. Chapter III — 6 Cuttable Sealed Word Slips</p>
        <p style="font-size:12px;line-height:1.5;margin:4px 0 8px 0;">Cut these 6 word slips, seal each in its numbered envelope (1–6), and hand 1 envelope to each investigator once they answer 2 quiz questions correctly.</p>
        ${sixWordSlipsHtml}
      </div>

      <div class="sheet">
        <p class="kicker">6B. Chapter III — Ordered Quiz Questions &amp; Answer Key (Exact Ask Order)</p>
        <p style="font-size:12px;line-height:1.5;margin:4px 0 10px 0;">Ask questions in this exact sequence (#01 upward). Level 1 questions come first, followed by Deep Investigation questions.</p>
        ${quizQuestionsHtml}
      </div>

      <div class="sheet">
        <p class="kicker">7. Chapter IV — Physical Books, Exact Book Codes, Riddles &amp; Cuttable Inserts</p>
        ${data.chronologySummary ? `<p style="font-size:12px;margin:4px 0 10px 0;"><strong>Publication Chronology:</strong> ${escapeHtml(data.chronologySummary)}</p>` : ''}
        ${ruleOrderHtml}
        ${booksHtml}
      </div>

      <div class="sheet" style="${solutionClosingHtml ? '' : 'page-break-after:auto;'}">
        <div style="border:2px solid #6B1B21;background:#FBF6EA;padding:18px 20px;">
          <p class="kicker">8. Finale &amp; Epilogue — Physical Clock Hiding Spot &amp; Cuttable Final Letter</p>
          <p style="font-size:18px;font-weight:700;letter-spacing:0.14em;color:#6B1B21;margin:4px 0 8px 0;">FINAL CIPHER TARGET: ${escapeHtml(data.finalCipherSentence)}</p>
          <p style="font-size:12.5px;line-height:1.55;margin:0 0 12px 0;">Place a visible physical clock in the room before guests arrive. Cut and wax-seal the letter below inside an envelope and <strong>hide it behind the clock</strong>. Keep Investigator Certificates and goodie bags ready for after the Epilogue.</p>
          <div class="cut-card" style="background:#ffffff;padding:16px 18px;">
            <p class="kicker" style="margin-bottom:6px;">Cut &amp; Seal Inside Hidden Envelope Behind the Clock · ${escapeHtml(data.victimLetterTitle)}</p>
            <p style="font-size:12px;line-height:1.6;white-space:pre-line;margin:0;color:#211913;">${escapeHtml(data.victimLetterBody)}</p>
          </div>
        </div>
      </div>
      ${solutionClosingHtml}
    </body></html>`,
  };
}

export function triggerDownloadHtml(filename: string, html: string) {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
