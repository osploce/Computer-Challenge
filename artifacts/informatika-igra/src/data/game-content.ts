export const LEVELS = [
  { id: "osmosmjerka", name: "Osmosmjerka", icon: "Grid3x3", color: "from-cyan-500 to-blue-600", description: "Pronađi skrivene pojmove u mreži slova!", difficulty: 1 },
  { id: "memory", name: "Memory", icon: "SquareStack", color: "from-purple-500 to-pink-600", description: "Pronađi parove računalnih pojmova!", difficulty: 2 },
  { id: "vjesala", name: "Vješala", icon: "User", color: "from-emerald-500 to-teal-600", description: "Pogodi pojam slovo po slovo!", difficulty: 3 },
  { id: "razvrstavanje", name: "Razvrstavanje", icon: "LayoutGrid", color: "from-orange-500 to-red-600", description: "Razvrstaj pojmove u ispravne kategorije!", difficulty: 4 },
  { id: "krizaljka", name: "Križaljka", icon: "Hash", color: "from-yellow-500 to-amber-600", description: "Popuni križaljku računalnim pojmovima!", difficulty: 5 },
  { id: "utrka", name: "Utrka Tipkanja", icon: "Keyboard", color: "from-lime-500 to-green-600", description: "Utrkuj se u brzini tipkanja!", difficulty: 6 },
  { id: "kviz", name: "Kviz", icon: "HelpCircle", color: "from-sky-500 to-indigo-600", description: "Odgovori na pitanja iz informatike!", difficulty: 7 },
  { id: "pacman", name: "Pacman Labirint", icon: "Navigation", color: "from-yellow-400 to-orange-500", description: "Navigiraj labirintom i skupi točne odgovore!", difficulty: 8 },
  { id: "milionar", name: "Milijunaš", icon: "DollarSign", color: "from-amber-500 to-yellow-600", description: "Koliko daleko možeš doći?", difficulty: 9 },
  { id: "escape_room", name: "Escape Room", icon: "Lock", color: "from-rose-500 to-red-700", description: "Rješavaj zagonetke i pobjegni iz sobe!", difficulty: 10 },
];

export const WORD_SEARCH_WORDS = [
  { word: "MIŠ", hint: "Pokazivački uređaj" },
  { word: "EKRAN", hint: "Zaslon računala" },
  { word: "RAM", hint: "Radna memorija" },
  { word: "CPU", hint: "Procesor" },
  { word: "USB", hint: "Vrsta priključka" },
  { word: "WIFI", hint: "Bežična mreža" },
  { word: "DISK", hint: "Uređaj za pohranu" },
  { word: "VIRUS", hint: "Zlonamjerni program" },
  { word: "KLIK", hint: "Akcija mišem" },
  { word: "PIKSEL", hint: "Najmanji element slike" },
];

export const MEMORY_PAIRS = [
  { id: "cpu", term: "CPU", definition: "Procesor" },
  { id: "ram", term: "RAM", definition: "Radna memorija" },
  { id: "hdd", term: "HDD", definition: "Tvrdi disk" },
  { id: "gpu", term: "GPU", definition: "Grafička kartica" },
  { id: "usb", term: "USB", definition: "Priključak" },
  { id: "lan", term: "LAN", definition: "Lokalna mreža" },
  { id: "os", term: "OS", definition: "Operacijski sustav" },
  { id: "bios", term: "BIOS", definition: "Osnovni sustav" },
];

export const HANGMAN_WORDS = [
  { word: "TIPKOVNICA", hint: "Uređaj za unos teksta" },
  { word: "PROCESOR", hint: "Mozak računala" },
  { word: "MEMORIJA", hint: "Privremena pohrana podataka" },
  { word: "MONITOR", hint: "Zaslon računala" },
  { word: "INTERNET", hint: "Globalna mreža" },
  { word: "PROGRAM", hint: "Skup naredbi" },
  { word: "DATOTEKA", hint: "Pohranjen dokument" },
  { word: "MAPA", hint: "Direktorij datoteka" },
  { word: "VIRUS", hint: "Štetni program" },
  { word: "PISAČ", hint: "Uređaj za ispis" },
];

