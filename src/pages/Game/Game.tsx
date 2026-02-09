import { useState, useEffect, useCallback } from "react";
import { getAllPokemon } from "../../services/pokeapi";
import type { PokemonListItem } from "../../types/pokemon";
import {
  Gamepad2,
  HelpCircle,
  Trophy,
  Flame,
  CheckCircle,
  XCircle,
  PartyPopper,
  RotateCcw,
  Home,
  Loader2,
} from "lucide-react";
import "./Game.css";

type GameState = "start" | "playing" | "feedback" | "end";

const QUESTIONS_PER_GAME = 10;
const TIME_PER_QUESTION = 10; // seconds
const POINTS_BASE = 100;

export function Game() {
  const [allPokemon, setAllPokemon] = useState<PokemonListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [gameState, setGameState] = useState<GameState>("start");
  const [currentPokemon, setCurrentPokemon] = useState<PokemonListItem | null>(
    null,
  );
  const [choices, setChoices] = useState<PokemonListItem[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [highScores, setHighScores] = useState<
    { name: string; score: number }[]
  >([]);

  // Load Pokemon
  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await getAllPokemon();
        setAllPokemon(data);
      } catch (err) {
        console.error("Failed to load Pokemon:", err);
      } finally {
        setLoading(false);
      }
    }
    load();

    // Load high scores from localStorage
    const saved = localStorage.getItem("pokedex_highscores");
    if (saved) {
      setHighScores(JSON.parse(saved));
    }
  }, []);

  // Timer
  useEffect(() => {
    if (gameState !== "playing") return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleTimeout();
          return TIME_PER_QUESTION;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, currentPokemon]);

  const handleTimeout = useCallback(() => {
    setIsCorrect(false);
    setStreak(0);
    setGameState("feedback");

    setTimeout(() => {
      nextQuestion();
    }, 1500);
  }, []);

  const generateQuestion = useCallback(() => {
    if (allPokemon.length < 4) {
      console.warn("Not enough Pokemon loaded to generate question");
      return;
    }

    // Pick random Pokemon for the answer
    const answer = allPokemon[Math.floor(Math.random() * allPokemon.length)];

    // Pick 3 random wrong answers
    const wrongAnswers: PokemonListItem[] = [];
    while (wrongAnswers.length < 3) {
      const random = allPokemon[Math.floor(Math.random() * allPokemon.length)];
      if (
        random.id !== answer.id &&
        !wrongAnswers.find((p) => p.id === random.id)
      ) {
        wrongAnswers.push(random);
      }
    }

    // Shuffle choices
    const allChoices = [answer, ...wrongAnswers];
    for (let i = allChoices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allChoices[i], allChoices[j]] = [allChoices[j], allChoices[i]];
    }

    setCurrentPokemon(answer);
    setChoices(allChoices);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setTimeLeft(TIME_PER_QUESTION);
  }, [allPokemon]);

  const startGame = () => {
    if (allPokemon.length < 4) {
      console.warn("Cannot start game without enough Pokemon");
      return;
    }
    setScore(0);
    setStreak(0);
    setQuestionNumber(1);
    setGameState("playing");
    generateQuestion();
  };

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null) return;

    setSelectedAnswer(index);
    const correct = choices[index].id === currentPokemon?.id;
    setIsCorrect(correct);

    if (correct) {
      const timeBonus = Math.floor(timeLeft * 10);
      const streakBonus = streak * 20;
      const points = POINTS_BASE + timeBonus + streakBonus;
      setScore((prev) => prev + points);
      setStreak((prev) => prev + 1);
    } else {
      setStreak(0);
    }

    setGameState("feedback");

    setTimeout(() => {
      nextQuestion();
    }, 1500);
  };

  const nextQuestion = () => {
    if (questionNumber >= QUESTIONS_PER_GAME) {
      endGame();
    } else {
      setQuestionNumber((prev) => prev + 1);
      setGameState("playing");
      generateQuestion();
    }
  };

  const endGame = () => {
    setGameState("end");

    // Save high score
    const newScores = [...highScores, { name: "Player", score }]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    setHighScores(newScores);
    localStorage.setItem("pokedex_highscores", JSON.stringify(newScores));
  };

  const canStartGame = !loading && allPokemon.length >= 4;

  return (
    <div className="game-page">
      <div className="container">
        <header className="game-header">
          <h1 className="game-title">
            <Gamepad2 size={32} />
            Who's That Pokémon?
          </h1>
          <p className="game-subtitle">
            Guess the Pokémon from its silhouette!
          </p>
        </header>

        {gameState === "start" && (
          <div className="game-screen">
            <div className="game-screen-icon">
              <HelpCircle size={64} />
            </div>
            <h2>Ready to Play?</h2>
            <p>
              You'll see a silhouette and have {TIME_PER_QUESTION} seconds to
              guess which Pokémon it is. Answer quickly for bonus points!
            </p>
            <div className="game-buttons">
              <button
                className="game-button primary"
                onClick={startGame}
                disabled={!canStartGame}
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="spin" />
                    Loading Pokémon...
                  </>
                ) : (
                  "Start Game"
                )}
              </button>
            </div>

            {highScores.length > 0 && (
              <div className="leaderboard">
                <h3>
                  <Trophy size={20} />
                  High Scores
                </h3>
                <div className="leaderboard-list">
                  {highScores.slice(0, 5).map((entry, index) => (
                    <div key={index} className="leaderboard-item">
                      <span
                        className={`leaderboard-rank ${
                          index === 0
                            ? "gold"
                            : index === 1
                              ? "silver"
                              : index === 2
                                ? "bronze"
                                : ""
                        }`}
                      >
                        {index + 1}
                      </span>
                      <span className="leaderboard-name">{entry.name}</span>
                      <span className="leaderboard-score">{entry.score}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {(gameState === "playing" || gameState === "feedback") &&
          currentPokemon && (
            <>
              <div className="game-stats">
                <div className="game-stat">
                  <div className="game-stat-value">{score}</div>
                  <div className="game-stat-label">Score</div>
                </div>
                <div className="game-stat">
                  <div className="game-stat-value">
                    {streak}
                    <Flame size={16} className="streak-icon" />
                  </div>
                  <div className="game-stat-label">Streak</div>
                </div>
                <div className="game-stat">
                  <div className="game-stat-value">
                    {questionNumber}/{QUESTIONS_PER_GAME}
                  </div>
                  <div className="game-stat-label">Question</div>
                </div>
              </div>

              <div className="game-area">
                <div className="silhouette-container">
                  <img
                    src={currentPokemon.sprite}
                    alt="Mystery Pokemon"
                    className={`silhouette-image ${
                      gameState === "feedback" ? "revealed" : "hidden"
                    }`}
                  />
                </div>

                {gameState === "playing" && (
                  <div
                    className={`game-timer ${
                      timeLeft <= 3
                        ? "critical"
                        : timeLeft <= 5
                          ? "warning"
                          : ""
                    }`}
                  >
                    {timeLeft}
                  </div>
                )}

                {gameState === "feedback" && (
                  <div
                    className={`game-feedback ${
                      isCorrect ? "correct" : "incorrect"
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle size={20} />
                        Correct! It's {currentPokemon.name}!
                      </>
                    ) : (
                      <>
                        <XCircle size={20} />
                        Wrong! It was {currentPokemon.name}
                      </>
                    )}
                  </div>
                )}

                <div className="game-choices">
                  {choices.map((choice, index) => (
                    <button
                      key={choice.id}
                      className={`choice-button ${
                        selectedAnswer === index
                          ? choice.id === currentPokemon.id
                            ? "correct"
                            : "incorrect"
                          : gameState === "feedback" &&
                              choice.id === currentPokemon.id
                            ? "correct"
                            : ""
                      }`}
                      onClick={() => handleAnswer(index)}
                      disabled={gameState === "feedback"}
                    >
                      {choice.name}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

        {gameState === "end" && (
          <div className="game-screen">
            <div className="game-screen-icon">
              <PartyPopper size={64} />
            </div>
            <h2>Game Over!</h2>
            <div className="game-final-score">{score} pts</div>
            <p>Great job! You finished all {QUESTIONS_PER_GAME} questions.</p>
            <div className="game-buttons">
              <button className="game-button primary" onClick={startGame}>
                <RotateCcw size={18} />
                Play Again
              </button>
              <button
                className="game-button secondary"
                onClick={() => setGameState("start")}
              >
                <Home size={18} />
                Back to Menu
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
