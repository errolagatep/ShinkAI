import type { KanaChar } from "@/types/curriculum";

export const HIRAGANA: KanaChar[] = [
  // Vowels
  { id: "h_a", char: "あ", romaji: "a", type: "hiragana", group: "vowels" },
  { id: "h_i", char: "い", romaji: "i", type: "hiragana", group: "vowels" },
  { id: "h_u", char: "う", romaji: "u", type: "hiragana", group: "vowels" },
  { id: "h_e", char: "え", romaji: "e", type: "hiragana", group: "vowels" },
  { id: "h_o", char: "お", romaji: "o", type: "hiragana", group: "vowels" },
  // K-row
  { id: "h_ka", char: "か", romaji: "ka", type: "hiragana", group: "k" },
  { id: "h_ki", char: "き", romaji: "ki", type: "hiragana", group: "k" },
  { id: "h_ku", char: "く", romaji: "ku", type: "hiragana", group: "k" },
  { id: "h_ke", char: "け", romaji: "ke", type: "hiragana", group: "k" },
  { id: "h_ko", char: "こ", romaji: "ko", type: "hiragana", group: "k" },
  // S-row
  { id: "h_sa", char: "さ", romaji: "sa", type: "hiragana", group: "s" },
  { id: "h_shi", char: "し", romaji: "shi", type: "hiragana", group: "s" },
  { id: "h_su", char: "す", romaji: "su", type: "hiragana", group: "s" },
  { id: "h_se", char: "せ", romaji: "se", type: "hiragana", group: "s" },
  { id: "h_so", char: "そ", romaji: "so", type: "hiragana", group: "s" },
  // T-row
  { id: "h_ta", char: "た", romaji: "ta", type: "hiragana", group: "t" },
  { id: "h_chi", char: "ち", romaji: "chi", type: "hiragana", group: "t" },
  { id: "h_tsu", char: "つ", romaji: "tsu", type: "hiragana", group: "t" },
  { id: "h_te", char: "て", romaji: "te", type: "hiragana", group: "t" },
  { id: "h_to", char: "と", romaji: "to", type: "hiragana", group: "t" },
  // N-row
  { id: "h_na", char: "な", romaji: "na", type: "hiragana", group: "n" },
  { id: "h_ni", char: "に", romaji: "ni", type: "hiragana", group: "n" },
  { id: "h_nu", char: "ぬ", romaji: "nu", type: "hiragana", group: "n" },
  { id: "h_ne", char: "ね", romaji: "ne", type: "hiragana", group: "n" },
  { id: "h_no", char: "の", romaji: "no", type: "hiragana", group: "n" },
  // H-row
  { id: "h_ha", char: "は", romaji: "ha", type: "hiragana", group: "h" },
  { id: "h_hi", char: "ひ", romaji: "hi", type: "hiragana", group: "h" },
  { id: "h_fu", char: "ふ", romaji: "fu", type: "hiragana", group: "h" },
  { id: "h_he", char: "へ", romaji: "he", type: "hiragana", group: "h" },
  { id: "h_ho", char: "ほ", romaji: "ho", type: "hiragana", group: "h" },
  // M-row
  { id: "h_ma", char: "ま", romaji: "ma", type: "hiragana", group: "m" },
  { id: "h_mi", char: "み", romaji: "mi", type: "hiragana", group: "m" },
  { id: "h_mu", char: "む", romaji: "mu", type: "hiragana", group: "m" },
  { id: "h_me", char: "め", romaji: "me", type: "hiragana", group: "m" },
  { id: "h_mo", char: "も", romaji: "mo", type: "hiragana", group: "m" },
  // Y-row
  { id: "h_ya", char: "や", romaji: "ya", type: "hiragana", group: "y" },
  { id: "h_yu", char: "ゆ", romaji: "yu", type: "hiragana", group: "y" },
  { id: "h_yo", char: "よ", romaji: "yo", type: "hiragana", group: "y" },
  // R-row
  { id: "h_ra", char: "ら", romaji: "ra", type: "hiragana", group: "r" },
  { id: "h_ri", char: "り", romaji: "ri", type: "hiragana", group: "r" },
  { id: "h_ru", char: "る", romaji: "ru", type: "hiragana", group: "r" },
  { id: "h_re", char: "れ", romaji: "re", type: "hiragana", group: "r" },
  { id: "h_ro", char: "ろ", romaji: "ro", type: "hiragana", group: "r" },
  // W-row
  { id: "h_wa", char: "わ", romaji: "wa", type: "hiragana", group: "w" },
  { id: "h_wo", char: "を", romaji: "wo", type: "hiragana", group: "w" },
  // N
  { id: "h_n", char: "ん", romaji: "n", type: "hiragana", group: "special" },
  // G-row (dakuten)
  { id: "h_ga", char: "が", romaji: "ga", type: "hiragana", group: "g" },
  { id: "h_gi", char: "ぎ", romaji: "gi", type: "hiragana", group: "g" },
  { id: "h_gu", char: "ぐ", romaji: "gu", type: "hiragana", group: "g" },
  { id: "h_ge", char: "げ", romaji: "ge", type: "hiragana", group: "g" },
  { id: "h_go", char: "ご", romaji: "go", type: "hiragana", group: "g" },
  // Z-row
  { id: "h_za", char: "ざ", romaji: "za", type: "hiragana", group: "z" },
  { id: "h_ji", char: "じ", romaji: "ji", type: "hiragana", group: "z" },
  { id: "h_zu", char: "ず", romaji: "zu", type: "hiragana", group: "z" },
  { id: "h_ze", char: "ぜ", romaji: "ze", type: "hiragana", group: "z" },
  { id: "h_zo", char: "ぞ", romaji: "zo", type: "hiragana", group: "z" },
  // D-row
  { id: "h_da", char: "だ", romaji: "da", type: "hiragana", group: "d" },
  { id: "h_di", char: "ぢ", romaji: "di", type: "hiragana", group: "d" },
  { id: "h_du", char: "づ", romaji: "du", type: "hiragana", group: "d" },
  { id: "h_de", char: "で", romaji: "de", type: "hiragana", group: "d" },
  { id: "h_do", char: "ど", romaji: "do", type: "hiragana", group: "d" },
  // B-row
  { id: "h_ba", char: "ば", romaji: "ba", type: "hiragana", group: "b" },
  { id: "h_bi", char: "び", romaji: "bi", type: "hiragana", group: "b" },
  { id: "h_bu", char: "ぶ", romaji: "bu", type: "hiragana", group: "b" },
  { id: "h_be", char: "べ", romaji: "be", type: "hiragana", group: "b" },
  { id: "h_bo", char: "ぼ", romaji: "bo", type: "hiragana", group: "b" },
  // P-row (handakuten)
  { id: "h_pa", char: "ぱ", romaji: "pa", type: "hiragana", group: "p" },
  { id: "h_pi", char: "ぴ", romaji: "pi", type: "hiragana", group: "p" },
  { id: "h_pu", char: "ぷ", romaji: "pu", type: "hiragana", group: "p" },
  { id: "h_pe", char: "ぺ", romaji: "pe", type: "hiragana", group: "p" },
  { id: "h_po", char: "ぽ", romaji: "po", type: "hiragana", group: "p" },
  // Combinations (yōon)
  { id: "h_kya", char: "きゃ", romaji: "kya", type: "hiragana", group: "combination" },
  { id: "h_kyu", char: "きゅ", romaji: "kyu", type: "hiragana", group: "combination" },
  { id: "h_kyo", char: "きょ", romaji: "kyo", type: "hiragana", group: "combination" },
  { id: "h_sha", char: "しゃ", romaji: "sha", type: "hiragana", group: "combination" },
  { id: "h_shu", char: "しゅ", romaji: "shu", type: "hiragana", group: "combination" },
  { id: "h_sho", char: "しょ", romaji: "sho", type: "hiragana", group: "combination" },
  { id: "h_cha", char: "ちゃ", romaji: "cha", type: "hiragana", group: "combination" },
  { id: "h_chu", char: "ちゅ", romaji: "chu", type: "hiragana", group: "combination" },
  { id: "h_cho", char: "ちょ", romaji: "cho", type: "hiragana", group: "combination" },
  { id: "h_nya", char: "にゃ", romaji: "nya", type: "hiragana", group: "combination" },
  { id: "h_nyu", char: "にゅ", romaji: "nyu", type: "hiragana", group: "combination" },
  { id: "h_nyo", char: "にょ", romaji: "nyo", type: "hiragana", group: "combination" },
  { id: "h_hya", char: "ひゃ", romaji: "hya", type: "hiragana", group: "combination" },
  { id: "h_hyu", char: "ひゅ", romaji: "hyu", type: "hiragana", group: "combination" },
  { id: "h_hyo", char: "ひょ", romaji: "hyo", type: "hiragana", group: "combination" },
  { id: "h_mya", char: "みゃ", romaji: "mya", type: "hiragana", group: "combination" },
  { id: "h_myu", char: "みゅ", romaji: "myu", type: "hiragana", group: "combination" },
  { id: "h_myo", char: "みょ", romaji: "myo", type: "hiragana", group: "combination" },
  { id: "h_rya", char: "りゃ", romaji: "rya", type: "hiragana", group: "combination" },
  { id: "h_ryu", char: "りゅ", romaji: "ryu", type: "hiragana", group: "combination" },
  { id: "h_ryo", char: "りょ", romaji: "ryo", type: "hiragana", group: "combination" },
  { id: "h_gya", char: "ぎゃ", romaji: "gya", type: "hiragana", group: "combination" },
  { id: "h_gyu", char: "ぎゅ", romaji: "gyu", type: "hiragana", group: "combination" },
  { id: "h_gyo", char: "ぎょ", romaji: "gyo", type: "hiragana", group: "combination" },
  { id: "h_ja", char: "じゃ", romaji: "ja", type: "hiragana", group: "combination" },
  { id: "h_ju", char: "じゅ", romaji: "ju", type: "hiragana", group: "combination" },
  { id: "h_jo", char: "じょ", romaji: "jo", type: "hiragana", group: "combination" },
  { id: "h_bya", char: "びゃ", romaji: "bya", type: "hiragana", group: "combination" },
  { id: "h_byu", char: "びゅ", romaji: "byu", type: "hiragana", group: "combination" },
  { id: "h_byo", char: "びょ", romaji: "byo", type: "hiragana", group: "combination" },
  { id: "h_pya", char: "ぴゃ", romaji: "pya", type: "hiragana", group: "combination" },
  { id: "h_pyu", char: "ぴゅ", romaji: "pyu", type: "hiragana", group: "combination" },
  { id: "h_pyo", char: "ぴょ", romaji: "pyo", type: "hiragana", group: "combination" },
];

export const HIRAGANA_GROUPS = [
  "vowels", "k", "s", "t", "n", "h", "m", "y", "r", "w", "special",
  "g", "z", "d", "b", "p", "combination",
] as const;

export const HIRAGANA_BY_ID = new Map(HIRAGANA.map((c) => [c.id, c]));
