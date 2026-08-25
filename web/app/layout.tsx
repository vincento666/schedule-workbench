import type { ReactNode } from "react";
import "./globals.css";
import { ThemeProvider } from "./theme-provider";

export const metadata = {
  title: "日程工作台原型",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
