import witnessSherlockImg from '../assets/images/witness_sherlock_holmes_1796721321469.jpg';
import witnessIreneImg from '../assets/images/witness_irene_adler_1796721320152.jpg';
import witnessElizabethImg from '../assets/images/witness_elizabeth_bennet_1796721321234.jpg';
import witnessDarcyImg from '../assets/images/witness_mr_darcy_1796721321630.jpg';
import witnessDartagnanImg from '../assets/images/witness_dartagnan_1796721323991.jpg';
import witnessHookImg from '../assets/images/witness_captain_hook_1796721324384.jpg';
import witnessPeterPanImg from '../assets/images/witness_peter_pan_1796813640682.jpg';
import witnessWendyDarlingImg from '../assets/images/witness_wendy_darling_1796813640848.jpg';
import witnessAliceLiddellImg from '../assets/images/witness_alice_liddell_1796813641747.jpg';
import witnessJulietCapuletImg from '../assets/images/witness_juliet_capulet_1796813642256.jpg';
import witnessDrWatsonImg from '../assets/images/witness_dr_john_watson_1796813642611.jpg';
import witnessMiladyDeWinterImg from '../assets/images/witness_milady_de_winter_1796813642690.jpg';
import witnessQueenOfHeartsImg from '../assets/images/witness_queen_of_hearts.jpg';
import witnessNickCarrawayImg from '../assets/images/witness_nick_carraway.jpg';
import witnessFriarLaurenceImg from '../assets/images/witness_friar_laurence.jpg';
import witnessVictorFrankensteinImg from '../assets/images/witness_victor_frankenstein.jpg';
import witnessMarySutherlandImg from '../assets/images/witness_mary_sutherland.jpg';
import witnessHelenStonerImg from '../assets/images/witness_helen_stoner.jpg';
import witnessInspectorLestradeImg from '../assets/images/witness_inspector_lestrade.jpg';
import witnessJaneBennetImg from '../assets/images/witness_jane_bennet.jpg';
import witnessLydiaBennetImg from '../assets/images/witness_lydia_bennet.jpg';
import witnessGeorgeWickhamImg from '../assets/images/witness_george_wickham.jpg';
import witnessLadyCatherineImg from '../assets/images/witness_lady_catherine.jpg';
import witnessConstanceBonacieuxImg from '../assets/images/witness_constance_bonacieux.jpg';
import witnessAthosImg from '../assets/images/witness_athos.jpg';
import witnessPorthosImg from '../assets/images/witness_porthos.jpg';
import witnessAramisImg from '../assets/images/witness_aramis.jpg';
import witnessTinkerBellImg from '../assets/images/witness_tinker_bell.jpg';
import witnessSmeeImg from '../assets/images/witness_smee.jpg';
import witnessTigerLilyImg from '../assets/images/witness_tiger_lily.jpg';

