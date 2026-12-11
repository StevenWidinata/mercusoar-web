// Every visible string, in English and Bahasa Indonesia.
// Keep both objects in the same shape: TypeScript checks that `id` matches `en`.

export const en = {
  skip: 'Skip to content',
  nav: {
    home: 'Mercusoar home',
    how: 'How it works',
    download: 'Download',
    makers: 'Makers',
    cta: 'Download',
    language: 'Language',
  },
  hero: {
    title: 'Ask for help without raising your hand',
    lede: 'Mercusoar puts a private help button on every lab PC. A student sends a Flare, the lab assistant sees which PC needs help, and classmates see nothing.',
    primary: 'Download for Windows',
    secondary: 'See how it works',
    note: 'Free for Windows 10 and 11',
  },
  play: {
    hint: 'Click the water to send a Flare',
    hintTouch: 'Tap the water to send a Flare',
    counter: 'Flares sent',
  },
  sections: {
    problem: 'Most stuck students stay quiet',
    how: 'One click sends a Flare',
    rules: 'Four rules the app keeps',
    download: 'Get Mercusoar',
    makers: 'Made by four BINUS students',
    competition: 'Built for STACK 2026',
  },
  footer: {
    line: 'Mercusoar, a BINUS University team at STACK 2026 by GDGoC ITB',
  },
};

export type Strings = typeof en;

export const id: Strings = {
  skip: 'Langsung ke konten',
  nav: {
    home: 'Beranda Mercusoar',
    how: 'Cara kerja',
    download: 'Unduh',
    makers: 'Pembuat',
    cta: 'Unduh',
    language: 'Bahasa',
  },
  hero: {
    title: 'Minta bantuan tanpa angkat tangan',
    lede: 'Mercusoar memasang tombol bantuan pribadi di setiap PC lab. Mahasiswa mengirim Flare, asisten lab melihat PC mana yang butuh bantuan, dan teman sekelas tidak melihat apa pun.',
    primary: 'Unduh untuk Windows',
    secondary: 'Lihat cara kerjanya',
    note: 'Gratis untuk Windows 10 dan 11',
  },
  play: {
    hint: 'Klik airnya untuk mengirim Flare',
    hintTouch: 'Ketuk airnya untuk mengirim Flare',
    counter: 'Flare terkirim',
  },
  sections: {
    problem: 'Kebanyakan mahasiswa yang bingung memilih diam',
    how: 'Satu klik mengirim Flare',
    rules: 'Empat aturan yang dijaga aplikasi',
    download: 'Dapatkan Mercusoar',
    makers: 'Dibuat oleh empat mahasiswa BINUS',
    competition: 'Dibuat untuk STACK 2026',
  },
  footer: {
    line: 'Mercusoar, tim BINUS University di STACK 2026 oleh GDGoC ITB',
  },
};

export const DOWNLOAD_URL =
  'https://github.com/Jonathanjeheskiel/Mercusoar/releases/latest/download/Mercusoar-Setup-x64.exe';
export const REPO_URL = 'https://github.com/Jonathanjeheskiel/Mercusoar';
