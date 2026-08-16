export type Governorate = { id: string; ar: string; en: string; shipping: number };

/** All 27 Egyptian governorates with flat shipping in EGP. */
export const GOVERNORATES: Governorate[] = [
  { id: "cairo", ar: "القاهرة", en: "Cairo", shipping: 60 },
  { id: "giza", ar: "الجيزة", en: "Giza", shipping: 60 },
  { id: "alexandria", ar: "الإسكندرية", en: "Alexandria", shipping: 60 },
  { id: "qalyubia", ar: "القليوبية", en: "Qalyubia", shipping: 70 },
  { id: "sharqia", ar: "الشرقية", en: "Sharqia", shipping: 70 },
  { id: "dakahlia", ar: "الدقهلية", en: "Dakahlia", shipping: 70 },
  { id: "beheira", ar: "البحيرة", en: "Beheira", shipping: 70 },
  { id: "gharbia", ar: "الغربية", en: "Gharbia", shipping: 70 },
  { id: "monufia", ar: "المنوفية", en: "Monufia", shipping: 70 },
  { id: "kafr-el-sheikh", ar: "كفر الشيخ", en: "Kafr El Sheikh", shipping: 70 },
  { id: "damietta", ar: "دمياط", en: "Damietta", shipping: 70 },
  { id: "port-said", ar: "بورسعيد", en: "Port Said", shipping: 75 },
  { id: "ismailia", ar: "الإسماعيلية", en: "Ismailia", shipping: 75 },
  { id: "suez", ar: "السويس", en: "Suez", shipping: 75 },
  { id: "north-sinai", ar: "شمال سيناء", en: "North Sinai", shipping: 95 },
  { id: "south-sinai", ar: "جنوب سيناء", en: "South Sinai", shipping: 95 },
  { id: "red-sea", ar: "البحر الأحمر", en: "Red Sea", shipping: 90 },
  { id: "faiyum", ar: "الفيوم", en: "Faiyum", shipping: 75 },
  { id: "beni-suef", ar: "بني سويف", en: "Beni Suef", shipping: 75 },
  { id: "minya", ar: "المنيا", en: "Minya", shipping: 80 },
  { id: "asyut", ar: "أسيوط", en: "Asyut", shipping: 80 },
  { id: "sohag", ar: "سوهاج", en: "Sohag", shipping: 85 },
  { id: "qena", ar: "قنا", en: "Qena", shipping: 85 },
  { id: "luxor", ar: "الأقصر", en: "Luxor", shipping: 85 },
  { id: "aswan", ar: "أسوان", en: "Aswan", shipping: 90 },
  { id: "new-valley", ar: "الوادي الجديد", en: "New Valley", shipping: 95 },
  { id: "matrouh", ar: "مطروح", en: "Matrouh", shipping: 50 },
];

export const FREE_SHIPPING_THRESHOLD = 1500;

export function shippingFor(governorateId: string, subtotalAfterDiscount: number): number {
  if (subtotalAfterDiscount >= FREE_SHIPPING_THRESHOLD) return 0;
  const g = GOVERNORATES.find((g) => g.id === governorateId);
  return g ? g.shipping : 80;
}
