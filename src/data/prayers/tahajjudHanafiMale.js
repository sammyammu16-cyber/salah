// Step content for: Tahajjud · 2 Rak'ah · Hanafi · Male guide
//
// Each step follows a reusable shape so the Prayer Mode UI never needs to
// know about prayer-specific content:
//
// {
//   id: string,
//   rakah: 1 | 2,
//   title: string,
//   instruction: string | null,   // short guidance shown with the step
//   lines: { text: string, repetition?: number }[],
//   note: string | null,          // optional footnote (e.g. method variation)
// }

export const tahajjudHanafiMale = {
  id: 'tahajjud-2rakah-hanafi-male',
  prayerName: 'Tahajjud',
  rakahCount: 2,
  method: 'Hanafi',
  guide: 'Male',
  steps: [
    // ---------------------------------------------------------------- Rak'ah 1
    {
      id: 'rakah1-takbir',
      rakah: 1,
      title: 'Takbir',
      instruction: 'Raise your hands to begin the prayer.',
      lines: [{ text: 'Allahu Akbar' }],
      note: null,
    },
    {
      id: 'rakah1-sana',
      rakah: 1,
      title: 'Sana',
      instruction: null,
      lines: [
        {
          text: "Subhanaka Allahumma wa bihamdika wa tabarakasmuka wa ta'ala jadduka wa la ilaha ghayruk",
        },
      ],
      note: null,
    },
    {
      id: 'rakah1-taawwuz',
      rakah: 1,
      title: "Ta'awwuz",
      instruction: null,
      lines: [{ text: "A'udhu billahi minash-shaytanir-rajeem" }],
      note: null,
    },
    {
      id: 'rakah1-bismillah',
      rakah: 1,
      title: 'Bismillah',
      instruction: null,
      lines: [{ text: 'Bismillahir-Rahmanir-Raheem' }],
      note: null,
    },
    {
      id: 'rakah1-al-fatiha',
      rakah: 1,
      title: 'Surah Al-Fatiha',
      instruction: null,
      lines: [
        { text: "Alhamdu lillahi Rabbil 'alameen" },
        { text: 'Ar-Rahmanir-Raheem' },
        { text: 'Maliki Yawmid-Deen' },
        { text: "Iyyaka na'budu wa iyyaka nasta'een" },
        { text: 'Ihdinas-siratal mustaqeem' },
        { text: "Siratal-lazeena an'amta 'alayhim" },
        { text: "Ghayril-maghdoobi 'alayhim" },
        { text: 'Walad-daalleen' },
        { text: 'Ameen' },
      ],
      note: null,
    },
    {
      id: 'rakah1-al-ikhlas',
      rakah: 1,
      title: 'Surah Al-Ikhlas',
      instruction: null,
      lines: [
        { text: 'Qul huwallahu ahad' },
        { text: 'Allahus-samad' },
        { text: 'Lam yalid wa lam yoolad' },
        { text: 'Wa lam yakullahu kufuwan ahad' },
      ],
      note: null,
    },
    {
      id: 'rakah1-ruku',
      rakah: 1,
      title: 'Ruku',
      instruction: 'Bow with your back straight, hands resting on your knees.',
      lines: [
        { text: 'Allahu Akbar' },
        { text: "Subhana Rabbiyal 'Azeem", repetition: 3 },
      ],
      note: null,
    },
    {
      id: 'rakah1-standing-after-ruku',
      rakah: 1,
      title: 'Standing After Ruku',
      instruction: null,
      lines: [
        { text: "Sami'Allahu liman hamidah" },
        { text: 'Rabbana lakal hamd' },
      ],
      note: null,
    },
    {
      id: 'rakah1-first-sajdah',
      rakah: 1,
      title: 'First Sajdah',
      instruction: 'Prostrate with forehead, nose, palms, knees, and toes touching the ground.',
      lines: [
        { text: 'Allahu Akbar' },
        { text: "Subhana Rabbiyal A'la", repetition: 3 },
      ],
      note: null,
    },
    {
      id: 'rakah1-sitting-between-sajdahs',
      rakah: 1,
      title: 'Sitting Between Sajdahs',
      instruction: 'Sit briefly between the two Sajdahs.',
      lines: [{ text: 'Allahu Akbar' }],
      note: null,
    },
    {
      id: 'rakah1-second-sajdah',
      rakah: 1,
      title: 'Second Sajdah',
      instruction: null,
      lines: [{ text: "Subhana Rabbiyal A'la", repetition: 3 }],
      note: null,
    },

    // ---------------------------------------------------------------- Rak'ah 2
    {
      id: 'rakah2-bismillah',
      rakah: 2,
      title: 'Bismillah',
      instruction: null,
      lines: [{ text: 'Bismillahir-Rahmanir-Raheem' }],
      note: null,
    },
    {
      id: 'rakah2-al-fatiha',
      rakah: 2,
      title: 'Surah Al-Fatiha',
      instruction: null,
      lines: [
        { text: "Alhamdu lillahi Rabbil 'alameen" },
        { text: 'Ar-Rahmanir-Raheem' },
        { text: 'Maliki Yawmid-Deen' },
        { text: "Iyyaka na'budu wa iyyaka nasta'een" },
        { text: 'Ihdinas-siratal mustaqeem' },
        { text: "Siratal-lazeena an'amta 'alayhim" },
        { text: "Ghayril-maghdoobi 'alayhim" },
        { text: 'Walad-daalleen' },
        { text: 'Ameen' },
      ],
      note: null,
    },
    {
      id: 'rakah2-al-ikhlas',
      rakah: 2,
      title: 'Surah Al-Ikhlas',
      instruction: null,
      lines: [
        { text: 'Qul huwallahu ahad' },
        { text: 'Allahus-samad' },
        { text: 'Lam yalid wa lam yoolad' },
        { text: 'Wa lam yakullahu kufuwan ahad' },
      ],
      note: null,
    },
    {
      id: 'rakah2-ruku',
      rakah: 2,
      title: 'Ruku',
      instruction: 'Bow with your back straight, hands resting on your knees.',
      lines: [
        { text: 'Allahu Akbar' },
        { text: "Subhana Rabbiyal 'Azeem", repetition: 3 },
      ],
      note: null,
    },
    {
      id: 'rakah2-standing-after-ruku',
      rakah: 2,
      title: 'Standing After Ruku',
      instruction: null,
      lines: [
        { text: "Sami'Allahu liman hamidah" },
        { text: 'Rabbana lakal hamd' },
      ],
      note: null,
    },
    {
      id: 'rakah2-first-sajdah',
      rakah: 2,
      title: 'First Sajdah',
      instruction: 'Prostrate with forehead, nose, palms, knees, and toes touching the ground.',
      lines: [
        { text: 'Allahu Akbar' },
        { text: "Subhana Rabbiyal A'la", repetition: 3 },
      ],
      note: null,
    },
    {
      id: 'rakah2-sitting-between-sajdahs',
      rakah: 2,
      title: 'Sitting Between Sajdahs',
      instruction: 'Sit briefly between the two Sajdahs.',
      lines: [{ text: 'Allahu Akbar' }],
      note: null,
    },
    {
      id: 'rakah2-second-sajdah',
      rakah: 2,
      title: 'Second Sajdah',
      instruction: null,
      lines: [{ text: "Subhana Rabbiyal A'la", repetition: 3 }],
      note: null,
    },
    {
      id: 'rakah2-attahiyyat',
      rakah: 2,
      title: 'Attahiyyat',
      instruction: null,
      lines: [
        { text: 'Attahiyyatu lillahi was-salawatu wat-tayyibat' },
        {
          text: "Assalamu 'alayka ayyuhan-nabiyyu wa rahmatullahi wa barakatuh",
        },
        { text: "Assalamu 'alayna wa 'ala ibadillahis-saliheen" },
        { text: 'Ashhadu an la ilaha illallahu' },
        { text: "wa ashhadu anna Muhammadan abduhu wa rasuluh" },
      ],
      note: 'Raise the right index finger according to your chosen method.',
    },
    {
      id: 'rakah2-durood-ibrahim',
      rakah: 2,
      title: 'Durood Ibrahim',
      instruction: null,
      lines: [
        {
          text: "Allahumma salli 'ala Muhammadin wa 'ala aali Muhammadin kama sallaita 'ala Ibrahima wa 'ala aali Ibrahima innaka Hameedum Majeed",
        },
        {
          text: "Allahumma barik 'ala Muhammadin wa 'ala aali Muhammadin kama barakta 'ala Ibrahima wa 'ala aali Ibrahima innaka Hameedum Majeed",
        },
      ],
      note: null,
    },
    {
      id: 'rakah2-salam-right',
      rakah: 2,
      title: 'Salam Right',
      instruction: 'Turn your head to the right.',
      lines: [{ text: 'Assalamu alaikum wa rahmatullah' }],
      note: null,
    },
    {
      id: 'rakah2-salam-left',
      rakah: 2,
      title: 'Salam Left',
      instruction: 'Turn your head to the left.',
      lines: [{ text: 'Assalamu alaikum wa rahmatullah' }],
      note: null,
    },
  ],
}
