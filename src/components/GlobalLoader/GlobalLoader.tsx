import { useState, useEffect } from "react";
import "./GlobalLoader.css";

interface GlobalLoaderProps {
  progress: number;
  onComplete: () => void;
}

const CLASSIC_POKEMON = [
  { id: 1, name: "bulbasaur" },
  { id: 4, name: "charmander" },
  { id: 7, name: "squirtle" },
  { id: 25, name: "pikachu" },
  { id: 133, name: "eevee" },
  { id: 143, name: "snorlax" },
  { id: 150, name: "mewtwo" },
  { id: 151, name: "mew" },
  { id: 6, name: "charizard" },
  { id: 9, name: "blastoise" },
  { id: 3, name: "venusaur" },
  { id: 39, name: "jigglypuff" },
  { id: 52, name: "meowth" },
  { id: 54, name: "psyduck" },
  { id: 94, name: "gengar" },
  { id: 129, name: "magikarp" },
  { id: 130, name: "gyarados" },
  { id: 131, name: "lapras" },
  { id: 149, name: "dragonite" },
  { id: 59, name: "arcanine" },
];

export function GlobalLoader({ progress, onComplete }: GlobalLoaderProps) {
  const [target, setTarget] = useState<{ id: number; name: string }>({
    id: 1,
    name: "bulbasaur",
  });
  const [options, setOptions] = useState<string[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [exiting, setExiting] = useState(false);

  // Initialize game
  useEffect(() => {
    startNewRound();
  }, []);

  // Handle completion
  useEffect(() => {
    if (progress >= 100) {
      setTimeout(() => {
        setExiting(true);
        setTimeout(onComplete, 500); // Wait for exit animation
      }, 1500); // Brief delay to show 100%
    }
  }, [progress, onComplete]);

  const startNewRound = () => {
    const randomIdx = Math.floor(Math.random() * CLASSIC_POKEMON.length);
    const newTarget = CLASSIC_POKEMON[randomIdx];
    setTarget(newTarget);

    // Generate wrong options
    const wrongOptions = new Set<string>();
    while (wrongOptions.size < 3) {
      const idx = Math.floor(Math.random() * CLASSIC_POKEMON.length);
      const opt = CLASSIC_POKEMON[idx].name;
      if (opt !== newTarget.name) {
        wrongOptions.add(opt);
      }
    }

    const allOptions = [...Array.from(wrongOptions), newTarget.name];
    // Shuffle
    setOptions(allOptions.sort(() => Math.random() - 0.5));
    setRevealed(false);
    setSelectedOption(null);
    setFeedback("");
  };

  const handleGuess = (name: string) => {
    if (revealed) return;

    setSelectedOption(name);
    setRevealed(true);

    if (name === target.name) {
      setFeedback("Correct! It's " + target.name + "!");
    } else {
      setFeedback("Oops! It was " + target.name + "!");
    }

    // Auto-restart after delay if loading isn't done
    if (progress < 100) {
      setTimeout(startNewRound, 2000);
    }
  };

  if (exiting) return null;

  return (
    <div className="global-loader">
      <div className="loader-content">
        <h1 className="loader-title">Who's That Pokémon?</h1>

        <div className="whos-that-pokemon">
          <div className="pokemon-silhouette-container">
            <img
              src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${target.id}.png`}
              alt="Who's that pokemon?"
              className={`pokemon-silhouette ${revealed ? "revealed" : ""}`}
            />
          </div>

          <div className="feedback-text">{feedback}</div>

          <div className="options-grid">
            {options.map((option) => (
              <button
                key={option}
                className={`option-btn ${
                  revealed && option === target.name
                    ? "correct"
                    : revealed && option === selectedOption
                      ? "wrong"
                      : ""
                }`}
                onClick={() => handleGuess(option)}
                disabled={revealed}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="loader-progress">
          <div className="progress-bar-track">
            <div
              className="progress-bar-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="progress-text">
            Loading Pokedex Data... {Math.round(progress)}%
          </span>
        </div>
      </div>
    </div>
  );
}
