import coverAliceImg from '../assets/images/cover_alice_burgundy_1796152748458.jpg';
import coverGatsbyImg from '../assets/images/cover_gatsby_mahogany_1796152749833.jpg';
import coverRomeoImg from '../assets/images/cover_romeo_oxblood_1796152749968.jpg';
import coverFrankensteinImg from '../assets/images/cover_frankenstein_umber_1796152750994.jpg';
import coverSherlockImg from '../assets/images/cover_sherlock_slate_1796634215054.jpg';
import coverPrideImg from '../assets/images/cover_pride_library_1797008662468.jpg';
import coverMusketeersImg from '../assets/images/cover_musketeers_library_1797008662379.jpg';
import coverPeterPanImg from '../assets/images/cover_peterpan_library_1797008663100.jpg';

export interface BookSection {
  id: string;
  heading: string;
  paragraphs: string[];
}

export interface ArchiveVolume {
  id: string;
  title: string;
  author: string;
  year: number;
  editionNote: string;
  coverUrl: string;
  archivalSummary: string;
  sections: BookSection[];
}

export async function loadFullBookSections(bookId: string): Promise<BookSection[]> {
  switch (bookId) {
    case 'alice-in-wonderland':
      return (await import('./fullBooks/alice.json')).default as BookSection[];
    case 'the-great-gatsby':
      return (await import('./fullBooks/gatsby.json')).default as BookSection[];
    case 'romeo-and-juliet':
      return (await import('./fullBooks/romeo.json')).default as BookSection[];
    case 'frankenstein':
      return (await import('./fullBooks/frankenstein.json')).default as BookSection[];
    case 'sherlock-holmes':
      return (await import('./fullBooks/sherlock.json')).default as BookSection[];
    case 'pride-and-prejudice':
      return (await import('./fullBooks/pride.json')).default as BookSection[];
    case 'the-three-musketeers':
      return (await import('./fullBooks/musketeers.json')).default as BookSection[];
    case 'peter-pan':
      return (await import('./fullBooks/peterpan.json')).default as BookSection[];
    default:
      return [];
  }
}