export const SORT_CATEGORIES = {
  name: "Razvrstaj prema vrsti",
  categories: ["Ulazni uređaji", "Izlazni uređaji", "Pohrana podataka"],
  items: [
    { id: "1", text: "Tipkovnica", category: "Ulazni uređaji" },
    { id: "2", text: "Monitor", category: "Izlazni uređaji" },
    { id: "3", text: "Miš", category: "Ulazni uređaji" },
    { id: "4", text: "Pisač", category: "Izlazni uređaji" },
    { id: "5", text: "Tvrdi disk", category: "Pohrana podataka" },
    { id: "6", text: "Mikrofon", category: "Ulazni uređaji" },
    { id: "7", text: "Zvučnici", category: "Izlazni uređaji" },
    { id: "8", text: "USB stick", category: "Pohrana podataka" },
    { id: "9", text: "Skener", category: "Ulazni uređaji" },
    { id: "10", text: "CD-ROM", category: "Pohrana podataka" },
  ],
};

// Crossword with 4 proper chain intersections:
// CPU  across row=4, col=2  C(4,2) P(4,3) U(4,4)
// USB  down   col=4, row=4  U(4,4) S(5,4) B(6,4)  — intersects CPU at U(4,4)
// DISK across row=5, col=2  D(5,2) I(5,3) S(5,4) K(5,5) — intersects USB at S(5,4)
// KLIK down   col=5, row=5  K(5,5) L(6,5) I(7,5) K(8,5) — intersects DISK at K(5,5)
// MIŠ  across row=7, col=4  M(7,4) I(7,5) Š(7,6) — intersects KLIK at I(7,5)
export const CROSSWORD_DATA = {
  words: [
    { word: "CPU",  clue: "Procesor — mozak računala (1-vodoravno)",             row: 4, col: 2, direction: "across" as const, number: 1 },
    { word: "USB",  clue: "Vrsta priključka za uređaje (2-okomito)",              row: 4, col: 4, direction: "down"   as const, number: 2 },
    { word: "DISK", clue: "Uređaj za pohranu podataka (3-vodoravno)",             row: 5, col: 2, direction: "across" as const, number: 3 },
    { word: "KLIK", clue: "Radnja pritiskom na tipku miša (4-okomito)",           row: 5, col: 5, direction: "down"   as const, number: 4 },
    { word: "MIŠ",  clue: "Ulazni uređaj za pomicanje pokazivača (5-vodoravno)", row: 7, col: 4, direction: "across" as const, number: 5 },
  ],
};

export const QUIZ_QUESTIONS = [
  {
    question: "Što je CPU?",
    options: ["Grafička kartica", "Procesor", "Radna memorija", "Tvrdi disk"],
    correct: 1,
    hint: "Ovo je 'mozak' računala koji obrađuje podatke.",
  },
  {
    question: "Što znači kratica RAM?",
    options: ["Random Access Memory", "Read All Memory", "Remote Access Mode", "Rapid Array Module"],
    correct: 0,
    hint: "Ovo je vrsta memorije kojoj se može pristupiti nasumično.",
  },
  {
    question: "Koji od ovih je ulazni uređaj?",
    options: ["Monitor", "Pisač", "Zvučnici", "Tipkovnica"],
    correct: 3,
    hint: "Ulazni uređaji šalju podatke U računalo.",
  },
  {
    question: "Što je internet?",
    options: ["Program", "Globalna mreža računala", "Operacijski sustav", "Vrsta procesora"],
    correct: 1,
    hint: "Mislite na globalnu mrežu koja povezuje milijarde uređaja.",
  },
  {
    question: "Koji je najmanji element digitalne slike?",
    options: ["Bajt", "Bit", "Piksel", "Megabajt"],
    correct: 2,
    hint: "Naziv dolazi od 'picture element'.",
  },
  {
    question: "Što je operacijski sustav?",
    options: ["Vrsta virusa", "Program koji upravlja računalom", "Baza podataka", "Vrsta mreže"],
    correct: 1,
    hint: "Primjeri su Windows, macOS i Linux.",
  },
  {
    question: "Koliko bitova ima jedan bajt?",
    options: ["4", "16", "8", "2"],
    correct: 2,
    hint: "Ovo je standardna veličina za osnovnu jedinicu digitalnih informacija.",
  },
  {
    question: "Što je URL?",
    options: ["Vrsta virusa", "Adresa web stranice", "Programski jezik", "Vrsta memorije"],
    correct: 1,
    hint: "Uniform Resource Locator — adresa na internetu.",
  },
  {
    question: "Što je phishing?",
    options: ["Vrsta igre", "Vrsta kibernetičke prijevare", "Programski jezik", "Pohrana podataka"],
    correct: 1,
    hint: "Napadači se lažno predstavljaju kako bi ukrali podatke.",
  },
  {
    question: "Što je cloud računarstvo?",
    options: ["Računarstvo u avionima", "Korištenje resursa putem interneta", "Vrsta procesora", "Program za crtanje"],
    correct: 1,
    hint: "Pohrana i obrada podataka na udaljenim poslužiteljima.",
  },
];

