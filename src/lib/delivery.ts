/**
 * Yalidine delivery tariffs (DA) by wilaya, from the provided price chart.
 * mode "home" = À domicile, mode "desk" = Stop Desk (office / bureau).
 */
export type DeliveryMode = "home" | "desk";

type Zone = { codes: number[]; home: number; desk: number };

const ZONES: Zone[] = [
  { codes: [16], home: 400, desk: 400 }, // Alger
  { codes: [9, 35, 42], home: 600, desk: 400 }, // Blida, Boumerdès, Tipaza
  {
    codes: [
      44, 46, 23, 5, 6, 34, 10, 2, 25, 36, 24, 18, 40, 29, 26, 43, 28, 27, 31,
      4, 48, 20, 19, 22, 21, 41, 38, 14, 15, 13,
    ],
    home: 700,
    desk: 400,
  },
  // includes new wilayas split from Biskra, Laghouat, Tébessa, Djelfa
  { codes: [7, 17, 39, 47, 3, 30, 12, 59, 62, 65, 68, 69], home: 850, desk: 550 },
  { codes: [57, 58, 51, 55], home: 900, desk: 500 },
  { codes: [49, 50, 52], home: 1300, desk: 850 },
  { codes: [1, 8, 32, 45, 60], home: 1350, desk: 900 }, // incl. El Abiodh Sidi Cheikh
  { codes: [56, 54, 53], home: 1500, desk: 1250 },
  { codes: [33, 11, 37], home: 1550, desk: 1300 },
  // new wilayas (2026 reform) mapped to their parent wilaya's zone
  { codes: [61, 63, 64, 66, 67], home: 700, desk: 400 },
];

export function getDeliveryPrice(wilayaLabel: string, mode: DeliveryMode | ""): number {
  if (!wilayaLabel || !mode) return 0;
  const code = parseInt(wilayaLabel.split(" - ")[0], 10);
  if (Number.isNaN(code)) return 0;
  const zone = ZONES.find((z) => z.codes.includes(code));
  if (!zone) return 700; // safe fallback
  return mode === "home" ? zone.home : zone.desk;
}

export const deliveryLabel = (mode: DeliveryMode | "") =>
  mode === "home" ? "Home (À domicile)" : mode === "desk" ? "Stop Desk (Office)" : "";
