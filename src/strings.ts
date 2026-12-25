// Every visible string, in English and Bahasa Indonesia.
// `id` is typed as `Strings`, so TypeScript checks both have the same shape.
// Every number here comes from the team's own research (see mercusoar-proposal/data/claims.md).

export const en = {
  skip: 'Skip to content',
  nav: {
    home: 'Mercusoar home',
    main: 'Main',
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
    button: 'Send a Flare',
    hint: 'or click the water',
    hintTouch: 'or tap the water',
    counter: 'Flares sent',
  },
  problem: {
    title: 'Most stuck students stay quiet',
    lede: 'A BINUS computer lab has about 40 PCs and two lab assistants. When a student gets stuck, the only way to ask is to raise a hand or call out, in front of everyone.',
    stats: [
      { value: '3 in 4', text: 'stuck students in the two classes we observed stayed silent instead of raising a hand' },
      { value: '64%', text: 'of the 250 students we surveyed sometimes choose not to ask, even when they’re stuck' },
      { value: '69%', text: 'need to know their place in line to judge how long they’ll wait' },
    ],
    assistants: 'Both lab assistants we interviewed get called over many times a session, often for a question they just answered at another PC.',
    source: 'Survey of 250 BINUS Computer Science students in two rounds: 45 on 27 November and 205 from 28 November to 10 December 2026; % who agree (4 or 5). Observation of classes LA08 and LB08, 60 students, September to November 2026. Interviews with two lab assistants, 9 November 2026.',
  },
  how: {
    title: 'One click sends a Flare',
    lede: 'Mercusoar runs on every lab PC. The raised hand becomes a private request on the student’s own screen.',
    steps: [
      {
        title: 'Ask privately',
        text: 'The student on PC 14 types a short question, adds the task number if they know it, and clicks Send a Flare. Nothing appears on any classmate’s screen. Cancelling asks first, so a misclick never costs a place in line.',
        img: 'student-send-flare',
        alt: 'Student screen with task number 3, the question “my CSS file is not loading” and a Send a Flare button',
      },
      {
        title: 'Get help in a fair order',
        text: 'The Flare lights up on the assistant’s Lab Chart, a live map of all 40 seats. Oldest Flare first, and one assistant claims it so the other doesn’t walk over too. Releasing it back to the queue asks first as well.',
        img: 'assistant-console',
        alt: 'Assistant console: the Lab Chart of 40 seats on the left, a queue of Flares with wait timers on the right',
      },
      {
        title: 'See the screen, with permission',
        text: 'The assistant who took the Flare can ask to see that student’s screen. Nothing is shown until the student presses Allow, and a bar with a Stop button stays on their screen. The assistant sees it live, sends a hint only that student sees, and after a second Allow can click and type to show the fix. On slow Wi-Fi the picture gets a little blurry instead of falling behind.',
        img: 'beam-view',
        alt: 'Beam: PC 14’s code editor shown live to the assistant, with Request control, Minimize and Stop buttons and the hint that was sent',
      },
      {
        title: 'Learn together',
        text: 'When the same question keeps coming up, the assistant puts it on the projector, without the PC number. The whole class learns, and the student stays anonymous.',
        img: 'projector-view',
        alt: 'Projector view showing only the question text, with no PC number',
      },
    ],
    caption: 'Screenshots from the working app, with simulated students.',
  },
  rules: {
    title: 'Four rules the app keeps',
    lede: 'Classroom tools like Veyon, NetSupport School and LanSchool are built for supervision: the teacher can open any screen without asking. Mercusoar is built around four rules instead, and the hub’s code enforces them.',
    built: 'Built',
    planned: 'Planned',
    items: [
      { name: 'Private by default', built: true, text: 'Students receive only their own Flare. Only the assistants see PC numbers.' },
      { name: 'Fair by default', built: true, text: 'Oldest Flare first. Only the assistant who claimed a Flare can resolve it.' },
      { name: 'Consent before access', built: true, text: 'The assistant can see a screen only after the student approves, and control it only after a second approval. A bar with a Stop button stays on the student’s screen the whole time.' },
      { name: 'Local only', built: true, text: 'Every message stays on the lab network. Nothing goes to the internet.' },
    ],
  },
  download: {
    title: 'Get Mercusoar',
    lede: 'Free for Windows 10 and 11, 64-bit.',
    button: 'Download for Windows',
    checking: 'Checking the latest version…',
    version: 'Version',
    published: 'Published',
    noRelease: 'The first installer is being published. Until then, you can run Mercusoar from source.',
    error: 'Couldn’t check the latest version. The button still downloads the newest installer.',
    stepsTitle: 'Installing',
    steps: [
      'Run Mercusoar-Setup-x64.exe. It installs for your user only, so you don’t need admin rights.',
      'If Windows says “Windows protected your PC”, click More info, then Run anyway. The installer isn’t code-signed yet.',
      'To try it on one laptop, open Mercusoar twice. Make the first window Lab assistant, Front (PC 1), which hosts the hub. Join from the second window as a student.',
      'For a demo, click Add 5 simulated students on the assistant screen to fill the lab. Show screen control with the student on a second laptop. Use the same version on every PC; tap Alt to take your keyboard back.',
    ],
    more: 'More ways to look',
    links: {
      releases: 'All versions and the .msi',
      checksums: 'SHA-256 checksums',
      source: 'Run from source',
      prototype: 'Clickable prototype',
      figma: 'Figma design file',
    },
  },
  makers: {
    title: 'Made by four BINUS students',
    lede: 'Computer Science students at BINUS University, designing for the labs we study in.',
    people: [
      { name: 'Steven Widinata', role: 'Team leader, hub and security' },
      { name: 'Jonathan Jeheskiel', role: 'App and interface' },
      { name: 'Elxinvy Caitlyn Gunawan', role: 'User research and design' },
      { name: 'Moses Joshua Lesmana', role: 'Validation and testing' },
    ],
  },
  competition: {
    title: '2nd place at STACK 2026',
    lede: 'We built Mercusoar for STACK 2026 by GDGoC ITB, in Case 1: Smarter Campus and Learning.',
    timelineTitle: 'So far',
    timeline: [
      { date: '27 Sep – 9 Nov', text: 'Observed classes LA08 and LB08' },
      { date: '9 Nov', text: 'Interviewed two BINUS lab assistants' },
      { date: '27 Nov', text: 'Surveyed 45 Computer Science students' },
      { date: '28 Nov – 10 Dec', text: 'Surveyed 205 more, 250 students in total' },
      { date: '12 – 15 Dec', text: 'Mini-lab trial with 6 to 10 volunteer classmates' },
      { date: '17 Dec', text: 'Versions 0.4.0 and 0.5.0: screen control with a second approval, a Beam that stays live on slow networks, and a question on every Flare' },
      { date: '18 Dec', text: 'Versions 0.5.1 and 0.5.2: students see their queue number, and the exported Logbook opens in one click' },
      { date: '19 Dec', text: 'Final Day, where Mercusoar took 2nd place' },
    ],
    nextTitle: 'Next',
    next: [
      'A session summary from the Logbook, showing which tasks students struggled with most',
      'Room layouts for every lab, and reconnecting after a restart',
      'A pilot in a real BINUS lab',
    ],
  },
  footer: {
    line: 'Mercusoar, a BINUS University team at STACK 2026 by GDGoC ITB',
    top: 'Back to the surface',
    code: 'Source code',
    site: 'Website source',
  },
};