export const MILIONAR_QUESTIONS = [
  { question: "Što je miš?", options: ["Životinja", "Ulazni uređaj", "Program", "Mreža"], correct: 1, value: 100, hint: "Koristimo ga za pomicanje pokazivača." },
  { question: "Što je tipkovnica?", options: ["Izlazni uređaj", "Pohrana", "Ulazni uređaj", "Mreža"], correct: 2, value: 200, hint: "Ima tipke s pismenima." },
  { question: "Što je monitor?", options: ["Ulazni uređaj", "Izlazni uređaj", "Pohrana", "Procesor"], correct: 1, value: 500, hint: "Na njemu vidimo sliku." },
  { question: "Što znači 'CPU'?", options: ["Color Processing Unit", "Central Processing Unit", "Computer Power Unit", "Core Program Utility"], correct: 1, value: 1000, hint: "C = Central, P = Processing, U = Unit" },
  { question: "Koji operacijski sustav koriste Apple računala?", options: ["Windows", "Linux", "macOS", "Android"], correct: 2, value: 2000, hint: "Koriste ga Mac računala." },
  { question: "Što je RAM?", options: ["Tvrdi disk", "Procesor", "Radna memorija", "Grafička kartica"], correct: 2, value: 4000, hint: "Privremena memorija za pokrenute programe." },
  { question: "Koji protokol koristimo za web?", options: ["FTP", "SMTP", "HTTP", "SSH"], correct: 2, value: 8000, hint: "HyperText Transfer Protocol" },
  { question: "Što je baza podataka?", options: ["Vrsta virusa", "Organizirana zbirka podataka", "Operacijski sustav", "Mrežni protokol"], correct: 1, value: 16000, hint: "Primjeri su MySQL i PostgreSQL." },
  { question: "Što je algoritam?", options: ["Matematička formula", "Niz koraka za rješavanje problema", "Vrsta računala", "Mrežni uređaj"], correct: 1, value: 32000, hint: "Skup uputa koje računalo slijedi." },
  { question: "Što je kriptiranje?", options: ["Brisanje podataka", "Pretvaranje podataka u šifrirani oblik", "Kopiranje podataka", "Komprimiranje podataka"], correct: 1, value: 64000, hint: "Štiti podatke od neovlaštenog pristupa." },
  { question: "Što je IPv4 adresa?", options: ["Vrsta virusa", "Identifikator uređaja u mreži", "Programski jezik", "Baza podataka"], correct: 1, value: 125000, hint: "Npr. 192.168.1.1" },
  { question: "Što je strojno učenje?", options: ["Učenje tipkanja", "Grana UI gdje algoritmi uče iz podataka", "Programiranje robota", "Vrsta mreže"], correct: 1, value: 1000000, hint: "Grana umjetne inteligencije." },
];