interface PortraitPlateSpec {
  name: string;
  bgTop: string;
  bgBottom: string;
  accent: string;
  gender: 'male' | 'female' | 'youth';
  attire: 'tailcoat' | 'cape' | 'musketeer' | 'gown' | 'bonnet' | 'pirate' | 'fairy' | 'regalia';
  prop:
    | 'stethoscope'
    | 'locket'
    | 'bell-rope'
    | 'lantern'
    | 'letter'
    | 'fan'
    | 'card'
    | 'brooch'
    | 'goblet'
    | 'plume'
    | 'rosary'
    | 'phial'
    | 'diamond'
    | 'panpipes'
    | 'thimble'
    | 'wand'
    | 'spyglass'
    | 'feather';
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildPropSvg(prop: PortraitPlateSpec['prop']): string {
  switch (prop) {
    case 'stethoscope':
      return `<path d="M188 265C188 282 204 290 218 280C228 273 230 256 226 244" stroke="#D5B87A" stroke-width="2.2" fill="none"/><circle cx="226" cy="242" r="5" fill="#C9A86A"/><rect x="172" y="274" width="28" height="20" rx="3" fill="#2A1D15" stroke="#C9A86A" stroke-width="1.3"/>`;
    case 'locket':
      return `<ellipse cx="150" cy="222" rx="9" ry="11" fill="#C9A86A" fill-opacity="0.28" stroke="#E5C887" stroke-width="1.5"/><path d="M132 184Q150 214 168 184" stroke="#C9A86A" stroke-width="1.2" fill="none"/>`;
    case 'bell-rope':
      return `<path d="M238 60V250" stroke="#A64D4D" stroke-width="3" stroke-dasharray="4 3"/><path d="M233 250C233 262 243 262 243 250Z" fill="#C9A86A"/>`;
    case 'lantern':
      return `<rect x="218" y="218" width="22" height="30" rx="2" fill="#241C14" stroke="#C9A86A" stroke-width="1.4"/><circle cx="229" cy="233" r="6" fill="#F2CF7A" fill-opacity="0.72"/><path d="M222 218L229 208L236 218" stroke="#C9A86A" stroke-width="1.4" fill="none"/>`;
    case 'letter':
      return `<rect x="186" y="252" width="44" height="28" transform="rotate(-8 186 252)" fill="#EBDDC0" stroke="#8C6D37" stroke-width="1.2"/><circle cx="209" cy="264" r="4.5" fill="#8B2428"/>`;
    case 'fan':
      return `<path d="M202 276L176 236A34 34 0 0 1 232 240Z" fill="#C9A86A" fill-opacity="0.24" stroke="#DFCA9B" stroke-width="1.3"/>`;
    case 'card':
      return `<rect x="195" y="246" width="28" height="38" rx="2" transform="rotate(9 195 246)" fill="#EDE2CA" stroke="#8A6C34" stroke-width="1.2"/><path d="M207 262L211 268L207 274L203 268Z" fill="#8B1E24"/>`;
    case 'brooch':
      return `<ellipse cx="150" cy="202" rx="10" ry="13" fill="#7D2429" stroke="#E5C887" stroke-width="1.8"/><circle cx="150" cy="200" r="4" fill="#F2E4C4" fill-opacity="0.65"/>`;
    case 'goblet':
      return `<path d="M214 236H238L232 256H220Z" fill="#C9A86A" fill-opacity="0.32" stroke="#DFCA9B" stroke-width="1.4"/><path d="M226 256V276M217 276H235" stroke="#DFCA9B" stroke-width="1.5"/>`;
    case 'plume':
      return `<path d="M188 104C212 86 236 90 248 110C226 112 204 114 188 104Z" fill="#EFE3C8" fill-opacity="0.72" stroke="#C9A86A" stroke-width="1.1"/>`;
    case 'rosary':
      return `<path d="M138 190Q150 228 162 190" stroke="#D8BC81" stroke-width="1.5" stroke-dasharray="2 3" fill="none"/><path d="M150 218V232M145 223H155" stroke="#E5C887" stroke-width="1.5"/>`;
    case 'phial':
      return `<rect x="218" y="244" width="16" height="28" rx="4" fill="#1F5C43" fill-opacity="0.65" stroke="#C9A86A" stroke-width="1.3"/><rect x="222" y="236" width="8" height="8" fill="#8C6D37"/>`;
    case 'diamond':
      return `<path d="M150 198L158 206L150 216L142 206Z" fill="#E8F0F5" stroke="#DFCA9B" stroke-width="1.4"/>`;
    case 'panpipes':
      return `<g transform="translate(198,242) rotate(-10)"><rect x="0" y="0" width="5" height="34" fill="#C9A86A"/><rect x="7" y="4" width="5" height="30" fill="#DFCA9B"/><rect x="14" y="8" width="5" height="26" fill="#C9A86A"/><rect x="21" y="12" width="5" height="22" fill="#A88749"/></g>`;
    case 'thimble':
      return `<path d="M214 256L217 238H229L232 256Z" fill="#DFCA9B" stroke="#8A6C34" stroke-width="1.2"/><circle cx="78" cy="92" r="2.5" fill="#F6E6AC"/><path d="M78 82V102M68 92H88" stroke="#F6E6AC" stroke-width="1.1"/>`;
    case 'wand':
      return `<path d="M196 268L238 216" stroke="#DFCA9B" stroke-width="1.8"/><path d="M238 204V228M226 216H250" stroke="#F8E7A2" stroke-width="1.4"/><circle cx="238" cy="216" r="14" fill="#F8E7A2" fill-opacity="0.16"/>`;
    case 'spyglass':
      return `<g transform="translate(192,258) rotate(-22)"><rect x="0" y="0" width="44" height="10" rx="2" fill="#8A6C34" stroke="#DFCA9B" stroke-width="1.2"/><rect x="38" y="-1" width="10" height="12" rx="1" fill="#C9A86A"/></g>`;
    case 'feather':
      return `<path d="M174 88C184 62 198 54 206 58C198 76 188 92 174 102Z" fill="#DFCA9B" fill-opacity="0.82" stroke="#8A6C34" stroke-width="1"/>`;
  }
}

function buildArchivalPortraitPlateSvg(spec: PortraitPlateSpec): string {
  const isFemale = spec.gender === 'female';
  const headPath = isFemale
    ? `<ellipse cx="150" cy="126" rx="28" ry="34" fill="#2A2018" stroke="#C9A86A" stroke-opacity="0.45" stroke-width="1.2"/>
       <path d="M116 132C116 92 134 80 150 80C166 80 184 92 184 132C176 116 164 106 150 106C136 106 124 116 116 132Z" fill="#1C140F"/>
       <circle cx="150" cy="84" r="14" fill="#1C140F"/>`
    : `<ellipse cx="150" cy="124" rx="27" ry="34" fill="#2A2018" stroke="#C9A86A" stroke-opacity="0.45" stroke-width="1.2"/>
       <path d="M121 122C120 92 134 82 150 82C166 82 180 92 179 122C172 104 162 98 150 98C138 98 128 104 121 122Z" fill="#1B130E"/>`;

  const torsoPath =
    spec.attire === 'musketeer'
      ? `<path d="M76 312C82 238 104 206 134 196L150 214L166 196C196 206 218 238 224 312Z" fill="#183246" stroke="#C9A86A" stroke-opacity="0.55" stroke-width="1.3"/>
         <path d="M150 220V272M132 246H168" stroke="#C9A86A" stroke-width="5" stroke-opacity="0.82"/>`
      : spec.attire === 'gown' || spec.attire === 'bonnet' || spec.attire === 'regalia'
        ? `<path d="M84 312C90 242 108 206 134 196L150 218L166 196C192 206 210 242 216 312Z" fill="#24191D" stroke="#C9A86A" stroke-opacity="0.55" stroke-width="1.3"/>
           <path d="M126 196Q150 232 174 196" fill="none" stroke="#EDE3CE" stroke-opacity="0.7" stroke-width="2"/>`
        : spec.attire === 'fairy'
          ? `<path d="M96 312C102 244 118 208 136 198L150 214L164 198C182 208 198 244 204 312Z" fill="#17382C" stroke="#DFCA9B" stroke-width="1.3"/>
             <path d="M120 216C74 182 64 132 88 126C106 146 116 184 126 206Z" fill="#DFCA9B" fill-opacity="0.16" stroke="#DFCA9B" stroke-opacity="0.6" stroke-width="1"/>
             <path d="M180 216C226 182 236 132 212 126C194 146 184 184 174 206Z" fill="#DFCA9B" fill-opacity="0.16" stroke="#DFCA9B" stroke-opacity="0.6" stroke-width="1"/>`
          : `<path d="M74 312C82 236 104 204 134 194L150 220L166 194C196 204 218 236 226 312Z" fill="#1E1C19" stroke="#C9A86A" stroke-opacity="0.55" stroke-width="1.3"/>
             <path d="M138 194L150 228L162 194Z" fill="#EAE0CA" fill-opacity="0.88"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="300" height="400">
    <defs>
      <radialGradient id="glow" cx="50%" cy="38%" r="58%">
        <stop offset="0%" stop-color="#D9AE62" stop-opacity="0.28"/>
        <stop offset="55%" stop-color="${spec.bgTop}" stop-opacity="0.92"/>
        <stop offset="100%" stop-color="${spec.bgBottom}" stop-opacity="1"/>
      </radialGradient>
      <linearGradient id="frame" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#DFCA9B"/>
        <stop offset="50%" stop-color="#8A6C34"/>
        <stop offset="100%" stop-color="#C9A86A"/>
      </linearGradient>
    </defs>
    <rect width="300" height="400" fill="${spec.bgBottom}"/>
    <rect x="8" y="8" width="284" height="384" fill="url(#glow)" stroke="url(#frame)" stroke-width="2.5"/>
    <rect x="15" y="15" width="270" height="370" fill="none" stroke="#C9A86A" stroke-opacity="0.35" stroke-width="1"/>
    <!-- Library bookshelf silhouette backdrop -->
    <g opacity="0.22" fill="#0A0806" stroke="#C9A86A" stroke-opacity="0.35" stroke-width="0.6">
      <rect x="24" y="34" width="18" height="82"/><rect x="44" y="40" width="14" height="76"/><rect x="60" y="32" width="20" height="84"/>
      <rect x="220" y="36" width="16" height="80"/><rect x="238" y="30" width="20" height="86"/><rect x="260" y="42" width="16" height="74"/>
      <line x1="20" y1="118" x2="280" y2="118" stroke-width="2"/>
    </g>
    <!-- Archival cameo oval aura -->
    <ellipse cx="150" cy="182" rx="98" ry="126" fill="${spec.accent}" fill-opacity="0.14" stroke="#C9A86A" stroke-opacity="0.48" stroke-width="1.2"/>
    <!-- Candle flame -->
    <g transform="translate(46,246)">
      <ellipse cx="8" cy="0" rx="14" ry="20" fill="#F2CF7A" fill-opacity="0.18"/>
      <path d="M8 -10C12 -2 12 4 8 6C4 4 4 -2 8 -10Z" fill="#F7D988"/>
      <rect x="4" y="8" width="8" height="34" fill="#EDE0C2"/>
      <path d="M0 44H16" stroke="#C9A86A" stroke-width="2"/>
    </g>
    <!-- Neck & Bust -->
    <rect x="139" y="154" width="22" height="44" fill="#2A2018"/>
    ${torsoPath}
    ${headPath}
    ${buildPropSvg(spec.prop)}
    <!-- Engraved brass plate -->
    <rect x="34" y="330" width="232" height="38" fill="#0B1611" stroke="#C9A86A" stroke-width="1.2"/>
    <text x="150" y="354" text-anchor="middle" fill="#F2E4C4" font-family="Georgia, serif" font-size="13.5" letter-spacing="1.4">${escapeXml(spec.name.toUpperCase())}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const ARCHIVAL_PLATE_SPECS: Record<string, PortraitPlateSpec> = {
  // Sherlock Holmes (remaining 4)
  'dr-john-watson': {
    name: 'Dr John Watson',
    bgTop: '#242A2D',
    bgBottom: '#0B1113',
    accent: '#4C5B63',
    gender: 'male',
    attire: 'tailcoat',
    prop: 'stethoscope',
  },
  'mary-sutherland': {
    name: 'Mary Sutherland',
    bgTop: '#2D262B',
    bgBottom: '#120E10',
    accent: '#6E5560',
    gender: 'female',
    attire: 'gown',
    prop: 'locket',
  },
  'helen-stoner': {
    name: 'Helen Stoner',
    bgTop: '#29272E',
    bgBottom: '#0F0E13',
    accent: '#595266',
    gender: 'female',
    attire: 'gown',
    prop: 'bell-rope',
  },
  'inspector-lestrade': {
    name: 'Inspector Lestrade',
    bgTop: '#22282B',
    bgBottom: '#0A0E10',
    accent: '#42525C',
    gender: 'male',
    attire: 'cape',
    prop: 'lantern',
  },
  // Pride and Prejudice (remaining 4)
  'jane-bennet': {
    name: 'Jane Bennet',
    bgTop: '#233029',
    bgBottom: '#0C1410',
    accent: '#527862',
    gender: 'female',
    attire: 'gown',
    prop: 'letter',
  },
  'lydia-bennet': {
    name: 'Lydia Bennet',
    bgTop: '#33252A',
    bgBottom: '#130C0F',
    accent: '#7A4C5B',
    gender: 'female',
    attire: 'bonnet',
    prop: 'fan',
  },
  'george-wickham': {
    name: 'George Wickham',
    bgTop: '#352222',
    bgBottom: '#130B0B',
    accent: '#7D3B3B',
    gender: 'male',
    attire: 'tailcoat',
    prop: 'card',
  },
  'lady-catherine-de-bourgh': {
    name: 'Lady Catherine',
    bgTop: '#2A2433',
    bgBottom: '#0F0C14',
    accent: '#63517A',
    gender: 'female',
    attire: 'regalia',
    prop: 'brooch',
  },
  // The Three Musketeers (remaining 5)
  athos: {
    name: 'Athos',
    bgTop: '#1E2836',
    bgBottom: '#0A0F16',
    accent: '#395170',
    gender: 'male',
    attire: 'musketeer',
    prop: 'goblet',
  },
  porthos: {
    name: 'Porthos',
    bgTop: '#222D3D',
    bgBottom: '#0B1018',
    accent: '#465F82',
    gender: 'male',
    attire: 'musketeer',
    prop: 'plume',
  },
  aramis: {
    name: 'Aramis',
    bgTop: '#202636',
    bgBottom: '#0A0D16',
    accent: '#424E70',
    gender: 'male',
    attire: 'musketeer',
    prop: 'rosary',
  },
  'milady-de-winter': {
    name: 'Milady de Winter',
    bgTop: '#331E26',
    bgBottom: '#120A0E',
    accent: '#78354B',
    gender: 'female',
    attire: 'gown',
    prop: 'phial',
  },
  'constance-bonacieux': {
    name: 'Constance Bonacieux',
    bgTop: '#242A38',
    bgBottom: '#0C1018',
    accent: '#4E5D80',
    gender: 'female',
    attire: 'bonnet',
    prop: 'diamond',
  },
  // Peter Pan and Wendy (remaining 5)
  'peter-pan': {
    name: 'Peter Pan',
    bgTop: '#1A3027',
    bgBottom: '#091410',
    accent: '#376B55',
    gender: 'youth',
    attire: 'cape',
    prop: 'panpipes',
  },
  'wendy-darling': {
    name: 'Wendy Darling',
    bgTop: '#1F2B36',
    bgBottom: '#0A1016',
    accent: '#435E78',
    gender: 'female',
    attire: 'gown',
    prop: 'thimble',
  },
  'tinker-bell': {
    name: 'Tinker Bell',
    bgTop: '#253322',
    bgBottom: '#0B140A',
    accent: '#547A4B',
    gender: 'female',
    attire: 'fairy',
    prop: 'wand',
  },
  smee: {
    name: 'Smee',
    bgTop: '#292A24',
    bgBottom: '#0E100C',
    accent: '#5C5F4D',
    gender: 'male',
    attire: 'pirate',
    prop: 'spyglass',
  },
  'tiger-lily': {
    name: 'Tiger Lily',
    bgTop: '#2E2620',
    bgBottom: '#120E0B',
    accent: '#6E5542',
    gender: 'female',
    attire: 'regalia',
    prop: 'feather',
  },
  'alice-liddell': {
    name: 'Alice Liddell',
    bgTop: '#1E2D3D',
    bgBottom: '#0A1018',
    accent: '#4A6E8C',
    gender: 'female',
    attire: 'gown',
    prop: 'phial',
  },
  'queen-of-hearts': {
    name: 'The Queen of Hearts',
    bgTop: '#3C161D',
    bgBottom: '#15080A',
    accent: '#8B232B',
    gender: 'female',
    attire: 'regalia',
    prop: 'card',
  },
  'nick-carraway': {
    name: 'Nick Carraway',
    bgTop: '#2B2518',
    bgBottom: '#0F0C07',
    accent: '#7D6838',
    gender: 'male',
    attire: 'tailcoat',
    prop: 'lantern',
  },
  'juliet-capulet': {
    name: 'Juliet Capulet',
    bgTop: '#381B22',
    bgBottom: '#14090C',
    accent: '#853848',
    gender: 'female',
    attire: 'gown',
    prop: 'phial',
  },
  'friar-laurence': {
    name: 'Friar Laurence',
    bgTop: '#26211B',
    bgBottom: '#0E0C09',
    accent: '#6E5A44',
    gender: 'male',
    attire: 'cape',
    prop: 'rosary',
  },
  'victor-frankenstein': {
    name: 'Victor Frankenstein',
    bgTop: '#1A2D25',
    bgBottom: '#08110E',
    accent: '#406B58',
    gender: 'male',
    attire: 'tailcoat',
    prop: 'letter',
  },
};

const GENERATED_OIL_PORTRAITS: Record<string, string> = {
  'sherlock-holmes': witnessSherlockImg,
  'dr-john-watson': witnessDrWatsonImg,
  'irene-adler': witnessIreneImg,
  'mary-sutherland': witnessMarySutherlandImg,
  'helen-stoner': witnessHelenStonerImg,
  'inspector-lestrade': witnessInspectorLestradeImg,
  'elizabeth-bennet': witnessElizabethImg,
  'mr-darcy': witnessDarcyImg,
  'jane-bennet': witnessJaneBennetImg,
  'lydia-bennet': witnessLydiaBennetImg,
  'george-wickham': witnessGeorgeWickhamImg,
  'lady-catherine-de-bourgh': witnessLadyCatherineImg,
  dartagnan: witnessDartagnanImg,
  athos: witnessAthosImg,
  porthos: witnessPorthosImg,
  aramis: witnessAramisImg,
  'milady-de-winter': witnessMiladyDeWinterImg,
  'constance-bonacieux': witnessConstanceBonacieuxImg,
  'captain-hook': witnessHookImg,
  'peter-pan': witnessPeterPanImg,
  'wendy-darling': witnessWendyDarlingImg,
  'tinker-bell': witnessTinkerBellImg,
  smee: witnessSmeeImg,
  'tiger-lily': witnessTigerLilyImg,
  'alice-liddell': witnessAliceLiddellImg,
  'queen-of-hearts': witnessQueenOfHeartsImg,
  'nick-carraway': witnessNickCarrawayImg,
  'juliet-capulet': witnessJulietCapuletImg,
  'friar-laurence': witnessFriarLaurenceImg,
  'victor-frankenstein': witnessVictorFrankensteinImg,
};

export function hasGeneratedOilPortrait(witnessId: string): boolean {
  return Boolean(GENERATED_OIL_PORTRAITS[witnessId]);
}

export function getExpansionWitnessPortraitUrl(witnessId: string, fallbackName?: string): string {
  if (GENERATED_OIL_PORTRAITS[witnessId]) {
    return GENERATED_OIL_PORTRAITS[witnessId];
  }
  const spec = ARCHIVAL_PLATE_SPECS[witnessId];
  if (spec) {
    return buildArchivalPortraitPlateSvg(spec);
  }
  if (fallbackName) {
    return buildArchivalPortraitPlateSvg({
      name: fallbackName,
      bgTop: '#1C2E24',
      bgBottom: '#091510',
      accent: '#466E58',
      gender: 'male',
      attire: 'tailcoat',
      prop: 'lantern',
    });
  }
  return '';
}
