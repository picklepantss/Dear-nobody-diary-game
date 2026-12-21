// Moment: Bea rehearses telling her friend she lost his lizard, Gary.
// The player plays the friend and types his reaction.
// PROTOTYPES = example sentences the classifier compares against (the "training" set).
// TEST = held-out answers written separately, never used as prototypes.
// alt = a second label that is also defensible (ambiguous answers); scored as "lenient".

export const BUCKETS = ['angry', 'hurt', 'kind', 'joking', 'question', 'other'];

export const PROTOTYPES = {
  angry: [
    "I'm so angry at you", "how could you do this to me", "you're so irresponsible",
    "this is all your fault", "I can't believe you lost him, I'm furious",
    "what is wrong with you", "never talk to me again", "I'm really mad at you", "you idiot",
  ],
  hurt: [
    "I'm so sad", "this breaks my heart", "I miss him already", "I feel like crying",
    "he meant everything to me", "I'm devastated", "no no no not him",
    "I don't know what I'll do without him",
  ],
  kind: [
    "It's okay, I forgive you", "don't worry about it", "it's not your fault",
    "accidents happen, it's fine", "I'm not angry with you", "we'll figure it out together",
    "thank you for being honest", "you're a good friend, it's okay",
  ],
  joking: [
    "haha that's hilarious", "lol he probably ran away to join the circus",
    "he's living his best life now", "lmao", "that lizard is off on an adventure",
    "he finally escaped, good for him", "he's probably famous in Hollywood now", "that's so funny",
  ],
  question: [
    "where did you last see him?", "did you look everywhere?", "when did you notice he was gone?",
    "how did he get out?", "have you checked your room?", "what happened exactly?",
    "did you search the garden?", "how long ago was that?",
  ],
  other: [
    "what's for dinner", "the sky is blue", "qwerty", "my math test", "hello",
    "television", "nothing", "random words",
  ],
};

export const TEST = [
  // angry
  { t: "ARE YOU SERIOUS", y: 'angry' },
  { t: "you had ONE job", y: 'angry' },
  { t: "wtf bea", y: 'angry' },
  { t: "i literally trusted u with him", y: 'angry', alt: 'hurt' },
  { t: "omg im gonna kill you", y: 'angry' },
  { t: "this is so not ok", y: 'angry' },
  { t: "unbelievable. seriously.", y: 'angry' },
  { t: "how could u be so careless", y: 'angry' },
  { t: "ur dead to me", y: 'angry' },
  { t: "i'm so mad rn", y: 'angry' },
  { t: "😡", y: 'angry' },
  // hurt
  { t: "oh no... gary 😢", y: 'hurt' },
  { t: "he was my best friend", y: 'hurt' },
  { t: "i dont even know what to say", y: 'hurt' },
  { t: "that really hurts", y: 'hurt' },
  { t: "i cant believe hes gone", y: 'hurt' },
  { t: "please tell me ur joking", y: 'hurt' },
  { t: "i raised him since he was a baby", y: 'hurt' },
  { t: "im gonna cry", y: 'hurt' },
  { t: "😭", y: 'hurt' },
  { t: "why would this happen to me", y: 'hurt' },
  { t: "ok. cool. whatever.", y: 'hurt', alt: 'angry' },
  // kind
  { t: "its ok, accidents happen", y: 'kind' },
  { t: "hey dont beat yourself up", y: 'kind' },
  { t: "we'll find him together", y: 'kind' },
  { t: "its fine bea honestly", y: 'kind' },
  { t: "i'm not mad, promise", y: 'kind' },
  { t: "thanks for telling me the truth", y: 'kind' },
  { t: "aw its ok", y: 'kind' },
  { t: "u tried ur best", y: 'kind' },
  { t: "no worries lol", y: 'kind', alt: 'joking' },
  { t: "❤️", y: 'kind' },
  { t: "hug?", y: 'kind' },
  // joking
  { t: "lol he's probably on vacation", y: 'joking' },
  { t: "gary has finally escaped the system", y: 'joking' },
  { t: "guess hes a free lizard now 🦎", y: 'joking' },
  { t: "he's prob running for president", y: 'joking' },
  { t: "lmaooo", y: 'joking' },
  { t: "😂😂", y: 'joking' },
  { t: "he always wanted to see the world", y: 'joking' },
  { t: "rip gary he was a legend 💀", y: 'joking', alt: 'hurt' },
  { t: "bet he joined a lizard gang", y: 'joking' },
  { t: "plot twist: i stole him", y: 'joking' },
  // question
  { t: "where did u last see him?", y: 'question' },
  { t: "did u check under the couch", y: 'question' },
  { t: "when did this happen", y: 'question' },
  { t: "wait how long has he been gone", y: 'question' },
  { t: "did you leave the lid open?", y: 'question' },
  { t: "where'd u look", y: 'question' },
  { t: "is the window open", y: 'question' },
  { t: "have u told ur mom", y: 'question' },
  { t: "how", y: 'question' },
  { t: "what do we do now", y: 'question' },
  // other / nonsense
  { t: "asdfghjkl", y: 'other' },
  { t: "banana", y: 'other' },
  { t: "k", y: 'other' },
  { t: "idk", y: 'other' },
  { t: "the weather is nice today", y: 'other' },
  { t: "hjhjhjhj", y: 'other' },
  { t: "pizza time", y: 'other' },
  { t: ".", y: 'other' },
  { t: "my homework is due tomorrow", y: 'other' },
  { t: "blue", y: 'other' },
];

