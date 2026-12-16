import { Pixelify_Sans } from "next/font/google";
import "./globals.css";

const font = Pixelify_Sans({ subsets: ["latin"], variable: "--font" });
export const metadata = { title: "mia's winter wonderland" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={font.variable}>
      <body>{children}</body>
    </html>
  );
}
