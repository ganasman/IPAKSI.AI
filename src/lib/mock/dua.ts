export type DuaMood = "anxious" | "sad" | "angry" | "grateful";

export interface Dua {
  arabic: string;
  transliteration: string;
  meaning: string;
  /** Sasaran bilangan untuk pembilang (pilihan) */
  target?: number;
}

/* Kandungan agama: WAJIB disemak ustaz/pakar agama sebelum dilancarkan. */
export const duaByMood: Record<DuaMood, Dua[]> = {
  anxious: [
    {
      arabic: "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",
      transliteration: "Ḥasbunallāhu wa ni‘mal wakīl",
      meaning: "Cukuplah Allah bagi kami, dan Dia sebaik-baik pelindung.",
      target: 7,
    },
    {
      arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
      transliteration: "Lā ḥawla wa lā quwwata illā billāh",
      meaning: "Tiada daya dan upaya melainkan dengan pertolongan Allah.",
      target: 10,
    },
  ],
  sad: [
    {
      arabic: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ",
      transliteration: "Allāhumma innī a‘ūdhu bika minal hammi wal ḥazan",
      meaning: "Ya Allah, aku berlindung kepada-Mu daripada kebimbangan dan kesedihan.",
      target: 3,
    },
    {
      arabic: "إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ",
      transliteration: "Innā lillāhi wa innā ilayhi rāji‘ūn",
      meaning: "Sesungguhnya kami milik Allah dan kepada-Nya kami kembali.",
      target: 3,
    },
  ],
  angry: [
    {
      arabic: "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ",
      transliteration: "A‘ūdhu billāhi minash shayṭānir rajīm",
      meaning: "Aku berlindung kepada Allah daripada syaitan yang direjam.",
      target: 3,
    },
    {
      arabic: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
      transliteration: "Astaghfirullāh wa atūbu ilayh",
      meaning: "Aku memohon keampunan Allah dan bertaubat kepada-Nya.",
      target: 33,
    },
  ],
  grateful: [
    {
      arabic: "الْحَمْدُ لِلَّهِ",
      transliteration: "Alḥamdulillāh",
      meaning: "Segala puji bagi Allah.",
      target: 33,
    },
    {
      arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
      transliteration: "Subḥānallāhi wa biḥamdih",
      meaning: "Maha Suci Allah dan segala puji bagi-Nya.",
      target: 33,
    },
  ],
};
