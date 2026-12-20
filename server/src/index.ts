import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";

const app = express();
app.use(cors());
app.use(express.json());

const BOOKINGS_FILE = path.join(process.cwd(), "bookings.json");

type Slot = { date: string; time: string };

export const COUNSELLORS = [
  // STEM
  {
    id: "stem-1",
    name: "Rohan Deshmukh",
    title: "CS & Robotics admissions advisor · Bachelors & Masters",
    category: "STEM",
    city: "United States",
    office: "US East & West Coast Desk",
    experience: 8,
    fee: 2800,
    rating: 99,
    stories: 312,
    color: "#28328c",
    exams: ["Common App", "MS CS SOP", "Research Essays", "Bachelors", "Masters"],
    slots: [
      { date: "2026-12-20", time: "18:00" },
      { date: "2026-12-21", time: "19:30" },
    ],
  },
  {
    id: "stem-2",
    name: "Ananya Sen",
    title: "Engineering & AI mentor · Masters focus",
    category: "STEM",
    city: "Europe",
    office: "ETH / TU Munich / Delft Desk",
    experience: 6,
    fee: 2200,
    rating: 97,
    stories: 194,
    color: "#0f5fd7",
    exams: ["TU/ETH Dossiers", "CV & Motivation", "Scholarships", "Masters"],
    slots: [
      { date: "2026-12-21", time: "17:00" },
      { date: "2026-12-22", time: "18:30" },
    ],
  },

  // Design
  {
    id: "des-1",
    name: "Kavya Nair",
    title: "Industrial & UI/UX portfolio coach · Bachelors & Masters",
    category: "Design",
    city: "United Kingdom",
    office: "UAL / RCA / GSA Desk",
    experience: 9,
    fee: 2600,
    rating: 98,
    stories: 245,
    color: "#c2410c",
    exams: ["UCAS", "Portfolio Critique", "Interview Prep", "Bachelors", "Masters"],
    slots: [
      { date: "2026-12-20", time: "17:30" },
      { date: "2026-12-22", time: "16:00" },
    ],
  },
  {
    id: "des-2",
    name: "Devika Malhotra",
    title: "Architecture & spatial design advisor · UG focus",
    category: "Design",
    city: "Singapore",
    office: "SUTD / NUS Arch Desk",
    experience: 5,
    fee: 1900,
    rating: 96,
    stories: 128,
    color: "#0e7490",
    exams: ["Portfolio Review", "Design Statements", "Bachelors"],
    slots: [{ date: "2026-12-23", time: "18:00" }],
  },

  // Business & Econ
  {
    id: "biz-1",
    name: "Siddharth Menon",
    title: "Quantitative Econ & Finance mentor · Bachelors & Masters",
    category: "Business & Econ",
    city: "United Kingdom",
    office: "LSE / Warwick / Oxbridge Desk",
    experience: 10,
    fee: 3500,
    rating: 99,
    stories: 405,
    color: "#1d4ed8",
    exams: ["UCAS", "TMUA / MAT", "Personal Statement", "Bachelors", "Masters"],
    slots: [
      { date: "2026-12-20", time: "19:00" },
      { date: "2026-12-21", time: "16:30" },
    ],
  },
  {
    id: "biz-2",
    name: "Niharika Joshi",
    title: "MiM & analytics admissions strategist · Masters focus",
    category: "Business & Econ",
    city: "Europe",
    office: "HEC / LBS / Bocconi Desk",
    experience: 7,
    fee: 3000,
    rating: 97,
    stories: 221,
    color: "#047857",
    exams: ["GMAT Strategy", "MiM Essays", "Mock Interviews", "Masters"],
    slots: [{ date: "2026-12-22", time: "19:00" }],
  },

  // Liberal Arts
  {
    id: "la-1",
    name: "Tara Chatterjee",
    title: "Liberal arts & narrative essay coach · Bachelors focus",
    category: "Liberal Arts",
    city: "India (Liberal Arts)",
    office: "Ashoka / Krea / FLAME Desk",
    experience: 7,
    fee: 1600,
    rating: 98,
    stories: 289,
    color: "#7c3aed",
    exams: ["Common App", "Supplementals", "On-the-Spot Essays", "Bachelors"],
    slots: [
      { date: "2026-12-20", time: "16:00" },
      { date: "2026-12-21", time: "18:00" },
    ],
  },
  {
    id: "la-2",
    name: "Kabir Sethi",
    title: "Humanities & interdisciplinary advisor · UG & PG",
    category: "Liberal Arts",
    city: "United States",
    office: "LACs & Ivy Supplementals",
    experience: 11,
    fee: 3800,
    rating: 99,
    stories: 360,
    color: "#b45309",
    exams: ["ED/EA Strategy", "Financial Aid", "Bachelors", "Masters"],
    slots: [{ date: "2026-12-23", time: "17:00" }],
  },

  // Law & Policy
  {
    id: "law-1",
    name: "Meghna Kulkarni",
    title: "Public policy & MPP/MPA advisor · Masters focus",
    category: "Law & Policy",
    city: "Singapore",
    office: "LKYSPP / Global Policy Desk",
    experience: 8,
    fee: 2700,
    rating: 98,
    stories: 176,
    color: "#334155",
    exams: ["SOP Editing", "Policy Essays", "Scholarships", "Masters"],
    slots: [{ date: "2026-12-21", time: "20:00" }],
  },
  {
    id: "law-2",
    name: "Aarav Kapoor",
    title: "International law & LLB/LLM mentor · Bachelors & Masters",
    category: "Law & Policy",
    city: "United Kingdom",
    office: "LNAT / LLM Applications",
    experience: 6,
    fee: 2400,
    rating: 96,
    stories: 142,
    color: "#991b1b",
    exams: ["LNAT", "Personal Statement", "Bachelors", "Masters"],
    slots: [{ date: "2026-12-22", time: "17:30" }],
  },
];

