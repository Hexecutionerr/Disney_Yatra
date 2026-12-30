// Converts a title string into a clean URL-friendly slug
export const createSlug = (text) =>
  String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

// Generates a readable unique-style booking code like DY-2027-482193
export const generateBookingCode = () => {
  const year = new Date().getFullYear();
  const randomPart = Math.floor(100000 + Math.random() * 900000);
  return `DY-${year}-${randomPart}`;
};
