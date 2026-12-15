import {
  Anek_Devanagari,
  Anek_Odia,
  Noto_Sans,
  Noto_Sans_Myanmar,
  Noto_Sans_Syloti_Nagri,
  Noto_Sans_Tirhuta,
} from "next/font/google";

// Static export hosts the fonts. Let the browser request only the scripts on this page.
const odia = Anek_Odia({
  subsets: ["oriya"],
  weight: ["400", "500"],
  variable: "--family-odia",
  display: "swap",
  preload: false,
});
const devanagari = Anek_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500"],
  variable: "--family-deva",
  display: "swap",
  preload: false,
});
const ipa = Noto_Sans({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--family-ipa",
  display: "swap",
  preload: false,
});
const nagri = Noto_Sans_Syloti_Nagri({
  subsets: ["syloti-nagri"],
  weight: "400",
  variable: "--family-nagri",
  display: "swap",
  preload: false,
});
const tirhuta = Noto_Sans_Tirhuta({
  subsets: ["tirhuta"],
  weight: "400",
  variable: "--family-tirhuta",
  display: "swap",
  preload: false,
});
const myanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  weight: "400",
  variable: "--family-myanmar",
  display: "swap",
  preload: false,
});
export const familyFonts = [odia, devanagari, ipa, nagri, tirhuta, myanmar]
  .map((font) => font.variable)
  .join(" ");
