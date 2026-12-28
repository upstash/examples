export type Item = {
  id: number;
  title: string;
  description: string;
  company: string;
  price: number;
};

export const items: Item[] = [
  { id: 1, title: "Desk lamp", company: "Lumen", price: 39.9, description: "An adjustable lamp with a warm light." },
  { id: 2, title: "Notebook", company: "Paperworks", price: 12.5, description: "A5, dotted, 192 pages." },
  { id: 3, title: "Coffee grinder", company: "Morning", price: 64, description: "A manual grinder with steel burrs." },
  { id: 4, title: "Water bottle", company: "Trailhead", price: 24, description: "Keeps water cold for 24 hours." },
  { id: 5, title: "Backpack", company: "Trailhead", price: 89, description: "20 liters, with a laptop sleeve." },
  { id: 6, title: "Wireless mouse", company: "Clickwise", price: 34, description: "Quiet buttons and a battery that lasts a year." },
  { id: 7, title: "Wool blanket", company: "Hearth", price: 75, description: "130 by 180 cm, woven from recycled wool." },
  { id: 8, title: "Plant pot", company: "Hearth", price: 18, description: "Terracotta, 14 cm, with a saucer." },
];

export const getItem = (id: number) => items.find((item) => item.id === id);