export const ARCHIVE_BOOKS_LIBRARY: ArchiveVolume[] = [
  {
    id: 'romeo-and-juliet',
    title: 'Romeo and Juliet',
    author: 'William Shakespeare',
    year: 1597,
    editionNote: 'Oxblood Morocco Leather · Raised Bands',
    coverUrl: coverRomeoImg,
    archivalSummary:
      'Complete unabridged tragedy across the Prologue and all five acts, from the Veronese streets and Capulet’s orchard to Friar Laurence’s cell and the final vault.',
    sections: [
      {
        id: 'rj-prologue',
        heading: 'The Prologue — Fair Verona',
        paragraphs: [
          'Two households, both alike in dignity,\nIn fair Verona, where we lay our scene,\nFrom ancient grudge break to new mutiny,\nWhere civil blood makes civil hands unclean.',
          'From forth the fatal loins of these two foes\nA pair of star-cross’d lovers take their life;\nWhose misadventured piteous overthrows\nDo with their death bury their parents’ strife.',
          'The fearful passage of their death-mark’d love,\nAnd the continuance of their parents’ rage,\nWhich, but their children’s end, nought could remove,\nIs now the two hours’ traffic of our stage;\nThe which if you with patient ears attend,\nWhat here shall miss, our toil shall strive to mend.',
        ],
      },
      {
        id: 'rj-act2',
        heading: 'Act II, Scene II — Capulet’s Orchard',
        paragraphs: [
          'ROMEO: But, soft! what light through yonder window breaks?\nIt is the east, and Juliet is the sun.',
          'JULIET: O Romeo, Romeo! wherefore art thou Romeo?\nDeny thy father and refuse thy name;\nOr, if thou wilt not, be but sworn my love,\nAnd I’ll no longer be a Capulet.',
          'What’s in a name? that which we call a rose\nBy any other word would smell as sweet;\nSo Romeo would, were he not Romeo call’d,\nRetain that dear perfection which he owes\nWithout that title.',
        ],
      },
      {
        id: 'rj-act4',
        heading: 'Act IV, Scene I — Friar Laurence’s Cell',
        paragraphs: [
          'FRIAR LAURENCE: Hold, daughter: I do spy a kind of hope,\nWhich craves as desperate an execution\nAs that is desperate which we would prevent.',
          'Take thou this vial, being then in bed,\nAnd this distilled liquor drink thou off;\nWhen presently through all thy veins shall run\nA cold and drowsy humour, for no pulse\nShall keep his native progress, but surcease.',
          'And in this borrow’d likeness of shrunk death\nThou shalt continue two and forty hours,\nAnd then awake as from a pleasant sleep.',
        ],
      },
      {
        id: 'rj-act5',
        heading: 'Act V, Scene III — A Churchyard & Monument',
        paragraphs: [
          'PRINCE: A glooming peace this morning with it brings;\nThe sun, for sorrow, will not show his head:\nGo hence, to have more talk of these sad things;\nSome shall be pardon’d, and some punished:\nFor never was a story of more woe\nThan this of Juliet and her Romeo.',
        ],
      },
    ],
  },
  {
    id: 'the-great-gatsby',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    year: 1925,
    editionNote: 'Walnut Mahogany Leather · Embossed Gold Crest',
    coverUrl: coverGatsbyImg,
    archivalSummary:
      'Complete unabridged 1925 edition across all nine chapters chronicling Nick Carraway’s summer in West Egg, Gatsby’s gatherings, the Valley of Ashes, and the green light.',
    sections: [
      {
        id: 'gatsby-ch1',
        heading: 'Chapter I — West Egg & The Green Light',
        paragraphs: [
          'In my younger and more vulnerable years my father gave me some advice that I’ve been turning over in my mind ever since. “Whenever you feel like criticizing any one,” he told me, “just remember that all the people in this world haven’t had the advantages that you’ve had.”',
          'My family have been prominent, well-to-do people in this Middle Western city for three generations. I came East, permanently, I thought, in the spring of twenty-two to learn the bond business.',
          'I lived at West Egg, the—well, the less fashionable of the two, though this is a most superficial tag to express the bizarre and not a little sinister contrast between them. Across the courtesy bay the white palaces of fashionable East Egg glittered along the water, and the history of the summer really begins on the evening I drove over there to have dinner with the Tom Buchanans.',
          'When I looked once more for Gatsby he had vanished, and I was alone again in the unquiet darkness. He had stretched out his arms toward the dark water in a curious way, and, far as I was from him, I could have sworn he was trembling. Involuntarily I glanced seaward—and distinguished nothing except a single green light, minute and far away, that might have been the end of a dock.',
        ],
      },
      {
        id: 'gatsby-ch2',
        heading: 'Chapter II — The Valley of Ashes',
        paragraphs: [
          'About half way between West Egg and New York the motor road hastily joins the railroad and runs beside it for a quarter of a mile, so as to shrink away from a certain desolate area of land. This is a valley of ashes—a fantastic farm where ashes grow like wheat into ridges and hills and grotesque gardens; where ashes take the forms of houses and chimneys and rising smoke and, finally, with a transcendent effort, of men who move dimly and already crumbling through the powdery air.',
          'Occasionally a line of gray cars crawls along an invisible track, gives out a ghastly creak, and comes to rest, and immediately the ash-gray men swarm up with leaden spades and stir up an impenetrable cloud, which screens their obscure operations from your sight.',
        ],
      },
      {
        id: 'gatsby-ch3',
        heading: 'Chapter III — The Blue Gardens',
        paragraphs: [
          'There was music from my neighbor’s house through the summer nights. In his blue gardens men and girls came and went like moths among the whisperings and the champagne and the stars.',
          'At high tide in the afternoon I watched his guests diving from the tower of his raft, or taking the sun on the hot sand of his beach while his two motor-boats slit the waters of the Sound, drawing aquaplanes over cataracts of foam.',
          'He smiled understandingly—much more than understandingly. It was one of those rare smiles with a quality of eternal reassurance in it, that you may come across four or five times in life. It faced—or seemed to face—the whole external world for an instant, and then concentrated on you with an irresistible prejudice in your favor.',
        ],
      },
      {
        id: 'gatsby-ch9',
        heading: 'Chapter IX — Boats Against the Current',
        paragraphs: [
          'Gatsby believed in the green light, the orgastic future that year by year recedes before us. It eluded us then, but that’s no matter—tomorrow we will run faster, stretch out our arms farther. . . . And one fine morning——',
          'So we beat on, boats against the current, borne back ceaselessly into the past.',
        ],
      },
    ],
  },
  {
    id: 'frankenstein',
    title: 'Frankenstein',
    author: 'Mary Shelley',
    year: 1818,
    editionNote: 'Aged Umber Calfskin · Blind-Tooled Border',
    coverUrl: coverFrankensteinImg,
    archivalSummary:
      'Complete unabridged 1818 edition spanning all four Arctic letters and twenty-four chapters, from Ingolstadt and the De Lacey cottage to the northern ice.',
    sections: [
      {
        id: 'frank-letter1',
        heading: 'Letter I — To Mrs. Saville, England (Robert Walton)',
        paragraphs: [
          'You will rejoice to hear that no disaster has accompanied the commencement of an enterprise which you have regarded with such evil forebodings. I arrived here yesterday, and my first task is to assure my dear sister of my welfare and increasing confidence in the success of my undertaking.',
          'I am already far north of London, and as I walk in the streets of Petersburgh, I feel a cold northern breeze play upon my cheeks, which braces my nerves and fills me with delight.',
          'Six years have passed since I resolved on my present undertaking. I can even now remember the moment when I dedicated myself to this great enterprise.',
        ],
      },
      {
        id: 'frank-ch5',
        heading: 'Chapter V — Ingolstadt, November',
        paragraphs: [
          'It was on a dreary night of November that I beheld the accomplishment of my toils. With an anxiety that almost amounted to agony, I collected the instruments of life around me, that I might infuse a spark of being into the lifeless thing that lay at my feet.',
          'It was already one in the morning; the rain pattered dismally against the panes, and my candle was nearly burnt out, when, by the glimmer of the half-extinguished light, I saw the dull yellow eye of the creature open; it breathed hard, and a convulsive motion agitated its limbs.',
          'How can I describe my emotions at this catastrophe, or how delineate the wretch whom with such infinite pains and care I had endeavoured to form?',
        ],
      },
      {
        id: 'frank-ch12',
        heading: 'Chapter XII & XV — The De Lacey Cottage & Books',
        paragraphs: [
          'I had not yet seen the inhabitants of the cottage, and I was still more anxious to observe them closely. I soon learned the names of the gentle cottagers: the old man, De Lacey, his daughter Agatha, and his son Felix.',
          'One night, while wandering in the woods near my hovel, I found a leathern portmanteau containing several articles of dress and some books. They consisted of Paradise Lost, a volume of Plutarch’s Lives, and the Sorrows of Werter.',
          'I can hardly describe to you the effect of these books. They produced in me an infinity of new images and feelings, that sometimes raised me to ecstasy, but more frequently sunk me into the lowest dejection. Paradise Lost excited different and far deeper emotions; I read it, as I had read the other volumes which had fallen into my hands, as a true history.',
        ],
      },
      {
        id: 'frank-ch24',
        heading: 'Chapter XXIV — The Northern Ice',
        paragraphs: [
          'Yet I cannot ask you to renounce your country and friends to fulfill this task; and now that you are returning to England, you will have little chance of meeting with him. But the consideration of these points, and the well balancing of what you may esteem your duties, I leave to you.',
          'He sprang from the cabin-window, as he said this, upon the ice-raft which lay close to the vessel. He was soon borne away by the waves and lost in darkness and distance.',
        ],
      },
    ],
  },
  {
    id: 'alice-in-wonderland',
    title: "Alice's Adventures in Wonderland",
    author: 'Lewis Carroll',
    year: 1865,
    editionNote: 'Deep Burgundy Cloth · Gilt-Stamped Spine',
    coverUrl: coverAliceImg,
    archivalSummary:
      'Complete unabridged 1865 edition across all twelve chapters, from the rabbit-hole and the Pool of Tears to the Queen’s Croquet-Ground and Alice’s Evidence.',
    sections: [
      {
        id: 'alice-ch1',
        heading: 'Chapter I — Down the Rabbit-Hole',
        paragraphs: [
          'Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, “and what is the use of a book,” thought Alice “without pictures or conversations?”',
          'So she was considering in her own mind (as well as she could, for the hot day made her feel very sleepy and stupid), whether the pleasure of making a daisy-chain would be worth the trouble of getting up and picking the daisies, when suddenly a White Rabbit with pink eyes ran close by her.',
          'The rabbit-hole went straight on like a tunnel for some way, and then dipped suddenly down, so suddenly that Alice had not a moment to think about stopping herself before she found herself falling down a very deep well.',
          'Suddenly she came upon a little three-legged table, all made of solid glass; there was nothing on it except a tiny golden key, and Alice’s first thought was that it might belong to one of the doors of the hall; but, alas! either the locks were too large, or the key was too small, but at any rate it would not open any of them.',
          'However, on the second time round, she came upon a low curtain she had not noticed before, and behind it was a little door about fifteen inches high: she tried the little golden key in the lock, and to her great delight it fitted!',
          'There seemed to be no use in waiting by the little door, so she went back to the table, half hoping she might find another key on it, or at any rate a book of rules for shutting people up like telescopes: this time she found a little bottle on it, (“which certainly was not here before,” said Alice,) and round the neck of the bottle was a paper label, with the words “DRINK ME” beautifully printed on it in large letters.',
        ],
      },
      {
        id: 'alice-ch5',
        heading: 'Chapter V — Advice from a Caterpillar',
        paragraphs: [
          'The Caterpillar and Alice looked at each other for some time in silence: at last the Caterpillar took the hookah out of its mouth, and addressed her in a languid, sleepy voice.',
          '“Who are you?” said the Caterpillar.',
          'This was not an encouraging opening for a conversation. Alice replied, rather shyly, “I—I hardly know, sir, just at present—at least I know who I was when I got up this morning, but I think I must have been changed several times since then.”',
          '“What do you mean by that?” said the Caterpillar sternly. “Explain yourself!”',
          '“I can’t explain myself, I’m afraid, sir,” said Alice, “because I’m not myself, you see.”',
        ],
      },
      {
        id: 'alice-ch7',
        heading: 'Chapter VII — A Mad Tea-Party',
        paragraphs: [
          'There was a table set out under a tree in front of the house, and the March Hare and the Hatter were having tea at it: a Dormouse was sitting between them, fast asleep, and the other two were using it as a cushion, resting their elbows on it, and talking over its head.',
          '“No room! No room!” they cried out when they saw Alice coming. “There’s plenty of room!” said Alice indignantly, and she sat down in a large arm-chair at one end of the table.',
          '“Have some wine,” the March Hare said in an encouraging tone.',
          'Alice looked all round the table, but there was nothing on it but tea. “I don’t see any wine,” she remarked.',
          '“There isn’t any,” said the March Hare.',
        ],
      },
      {
        id: 'alice-ch8',
        heading: 'Chapter VIII — The Queen’s Croquet-Ground',
        paragraphs: [
          'A large rose-tree stood near the entrance of the garden: the roses growing on it were white, but there were three gardeners at it, busily painting them red. Alice thought this a very curious thing, and she went nearer to watch them.',
          '“Would you tell me,” said Alice, a little timidly, “why you are painting those roses?” Five and Seven said nothing, but looked at Two. Two began in a low voice, “Why the fact is, you see, Miss, this here ought to have been a red rose-tree, and we put a white one in by mistake; and if the Queen was to find it out, we should all have our heads cut off, you know.”',
          'Alice thought she had never seen such a curious croquet-ground in her life; it was all ridges and furrows; the balls were live hedgehogs, the mallets live flamingoes, and the soldiers had to double themselves up and to stand on their hands and feet, to make the arches.',
        ],
      },
      {
        id: 'alice-ch12',
        heading: 'Chapter XII — Alice’s Evidence',
        paragraphs: [
          '“Here!” cried Alice, quite forgetting in the flurry of the moment how large she had grown in the last few minutes, and she jumped up in such a hurry that she tipped over the jury-box with the edge of her skirt, upsetting all the jurymen on to the heads of the crowd below.',
          '“No, no!” said the Queen. “Sentence first—verdict afterwards.”',
          '“Stuff and nonsense!” said Alice loudly. “The idea of having the sentence first!”',
          '“Hold your tongue!” said the Queen, turning purple. “I won’t!” said Alice. “Off with her head!” the Queen shouted at the top of her voice. Nobody moved.',
          '“Who cares for you?” said Alice, (she had grown to her full size by this time.) “You’re nothing but a pack of cards!”',
        ],
      },
    ],
  },
];

