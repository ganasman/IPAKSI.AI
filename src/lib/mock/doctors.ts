export interface Doctor {
  id: string;
  name: string;
  title: string;
  tagline: string;
  rating: number;
  /** Waktu slot harian (24 jam) */
  slotTimes: string[];
  weekdaysOnly?: boolean;
}

export const doctors: Doctor[] = [
  {
    id: "faiz",
    name: "Dr. Faiz",
    title: "Pakar Psikologi Klinikal",
    tagline: "Pakar Psikologi Klinikal",
    rating: 4.7,
    slotTimes: ["09:00", "10:30", "15:30", "17:00"],
  },
  {
    id: "alfie",
    name: "Dr. Alfie",
    title: "Ahli Terapi",
    tagline: "Ahli Terapi Kanan sejak 1998 | Pakar Psikiatri",
    rating: 4.5,
    slotTimes: ["10:00", "15:30", "16:15", "17:30", "18:30"],
  },
  {
    id: "jh",
    name: "Dr. JH",
    title: "Ahli Terapi",
    tagline: "Ahli Terapi",
    rating: 5.0,
    slotTimes: ["15:15", "16:30", "19:00"],
    weekdaysOnly: true,
  },
  {
    id: "esa",
    name: "Dr. Esa",
    title: "Ahli Terapi",
    tagline: "Ahli Terapi",
    rating: 4.8,
    slotTimes: ["09:30", "13:00", "20:00"],
  },
];

export const getDoctor = (id: string) => doctors.find((d) => d.id === id);
