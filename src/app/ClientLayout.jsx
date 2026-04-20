"use client";
import Header from "../components/Header";
import TabBar from "../components/TabBar";
import ThemeProvider from "../components/ThemeProvider";
import { useEffect, useState } from "react";
import { useStore } from "../store/useStore";

export default function ClientLayout({ children }) {
  const initCloud = useStore(state => state.initCloud);
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
    initCloud();
  }, [initCloud]);

  if (!mounted) return null; // Avoid hydration mismatch

  return (
    <ThemeProvider>
      <div className="lighting-container">
        <div className="sun-ray"></div>
        <div className="ambient-glow-1"></div>
        <div className="ambient-glow-2"></div>
      </div>
      <div className="app-container">
        <Header />
        <main>
          {children}
        </main>
      </div>
      <TabBar />
    </ThemeProvider>
  );
}
