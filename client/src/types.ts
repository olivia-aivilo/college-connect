export interface Slot { time: string; free: boolean }
export interface Counsellor {
  id: string; name: string; title: string; category: string; exams: string[]; languages: string[];
  experience: number; fee: number; rating: number; stories: number; city: string; office: string;
  color: string; bio: string; next: { date: string; time: string } | null;
}
export interface Booking { id: string; counsellorName: string; date: string; time: string }
export interface Filters { city: string; cat: string; q: string; sort: string; maxFee: string; minExp: string; today: boolean }
