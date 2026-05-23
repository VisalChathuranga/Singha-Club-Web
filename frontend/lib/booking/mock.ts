export type EquipmentItem = { id: "bat" | "pads" | "helmet" | "ball"; price: number };
export const EQUIPMENT: EquipmentItem[] = [
  { id: "bat", price: 300 },
  { id: "pads", price: 400 },
  { id: "helmet", price: 250 },
  { id: "ball", price: 200 },
];

export const COACH_PRICE = 1500;

export const formatTime = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  const period = h >= 12 && h < 24 ? "PM" : "AM";
  const hh = h === 0 || h === 24 ? 12 : h > 12 ? h - 12 : h;
  return `${String(hh).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;
};

export const formatLKR = (n: number) =>
  "LKR " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