export const EXPANSION_BOOKS_LIBRARY: ArchiveVolume[] = [
  {
    id: 'sherlock-holmes',
    title: 'Sherlock Holmes',
    author: 'Arthur Conan Doyle',
    year: 1892,
    editionNote: 'Smoke Slate Cloth · Gold-Foil Magnifying Emblem',
    coverUrl: coverSherlockImg,
    archivalSummary:
      'Complete twelve-story collection of The Adventures of Sherlock Holmes—from A Scandal in Bohemia, A Case of Identity, and The Boscombe Valley Mystery to The Speckled Band and The Copper Beeches.',
    sections: [
      {
        id: 'sherlock-preview-1',
        heading: 'A Scandal in Bohemia — Chapter I',
        paragraphs: [
          'To Sherlock Holmes she is always the woman. I have seldom heard him mention her under any other name. In his eyes she eclipses and predominates the whole of her sex.',
          '“It is simplicity itself,” said he; “my eyes tell me that on the inside of your left shoe, just where the firelight strikes it, the leather is scored by six almost parallel cuts. Obviously they have been caused by someone who has very carelessly scraped round the edges of the sole in order to remove crusted mud from it.”',
        ],
      },
      {
        id: 'sherlock-preview-2',
        heading: 'A Case of Identity',
        paragraphs: [
          '“It is a little monograph on the ashes of 140 different varieties of pipe, cigar, and cigarette tobacco,” said Holmes. “I have no data yet. It is a capital mistake to theorize before one has data.”',
          '“Look at the typewriter note: there is an individuality in a typewriter almost as marked as in a man’s handwriting.”',
        ],
      },
      {
        id: 'sherlock-preview-3',
        heading: 'The Boscombe Valley Mystery',
        paragraphs: [
          '“Circumstantial evidence is a very tricky thing,” answered Holmes thoughtfully. “It may seem to point very straight to one thing, but if you shift your own point of view a little, you may find it pointing in an equally uncompromising manner to something entirely different.”',
        ],
      },
    ],
  },
  {
    id: 'pride-and-prejudice',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    year: 1813,
    editionNote: 'Regency Sage Linen · Gold-Foil Wax Seal Emblem',
    coverUrl: coverPrideImg,
    archivalSummary:
      'Complete twenty-eight-chapter edition of Pride and Prejudice—spanning Longbourn, the Meryton assembly, Netherfield Park, Hunsford Parsonage, Rosings, Pemberley, and the London scandal.',
    sections: [
      {
        id: 'pride-preview-1',
        heading: 'Chapter Two — New Neighbours at Netherfield',
        paragraphs: [
          'Mr Darcy soon drew the attention of everyone by his fine tall form, noble face, and the report, which was passed round the room within five minutes of his entrance, that he had an income of ten thousand pounds a year.',
          'Turning round, he looked for a moment at Elizabeth, until, catching her eye, he looked away and coldly said: “She is fairly pretty, but not good-looking enough.”',
        ],
      },
      {
        id: 'pride-preview-2',
        heading: 'Chapter Fifteen — Elizabeth Receives a Letter',
        paragraphs: [
          '“I have not the smallest intention of explaining away what I cannot blame myself for having written,” ran the closely folded pages. “You must permit me to lay before you the true account of Mr Wickham’s conduct and my own.”',
        ],
      },
      {
        id: 'pride-preview-3',
        heading: 'Chapter Nineteen — Pemberley',
        paragraphs: [
          '“He is the best landlord, and the best master that ever lived,” said the housekeeper firmly. “Not like the wild young men nowadays, who think of nothing but themselves.”',
        ],
      },
    ],
  },
  {
    id: 'the-three-musketeers',
    title: 'The Three Musketeers',
    author: 'Alexandre Dumas',
    year: 1844,
    editionNote: 'Royal Cobalt Morocco · Gold-Foil Fleur-de-Lis Crest',
    coverUrl: coverMusketeersImg,
    archivalSummary:
      'Complete unabridged sixty-seven-chapter edition of The Three Musketeers—from Meung, the Rue des Fossoyeurs, and the Carmes-Deschaux duels to the Queen’s diamond studs, Calais, and the siege of La Rochelle.',
    sections: [
      {
        id: 'musketeers-preview-1',
        heading: 'Chapter I — The Three Presents of D’Artagnan the Elder',
        paragraphs: [
          'On the first Monday of the month of April, 1625, the market town of Meung, in which the author of the Romance of the Rose was born, appeared to be in as perfect a state of revolution as if the Huguenots had just made a second La Rochelle of it.',
          'All for one, one for all, that is our motto—and never did four comrades carry a secret across a kingdom with sharper steel.',
        ],
      },
      {
        id: 'musketeers-preview-2',
        heading: 'Chapter XXII — The Ballet of La Merlaison',
        paragraphs: [
          '“Count them, Madame,” whispered the King beneath the chandeliers of the Hôtel de Ville—not knowing how swiftly ten diamond studs had become twelve before midnight.',
        ],
      },
      {
        id: 'musketeers-preview-3',
        heading: 'Chapter XLVII — The Council of the Musketeers',
        paragraphs: [
          '“We are out of earshot here under the cannon,” said Athos calmly. “No cardinal’s spy can listen from behind a wall when there are no walls standing.”',
        ],
      },
    ],
  },
  {
    id: 'peter-pan',
    title: 'Peter Pan and Wendy',
    author: 'J. M. Barrie',
    year: 1911,
    editionNote: 'Midnight Pine Leather · Starlight & Shadow Gilt Crest',
    coverUrl: coverPeterPanImg,
    archivalSummary:
      'Complete unabridged seventeen-chapter edition of Peter Pan and Wendy—from the Bloomsbury nursery and Peter’s severed shadow to the Mermaids’ Lagoon, the Home Under the Ground, the Jolly Roger, and the passage of years.',
    sections: [
      {
        id: 'peterpan-preview-1',
        heading: 'Chapter I & II — Peter Breaks Through & The Shadow',
        paragraphs: [
          'All children, except one, grow up. Before Mrs. Darling ever saw Peter Pan face to face, she found strange skeleton leaves near the nursery window—and rolled his captured shadow neatly inside a drawer.',
          '“Second to the right, and straight on till morning,” Peter told Wendy—though even mid-flight over dark water, enchantment began erasing names and yesterday’s promises.',
        ],
      },
      {
        id: 'peterpan-preview-2',
        heading: 'Chapter VIII — The Mermaids’ Lagoon',
        paragraphs: [
          'With rising water creeping up Marooners’ Rock, a voice indistinguishable from Captain Hook’s echoed out of the mist—deceiving Smee and Starkey while an unseen enemy waited beside the boat.',
        ],
      },
      {
        id: 'peterpan-preview-3',
        heading: 'Chapter XIV & XV — The Pirate Ship',
        paragraphs: [
          'One green light squinting over Kidd’s Creek marked where the Jolly Roger lay in silence—its brooding captain staring at his stopped watch while the swallowed crocodile’s clock finally ceased to tick.',
        ],
      },
    ],
  },
];

export function findArchiveVolumeById(bookId: string): ArchiveVolume | undefined {
  return (
    ARCHIVE_BOOKS_LIBRARY.find((b) => b.id === bookId) ||
    EXPANSION_BOOKS_LIBRARY.find((b) => b.id === bookId)
  );
}
