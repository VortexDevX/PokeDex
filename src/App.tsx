import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Header } from "./components/Header/Header";
import { HomePage } from "./pages/HomePage/HomePage";
import { PokemonDetail } from "./pages/PokemonDetail/PokemonDetail";
import { TypeChart } from "./pages/TypeChart/TypeChart";
import { Generations } from "./pages/Generations/Generations";
import { TeamBuilder } from "./pages/TeamBuilder/TeamBuilder";
import { Compare } from "./pages/Compare/Compare";
import { Random } from "./pages/Random/Random";
import { Game } from "./pages/Game/Game";
import { DamageCalc } from "./pages/DamageCalc/DamageCalc";
import { ShinySimulator } from "./pages/ShinySimulator/ShinySimulator";
import "./index.css";

import { getAllPokemon } from "./services/pokeapi";
import { GlobalLoader } from "./components/GlobalLoader/GlobalLoader";

function App() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = localStorage.getItem("pokedex_theme");
    return (saved as "dark" | "light") || "dark";
  });

  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("pokedex_theme", theme);
  }, [theme]);

  // Initial load
  useEffect(() => {
    async function init() {
      try {
        await getAllPokemon((p) => setProgress(p));
        // Keep at 100% for a moment before transition
        setTimeout(() => setIsReady(true), 500);
      } catch (err) {
        console.error("Failed to load initial data", err);
        setIsReady(true); // Proceed anyway on error
      }
    }
    init();
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  if (isLoading && !isReady) {
    return (
      <GlobalLoader
        progress={progress}
        onComplete={() => setIsLoading(false)}
      />
    );
  }

  return (
    <BrowserRouter>
      <Header theme={theme} onThemeToggle={toggleTheme} />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/pokemon/:id" element={<PokemonDetail />} />
        <Route path="/types" element={<TypeChart />} />
        <Route path="/generations" element={<Generations />} />
        <Route path="/team-builder" element={<TeamBuilder />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/random" element={<Random />} />
        <Route path="/game" element={<Game />} />
        <Route path="/damage-calc" element={<DamageCalc />} />
        <Route path="/shiny-simulator" element={<ShinySimulator />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