export type Strings = typeof en;

export const id: Strings = {
  skip: 'Langsung ke konten',
  nav: {
    home: 'Beranda Mercusoar',
    main: 'Utama',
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
    button: 'Kirim Flare',
    hint: 'atau klik airnya',
    hintTouch: 'atau ketuk airnya',
    counter: 'Flare terkirim',
  },
  problem: {
    title: 'Kebanyakan mahasiswa yang bingung memilih diam',
    lede: 'Satu lab komputer BINUS punya sekitar 40 PC dan dua asisten lab. Kalau mahasiswa bingung, satu-satunya cara bertanya adalah angkat tangan atau memanggil asisten, di depan semua orang.',
    stats: [
      { value: '3 dari 4', text: 'mahasiswa yang bingung di dua kelas yang kami amati memilih diam daripada angkat tangan' },
      { value: '64%', text: 'dari 250 mahasiswa yang kami survei kadang memilih tidak bertanya, padahal sedang bingung' },
      { value: '69%', text: 'perlu tahu urutan antrean untuk memperkirakan berapa lama menunggu' },
    ],
    assistants: 'Kedua asisten lab yang kami wawancarai dipanggil berkali-kali setiap sesi, sering untuk pertanyaan yang baru saja mereka jawab di PC lain.',
    source: 'Survei 250 mahasiswa Computer Science BINUS dalam dua putaran: 45 orang pada 27 November dan 205 orang pada 28 November sampai 10 Desember 2026; % yang setuju (4 atau 5). Observasi kelas LA08 dan LB08, 60 mahasiswa, September sampai November 2026. Wawancara dengan dua asisten lab, 9 November 2026.',
  },
  how: {
    title: 'Satu klik mengirim Flare',
    lede: 'Mercusoar berjalan di setiap PC lab. Angkat tangan diganti dengan permintaan pribadi di layar mahasiswa sendiri.',
    steps: [
      {
        title: 'Bertanya secara pribadi',
        text: 'Mahasiswa di PC 14 menulis pertanyaan singkat, menambahkan nomor tugas kalau tahu, lalu mengklik Send a Flare. Tidak ada yang muncul di layar teman sekelasnya. Membatalkan Flare selalu minta konfirmasi dulu, jadi salah klik tidak membuat urutan antrean hilang.',
        img: 'student-send-flare',
        alt: 'Layar mahasiswa dengan nomor tugas 3, pertanyaan “my CSS file is not loading” dan tombol Send a Flare',
      },
      {
        title: 'Dibantu sesuai urutan',
        text: 'Flare menyala di Lab Chart milik asisten, peta langsung dari 40 kursi. Flare paling lama didahulukan, dan satu asisten mengambilnya supaya asisten lain tidak ikut datang. Mengembalikan Flare ke antrean juga minta konfirmasi dulu.',
        img: 'assistant-console',
        alt: 'Konsol asisten: Lab Chart 40 kursi di kiri, antrean Flare dengan waktu tunggu di kanan',
      },
      {
        title: 'Melihat layar, dengan izin',
        text: 'Asisten yang mengambil Flare bisa meminta untuk melihat layar mahasiswa itu. Tidak ada yang ditampilkan sampai mahasiswa menekan Allow, dan bilah dengan tombol Stop tetap ada di layarnya. Asisten melihat layarnya secara langsung, mengirim petunjuk yang hanya dilihat mahasiswa itu, dan setelah Allow kedua bisa mengklik dan mengetik untuk menunjukkan perbaikannya. Di Wi-Fi yang lambat, gambarnya sedikit buram, tapi tidak tertinggal.',
        img: 'beam-view',
        alt: 'Beam: editor kode PC 14 ditampilkan langsung ke asisten, dengan tombol Request control, Minimize dan Stop serta petunjuk yang sudah dikirim',
      },
      {
        title: 'Belajar bersama',
        text: 'Kalau pertanyaan yang sama terus muncul, asisten menampilkannya di proyektor tanpa nomor PC. Satu kelas ikut belajar, dan mahasiswanya tetap anonim.',
        img: 'projector-view',
        alt: 'Tampilan proyektor yang hanya menunjukkan teks pertanyaan, tanpa nomor PC',
      },
    ],
    caption: 'Tangkapan layar dari aplikasi yang sudah berjalan, dengan mahasiswa simulasi.',
  },
  rules: {
    title: 'Empat aturan yang dijaga aplikasi',
    lede: 'Aplikasi kelas seperti Veyon, NetSupport School dan LanSchool dibuat untuk pengawasan: pengajar bisa membuka layar mana pun tanpa izin. Mercusoar dibangun di atas empat aturan, dan kode hub yang menegakkannya.',
    built: 'Sudah dibuat',
    planned: 'Direncanakan',
    items: [
      { name: 'Pribadi sejak awal', built: true, text: 'Mahasiswa hanya menerima Flare miliknya sendiri. Hanya asisten yang melihat nomor PC.' },
      { name: 'Adil sejak awal', built: true, text: 'Flare paling lama didahulukan. Hanya asisten yang mengambil Flare yang bisa menyelesaikannya.' },
      { name: 'Izin sebelum akses', built: true, text: 'Asisten hanya bisa melihat layar setelah mahasiswa menyetujui, dan mengendalikannya hanya setelah persetujuan kedua. Bilah dengan tombol Stop tetap ada di layar mahasiswa selama itu.' },
      { name: 'Hanya jaringan lokal', built: true, text: 'Semua pesan tetap di jaringan lab. Tidak ada yang dikirim ke internet.' },
    ],
  },
  download: {
    title: 'Dapatkan Mercusoar',
    lede: 'Gratis untuk Windows 10 dan 11, 64-bit.',
    button: 'Unduh untuk Windows',
    checking: 'Memeriksa versi terbaru…',
    version: 'Versi',
    published: 'Dirilis',
    noRelease: 'Installer pertama sedang dirilis. Sementara itu, kamu bisa menjalankan Mercusoar dari source code.',
    error: 'Versi terbaru tidak bisa diperiksa. Tombolnya tetap mengunduh installer terbaru.',
    stepsTitle: 'Cara memasang',
    steps: [
      'Jalankan Mercusoar-Setup-x64.exe. Aplikasi terpasang untuk akunmu saja, jadi tidak perlu hak admin.',
      'Kalau Windows menampilkan “Windows protected your PC”, klik More info, lalu Run anyway. Installer-nya belum punya tanda tangan digital.',
      'Untuk mencoba di satu laptop, buka Mercusoar dua kali. Jadikan jendela pertama Lab assistant, Front (PC 1), yang menjalankan hub. Gabung dari jendela kedua sebagai mahasiswa.',
      'Untuk demo, klik Add 5 simulated students di layar asisten untuk mengisi lab. Tunjukkan kendali layar dengan mahasiswa di laptop kedua. Pakai versi yang sama di semua PC; tekan Alt untuk mengambil kembali keyboard-mu.',
    ],
    more: 'Cara lain untuk melihat',
    links: {
      releases: 'Semua versi dan file .msi',
      checksums: 'Checksum SHA-256',
      source: 'Jalankan dari source code',
      prototype: 'Prototipe yang bisa diklik',
      figma: 'File desain Figma',
    },
  },
  makers: {
    title: 'Dibuat oleh empat mahasiswa BINUS',
    lede: 'Mahasiswa Computer Science di BINUS University, mendesain untuk lab tempat kami sendiri belajar.',
    people: [
      { name: 'Steven Widinata', role: 'Ketua tim, hub dan keamanan' },
      { name: 'Jonathan Jeheskiel', role: 'Aplikasi dan antarmuka' },
      { name: 'Elxinvy Caitlyn Gunawan', role: 'Riset pengguna dan desain' },
      { name: 'Moses Joshua Lesmana', role: 'Validasi dan pengujian' },
    ],
  },
  competition: {
    title: 'Juara 2 di STACK 2026',
    lede: 'Kami membuat Mercusoar untuk STACK 2026 oleh GDGoC ITB, di Case 1: Smarter Campus and Learning.',
    timelineTitle: 'Sejauh ini',
    timeline: [
      { date: '27 Sep – 9 Nov', text: 'Mengamati kelas LA08 dan LB08' },
      { date: '9 Nov', text: 'Mewawancarai dua asisten lab BINUS' },
      { date: '27 Nov', text: 'Menyurvei 45 mahasiswa Computer Science' },
      { date: '28 Nov – 10 Des', text: 'Menyurvei 205 mahasiswa lagi, total 250' },
      { date: '12 – 15 Des', text: 'Uji coba mini-lab dengan 6 sampai 10 teman sekelas' },
      { date: '17 Des', text: 'Versi 0.4.0 dan 0.5.0: kendali layar dengan persetujuan kedua, Beam yang tetap langsung di jaringan lambat, dan pertanyaan di setiap Flare' },
      { date: '18 Des', text: 'Versi 0.5.1 dan 0.5.2: mahasiswa melihat nomor antreannya, dan Logbook yang diekspor terbuka dengan satu klik' },
      { date: '19 Des', text: 'Final Day, Mercusoar meraih juara 2' },
    ],
    nextTitle: 'Berikutnya',
    next: [
      'Ringkasan sesi dari Logbook, yang menunjukkan tugas mana yang paling menyulitkan mahasiswa',
      'Tata letak ruangan untuk setiap lab, dan tersambung lagi setelah restart',
      'Uji coba di lab BINUS sungguhan',
    ],
  },
  footer: {
    line: 'Mercusoar, tim BINUS University di STACK 2026 oleh GDGoC ITB',
    top: 'Kembali ke permukaan',
    code: 'Source code aplikasi',
    site: 'Source code website',
  },
};

const REPO = 'Jonathanjeheskiel/Mercusoar';
export const REPO_URL = `https://github.com/${REPO}`;
export const RELEASES_URL = `${REPO_URL}/releases`;
export const DOWNLOAD_URL = `${REPO_URL}/releases/latest/download/Mercusoar-Setup-x64.exe`;
export const CHECKSUMS_URL = `${REPO_URL}/releases/latest/download/SHA256SUMS.txt`;
export const SOURCE_URL = `${REPO_URL}#getting-started`;
// The list endpoint answers [] when nothing is published (releases/latest would answer 404)
export const RELEASE_API = `https://api.github.com/repos/${REPO}/releases?per_page=10`;
export const PROTOTYPE_URL = 'https://mercusoar-prototype.vercel.app';
export const FIGMA_URL = 'https://www.figma.com/design/MVSDxDAubJHTvxX75jbAkN';
export const SITE_REPO_URL = 'https://github.com/StevenWidinata/mercusoar-web';
