export interface SurveySection {
  title: string;
  questions: string[];
}

export const SCALE_MAX = 7;

export const surveySections: SurveySection[] = [
  {
    title: "Kefahaman Makna dan Orientasi Spiritual",
    questions: [
      "Saya sering memandang remeh nikmat yang saya terima daripada Allah",
      "Saya mudah mengeluh apabila menghadapi ujian dalam kehidupan",
      "Saya bersabar apabila menghadapi situasi kehidupan yang mencabar",
      "Saya bersyukur atas setiap nikmat yang saya terima daripada Allah",
      "Saya yakin bahawa segala yang berlaku dalam kehidupan saya berada dalam ketentuan Allah",
    ],
  },
  {
    title: "Keutuhan Hubungan dengan Allah SWT",
    questions: [
      "Saya melakukan amalan kerana Allah tanpa mengharapkan pujian daripada manusia",
      "Saya meletakkan harapan kepada Allah ketika menghadapi kesulitan dalam kehidupan",
      "Saya sering lalai terhadap pengawasan Allah dalam kehidupan saya",
      "Saya mendahulukan kepentingan diri dan hawa nafsu berbanding keredaan Allah dalam membuat keputusan",
      "Saya terdorong melakukan kebaikan kerana cinta kepada Allah SWT",
    ],
  },
  {
    title: "Sosial dan Identiti Keagamaan",
    questions: [
      "Saya menjaga tingkah laku agar selaras dengan ajaran agama dalam kehidupan seharian",
      "Saya berusaha menjauhi perkara yang dilarang oleh agama ketika berinteraksi dengan orang lain",
      "Saya menjadikan ajaran agama sebagai panduan dalam setiap tindakan saya",
      "Saya mudah terikut dengan pengaruh persekitaran yang bercanggah dengan ajaran agama",
      "Saya mengabaikan usaha untuk memperbaiki diri dalam kehidupan seharian",
    ],
  },
  {
    title: "Strategi Penghayatan dan Pengurusan Spiritual",
    questions: [
      "Saya sukar mengawal emosi apabila menghadapi tekanan",
      "Saya mudah meluahkan rasa tidak puas hati apabila menghadapi ujian",
      "Saya mampu bertahan dalam situasi yang mencabar tanpa berputus asa",
      "Saya sukar mengawal keinginan diri yang bercanggah dengan nilai agama",
      "Saya segera memohon keampunan kepada Allah apabila melakukan dosa",
    ],
  },
  {
    title: "Persepsi dan Pengamalan Keagamaan",
    questions: [
      "Saya istiqamah dalam beribadah tanpa mengharapkan pujian daripada orang lain",
      "Saya mudah terpengaruh dengan pandangan orang lain dalam melaksanakan ibadah",
      "Saya berusaha memperbaiki kualiti ibadah secara berterusan",
      "Saya merasa takut untuk melakukan perkara yang dilarang Allah",
      "Saya memandang ringan perbuatan yang membawa kepada dosa",
    ],
  },
];
