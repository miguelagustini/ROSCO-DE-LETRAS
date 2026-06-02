import { useRef, useState } from "react";
import "./App.css";

const LETTERS = "ABCDEFGHIJKLMNÑOPQRSTUVXYZ".split("");

export default function App() {
  const [selectedLetters, setSelectedLetters] = useState([]);
  const [lastLetter, setLastLetter] = useState(null);
  const [currentLetter, setCurrentLetter] = useState(null);
  const [isSpinning, setIsSpinning] = useState(false);

  //const tickAudio = useRef(new Audio("/tick.mp3"));
  const winnerAudio = useRef(new Audio("/winner.mp3"));

 const audioContextRef = useRef(null);

const playTick = () => {
  if (!audioContextRef.current) {
    audioContextRef.current = new AudioContext();
  }

  const ctx = audioContextRef.current;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "square";
  osc.frequency.value = 800;

  osc.connect(gain);
  gain.connect(ctx.destination);

  gain.gain.setValueAtTime(0.03, ctx.currentTime);

  osc.start();
  osc.stop(ctx.currentTime + 0.01); // 10ms
};

  const playWinner = () => {
    winnerAudio.current.currentTime = 0;
    winnerAudio.current.play().catch(() => {});
  };

  const spin = () => {
    if (isSpinning) return;

    const availableLetters = LETTERS.filter(
      (letter) => !selectedLetters.includes(letter)
    );

    if (availableLetters.length === 0) {
      alert("Ya salieron todas las letras");
      return;
    }

    setIsSpinning(true);

    const winner =
      availableLetters[
        Math.floor(Math.random() * availableLetters.length)
      ];

    const winnerIndex = LETTERS.indexOf(winner);

    let currentIndex = 0;
    let steps = 0;

    const totalSteps =
      LETTERS.length * 1 +
      winnerIndex +
      Math.floor(Math.random() * LETTERS.length);

    const interval = setInterval(() => {
      setCurrentLetter(LETTERS[currentIndex]);

      playTick();

      currentIndex = (currentIndex + 1) % LETTERS.length;

      steps++;

      if (steps >= totalSteps) {
        clearInterval(interval);

        setCurrentLetter(winner);
        setLastLetter(winner);

        setSelectedLetters((prev) => [...prev, winner]);

        playWinner();

        setTimeout(() => {
          setCurrentLetter(null);
          setIsSpinning(false);
        }, 1000);
      }
    }, 40);
  };

  const radius = 220;
  const center = 300;

  return (
    <div className="container">
      <h1>Rosco de Letras</h1>

      <div className="rosco">
        {LETTERS.map((letter, index) => {
          const angle =
            (index / LETTERS.length) * 2 * Math.PI -
            Math.PI / 2;

          const x =
            center + radius * Math.cos(angle) - 25;

          const y =
            center + radius * Math.sin(angle) - 25;

          const isSelected =
            selectedLetters.includes(letter);

          const isCurrent =
            currentLetter === letter;

          return (
            <div
              key={letter}
              className={`letter
                ${isSelected ? "selected" : ""}
                ${isCurrent ? "current" : ""}
              `}
              style={{
                left: `${x}px`,
                top: `${y}px`,
              }}
            >
              {letter}
            </div>
          );
        })}
      </div>

      <button
        className="spin-button"
        onClick={spin}
        disabled={isSpinning}
      >
        {isSpinning ? "Girando..." : "Girar"}
      </button>

      {lastLetter && (
        <h2>
          Última letra: <strong>{lastLetter}</strong>
        </h2>
      )}

      <h3>
        Restantes: {LETTERS.length - selectedLetters.length}
      </h3>
    </div>
  );
}