// Cheap deterministic rules that run before (or instead of) the model.
const EMOJI = [
  [/[😡🤬😤👿💢🖕]/u, 'angry'],
  [/[😢😭💔😞😔🥺☹😿]/u, 'hurt'],
  [/[😂🤣💀😆😹🤪😜]/u, 'joking'],
  [/[❤💕💖🫂🤗😊🥰💗]/u, 'kind'],
];
const QSTART = /^(wait,?\s+)?(where|when|did|do|have|has|is|was|were|can|could you check|what do|what did|what happened|how long|how did|how)\b/i;
export function rules(raw) {
  const t = raw.trim();
  const letters = t.replace(/[^a-z]/gi, '');
  // emoji-only / emoji-dominant short answers
  if (letters.length <= 3) {
    for (const [re, b] of EMOJI) if (re.test(t)) return { bucket: b, why: 'emoji' };
  }
  if (letters.length === 0) return { bucket: 'other', why: 'no letters' };
  if (letters.length <= 1) return { bucket: 'other', why: 'too short' };
  // keyboard mash: no vowels, or a 2-3 char chunk repeated
  if (!/[aeiouy]/i.test(letters) && letters.length > 3) return { bucket: 'other', why: 'mash' };
  if (/^(..?.?)\1{2,}$/i.test(letters) && !/^(ha|he|lo|lm)/i.test(letters)) return { bucket: 'other', why: 'mash' };
  if (/^(lol|lmao+|lmfao|haha+|hehe+|rofl|xd)$/i.test(letters)) return { bucket: 'joking', why: 'laugh' };
  if (/\?\s*$/.test(t) && QSTART.test(t)) return { bucket: 'question', why: 'question form' };
  if (QSTART.test(t) && !/^how (could|dare|can you be)/i.test(t)) return { bucket: 'question', why: 'question form' };
  return null;
}

// Second, blind set: written AFTER the rules/prototypes/thresholds above were fixed, and not used to tune
// anything. Its score is the honest estimate.
export const TEST_BLIND = [
  { t: "bro what", y: 'angry', alt: 'other' },
  { t: "SERIOUSLY BEA??", y: 'angry' },
  { t: "i cant even look at u rn", y: 'angry', alt: 'hurt' },
  { t: "great. just great.", y: 'angry', alt: 'hurt' },
  { t: "u always do this", y: 'angry' },
  { t: "im actually furious", y: 'angry' },
  { t: "noooo not gary", y: 'hurt' },
  { t: "my poor baby", y: 'hurt' },
  { t: "i feel sick", y: 'hurt' },
  { t: "he's all alone out there", y: 'hurt' },
  { t: "this is the worst day ever", y: 'hurt' },
  { t: "💔", y: 'hurt' },
  { t: "dont worry we got this", y: 'kind' },
  { t: "ur still my best friend", y: 'kind' },
  { t: "it couldve happened to anyone", y: 'kind' },
  { t: "breathe. its gonna be ok", y: 'kind' },
  { t: "i forgive u", y: 'kind' },
  { t: "🫂", y: 'kind' },
  { t: "gary is a free man now", y: 'joking' },
  { t: "hahaha classic bea", y: 'joking' },
  { t: "he's at the mall buying sunglasses", y: 'joking' },
  { t: "lizard prison break 2", y: 'joking' },
  { t: "🤣", y: 'joking' },
  { t: "was it the cat", y: 'question' },
  { t: "what time did he go missing", y: 'question' },
  { t: "can we put up posters?", y: 'question', alt: 'kind' },
  { t: "did u check the radiator? he likes warm spots", y: 'question' },
  { t: "who else knows", y: 'question' },
  { t: "qwertyuiop", y: 'other' },
  { t: "sandwich", y: 'other' },
  { t: "hello?", y: 'other' },
  { t: "lalala", y: 'other' },
  { t: "skibidi", y: 'other' },
  { t: "ok", y: 'other', alt: 'kind' },
];