function readBookings(): any[] {
  try {
    if (!fs.existsSync(BOOKINGS_FILE)) return [];
    return JSON.parse(fs.readFileSync(BOOKINGS_FILE, "utf-8"));
  } catch {
    return [];
  }
}

function writeBookings(bookings: any[]) {
  fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2));
}

function todayYmd() {
  return new Date().toISOString().slice(0, 10);
}

app.get("/api/counsellors", (req, res) => {
  const {
    city = "",
    cat = "",
    q = "",
    sort = "rating",
    maxFee = "",
    minExp = "",
    today = "",
  } = req.query as Record<string, string>;

  const bookings = readBookings();
  const todayStr = todayYmd();

  let result = COUNSELLORS.map((c) => {
    const taken = new Set(
      bookings
        .filter((b) => b.counsellorId === c.id)
        .map((b) => `${b.date}|${b.time}`)
    );
    const available: Slot[] = c.slots.filter(
      (s) => !taken.has(`${s.date}|${s.time}`)
    );
    return { ...c, next: available[0] ?? null };
  });

  if (city) {
    result = result.filter((c) => c.city.toLowerCase() === city.toLowerCase());
  }
  if (cat) {
    result = result.filter((c) => c.category.toLowerCase() === cat.toLowerCase());
  }
  if (maxFee) {
    result = result.filter((c) => c.fee <= Number(maxFee));
  }
  if (minExp) {
    result = result.filter((c) => c.experience >= Number(minExp));
  }
  if (today === "true" || today === "1") {
    result = result.filter((c) => c.next && c.next.date === todayStr);
  }
  if (q.trim()) {
    const terms = q.toLowerCase().trim().split(/\s+/);
    result = result.filter((c) => {
      const hay = [
        c.name,
        c.title,
        c.category,
        c.city,
        c.office,
        ...c.exams,
      ]
        .join(" ")
        .toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }

  if (sort === "fee") result.sort((a, b) => a.fee - b.fee);
  else if (sort === "experience") result.sort((a, b) => b.experience - a.experience);
  else result.sort((a, b) => b.rating - a.rating);

  res.json(result);
});

app.get("/api/counsellors/:id/slots", (req, res) => {
  const c = COUNSELLORS.find((x) => x.id === req.params.id);
  if (!c) return res.status(404).json({ error: "Counsellor not found" });

  const bookings = readBookings();
  const taken = new Set(
    bookings
      .filter((b) => b.counsellorId === c.id)
      .map((b) => `${b.date}|${b.time}`)
  );

  res.json(
    c.slots.map((s) => ({
      ...s,
      booked: taken.has(`${s.date}|${s.time}`),
    }))
  );
});

app.post("/api/bookings", (req, res) => {
  const { counsellorId, date, time, name, email, phone, notes } = req.body || {};
  if (!counsellorId || !date || !time || !name) {
    return res.status(400).json({ error: "Missing required booking fields" });
  }

  const bookings = readBookings();
  const booking = {
    id: `bk-${Date.now()}`,
    counsellorId,
    date,
    time,
    name,
    email: email || "",
    phone: phone || "",
    notes: notes || "",
    createdAt: new Date().toISOString(),
  };

  bookings.push(booking);
  writeBookings(bookings);
  res.status(201).json(booking);
});

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`CollegeConnect server listening on http://localhost:${PORT}`);
});