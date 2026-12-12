export interface Dzikir {
  arabic: string;
  transliteration: string;
  meaning: string;
}

/* Kandungan agama: sila semak dengan ustaz/pakar agama sebelum dilancarkan. */
export const dzikirList: Dzikir[] = [
  {
    arabic: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
    transliteration: "Astaghfirullāh wa atūbu ilayh",
    meaning: "Aku memohon keampunan Allah dan bertaubat kepada-Nya.",
  },
  {
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    transliteration: "Subḥānallāhi wa biḥamdih",
    meaning: "Maha Suci Allah dan segala puji bagi-Nya.",
  },
  {
    arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
    transliteration: "Lā ḥawla wa lā quwwata illā billāh",
    meaning: "Tiada daya dan upaya melainkan dengan pertolongan Allah.",
  },
  {
    arabic: "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",
    transliteration: "Ḥasbunallāhu wa ni‘mal wakīl",
    meaning: "Cukuplah Allah bagi kami, dan Dia sebaik-baik pelindung.",
  },
];