export const ESCAPE_PUZZLES = [
  {
    id: 1,
    title: "Binarni broj",
    description: "Dekodiraj ovaj binarni broj:",
    content: "1010",
    question: "Koji decimalni broj prikazuje?",
    options: ["8", "9", "10", "12"],
    correct: 2,
    hint: "1×8 + 0×4 + 1×2 + 0×1 = ?",
  },
  {
    id: 2,
    title: "Tipkovnički prečaci",
    description: "Koji prečac koristimo za KOPIRANJE?",
    content: "CTRL + ?",
    question: "Koju tipku koristimo uz CTRL?",
    options: ["X", "C", "V", "Z"],
    correct: 1,
    hint: "C kao 'Copy' (kopiranje na engleskom).",
  },
  {
    id: 3,
    title: "Logička operacija",
    description: "Izračunaj logičku operaciju:",
    content: "ISTINA I ISTINA = ?",
    question: "Koji je rezultat operacije AND?",
    options: ["LAŽ", "ISTINA", "Neodređeno", "Pogreška"],
    correct: 1,
    hint: "AND vraća ISTINU samo ako su OBA uvjeta istinita.",
  },
  {
    id: 4,
    title: "Kratice",
    description: "Što znači kratica 'HW'?",
    content: "HW = ?",
    question: "HW je kratica za...",
    options: ["Hard Work", "Hardware", "Home Wireless", "High Web"],
    correct: 1,
    hint: "Suprotno od SW (Software).",
  },
  {
    id: 5,
    title: "Pohrana podataka",
    description: "Koliko bajtova ima 1 kilobajt?",
    content: "1 KB = ? B",
    question: "Koliko je to bajtova?",
    options: ["100", "500", "1000", "1024"],
    correct: 3,
    hint: "U računalnoj tehnici koristimo potencije broja 2.",
  },
];

export const TYPING_WORDS = [
  "tipkovnica", "procesor", "memorija", "monitor", "internet",
  "program", "datoteka", "operacijski", "sustav", "mreža",
  "pisač", "skener", "zvučnik", "mikrofon", "grafika",
  "algoritam", "baza", "podatak", "sigurnost", "lozinka",
];

// 4 options per question: correct + 3 wrong. correct index is always 0 (shuffled at runtime).
export const PACMAN_QUESTIONS = [
  {
    question: "Što je miš?",
    options: ["Ulazni uređaj", "Izlazni uređaj", "Pohrana podataka", "Bežična mreža"],
    correct: 0,
  },
  {
    question: "Što znači RAM?",
    options: ["Radna memorija", "Tvrdi disk", "Grafička kartica", "Procesor"],
    correct: 0,
  },
  {
    question: "Koji je 'mozak' računala?",
    options: ["CPU", "USB", "RAM", "WiFi"],
    correct: 0,
  },
  {
    question: "Što je monitor?",
    options: ["Izlazni uređaj", "Ulazni uređaj", "Pohrana", "Procesor"],
    correct: 0,
  },
  {
    question: "Što je WiFi?",
    options: ["Bežična mreža", "Vrsta virusa", "Programski jezik", "Vrsta memorije"],
    correct: 0,
  },
];

// 4 dot positions per question (all on valid maze cells)
// Maze valid cells (value=0): row1: 1-3,5-9 | row3: 1-9 | row5: 1-3,5,7-9 | row7: 1-9 | row9: 1-9
export const PACMAN_DOT_POSITIONS: [number, number][][] = [
  [[1, 1], [1, 9], [3, 1], [3, 9]],
  [[1, 2], [1, 7], [7, 2], [7, 7]],
  [[3, 3], [3, 7], [9, 3], [9, 7]],
  [[5, 1], [5, 9], [7, 1], [7, 9]],
  [[9, 1], [9, 4], [9, 6], [9, 9]],
];

// 4 distinct colors for the 4 option dots
export const DOT_OPTION_COLORS = ["#00e5ff", "#ff4081", "#76ff03", "#ffea00"];
