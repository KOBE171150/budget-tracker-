"use client";
import Header from "../components/Header";
import TabBar from "../components/TabBar";
import ThemeProvider from "../components/ThemeProvider";
import { useEffect, useState } from "react";
import { useStore } from "../store/useStore";

export default function ClientLayout({ children }) {
  const initCloud = useStore(state => state.initCloud);
  const initAuth = useStore(state => state.initAuth);
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
    initAuth();
    initCloud();
  }, [initAuth, initCloud]);

  if (!mounted) return null; // Avoid hydration mismatch

  return (
    <ThemeProvider>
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
