'use client'

import { cn } from "cn";
import { useEffect, useState } from "react";

export default function Home() {


  const WINNING_COMBINATIONS: number[][] = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  const [activeGameMode, setActiveGameMode] = useState<string>('twoPlayers');

  const [boardState, setBoardState] = useState<string[]>(['', '', '', '', '', '', '', '', '']);

  const [currentPlayer, setCurrentPlayer] = useState<string>('X');

  const [isGameActive, setIsGameActive] = useState<boolean>(true);

  const [winningCombo, setWinningCombo] = useState<number[] | null>(null);

  const [scores, setScores] = useState<{ x: number, o: number, draw: number }>({ x: 0, o: 0, draw: 0 });

  const [isHydrated, setIsHydrated] = useState(false);

  const [isUserNameModalOpen, setIsUserNameModalOpen] = useState(false)

  const [userNames, setUserNames] = useState({ x: 'X', o: 'O' })

  const setGameMode = (mode: string) => {
    setActiveGameMode(mode);
  }

  // : number[] | null
  const checkWin = (boardState: string[]) => {

    for (const element of WINNING_COMBINATIONS) {

      const [a, b, c] = element; //element --> [0,1,2]

      if (boardState[a] && (boardState[a] === boardState[b]) && (boardState[a] === boardState[c])) {
        return element;
      }
    }

    return null;
  };

  const handleCellClick = (index: number) => {

    // || --> OR
    if (boardState[index] !== '' || !isGameActive) {
      return;
    }

    const newBoardState = [...boardState];

    newBoardState[index] = currentPlayer;
    const oppositePlayer = currentPlayer === 'X' ? 'O' : 'X'

    const winCombo = checkWin(newBoardState);

    if (winCombo) {



      if (currentPlayer === 'X') {
        setScores((prevScores) => {
          return { ...prevScores, x: prevScores.x + 1 }
        });
      } else {
        setScores((prevScores) => ({ ...prevScores, o: prevScores.o + 1 }));
      }

      setWinningCombo(winCombo);
      setIsGameActive(false);
    }

    // Game Draw
    if (!newBoardState.includes('') && !winCombo) {

      setScores((prevScores) => ({ ...prevScores, draw: prevScores.draw + 1 }));

      setIsGameActive(false);
    }


    setCurrentPlayer(oppositePlayer);
    setBoardState(newBoardState);

  }

  const resetGame = () => {

    const newEmptyArray = ['', '', '', '', '', '', '', '', ''] as any;
    setBoardState(newEmptyArray);
    setCurrentPlayer('X');

    setIsGameActive(true);
    setWinningCombo(null);
  }


  useEffect(() => {
    try {

      const storedScores = localStorage.getItem("scores");
      if (storedScores) {
        const parsed = JSON.parse(storedScores);
        setScores({
          x: Number(parsed?.x) || 0,
          o: Number(parsed?.o) || 0,
          draw: Number(parsed?.draw) || 0,
        });
      }
    } catch (err) {
      console.error("Failed to read scores from localStorage:", err);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;

    try {
      localStorage.setItem("scores", JSON.stringify(scores));
    } catch (err) {
      console.error("Failed to save scores to localStorage:", err);
    }
  }, [scores, isHydrated]);


  const getScorePercentage = (wins: number) => {
    const totalScores = scores.x + scores.o + scores.draw;

    if (totalScores === 0) {
      return 0;
    }

    return Math.round((wins / totalScores) * 100)
  }

  const resetScore = () => {
    setScores({ x: 0, o: 0, draw: 0 });
  }


  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">

        <div className="flex flex-col items-center gap-6 text-center ">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50 text-center">
            TicTacToe Game
          </h1>


          <button
            onClick={() => setIsUserNameModalOpen(true)}
            className="border-2 w-44 text-center p-2 rounded-xl bg-mauve-500 cursor-pointer hover:bg-mauve-600">
            <span>
              Set Username
            </span>
          </button>

          <div className=" flex flex-row flex-1 gap-5 ">
            <button
              onClick={() => setGameMode('twoPlayers')}
              className={`w-44 border-2 rounded-xl p-2 font-bold cursor-pointer 
                ${activeGameMode === 'twoPlayers' ? 'bg-amber-500' : ''}`}
            >
              2 Players
            </button>

            <button
              onClick={() => setGameMode('cpu')}
              className={`w-44 border-2 rounded-xl p-2 font-bold cursor-pointer 
                ${activeGameMode === 'cpu' ? 'bg-amber-500' : ''}`}>
              Vs CPU
            </button>
          </div>
          <div className=" flex flex-row ">
            <div
              className={`w-72 rounded-lg p-2 font-bold cursor-pointer
              ${currentPlayer === 'X' ? 'bg-emerald-800' : 'bg-fuchsia-800'}`}>
              {`Player's ${currentPlayer} turn`}
            </div>
          </div>
          <div className=" flex flex-row ">
            <button
              className={`w-72 rounded-lg p-2 font-bold cursor-pointer  bg-amber-500`}>
              Total Moves: 0
            </button>
          </div>

          {/* Here come the cells 3x3 */}
          <div className="grid grid-cols-3 gap-1">
            {boardState.map((item, index) => {

              const isWinningComboCell = winningCombo?.includes(index);
              return <button
                key={index}
                className={cn("w-40 h-40 rounded-sm p-2 font-bold cursor-pointer bg-cell hover:bg-cell-light",
                  !isGameActive && 'bg-red-500 hover:bg-red-400',
                  isWinningComboCell && 'bg-green-500 hover:bg-green-400')}
                onClick={() => handleCellClick(index)}
              >
                {boardState[index]}
              </button>
            })}
          </div>
          <div className="flex flex-row w-full">
            <div className="w-1/3 flex-col flex">
              <span>X Wins:</span>
              <span>{scores.x}</span>
              <span>{getScorePercentage(scores.x)}%</span>
            </div>
            <div className="w-1/3 flex-col flex">
              <span>Draws:</span>
              <span>{scores.draw}</span>
              <span>{getScorePercentage(scores.draw)}%</span>

            </div>
            <div className="w-1/3 flex-col flex">
              <span>O Wins:</span>
              <span>{scores.o}</span>
              <span>{getScorePercentage(scores.o)}%</span>
            </div>
          </div>
          <div className="gap-2 flex flex-row">
            <button
              onClick={resetGame}
              className={`w-44  rounded-xl p-2 font-bold cursor-pointer bg-slate-700`}
            >
              Reset
            </button>
            <button
              onClick={resetScore}
              className={`w-44 rounded-xl p-2 font-bold cursor-pointer bg-slate-700`}
            >
              Reset Score
            </button>
          </div>
        </div>

        <div className={`
          absolute inset-0 flex items-center justify-center
          ${isUserNameModalOpen ? 'visible' : 'invisible'}
        `}>

          <div className="w-1/2 h-1/2 bg-slate-700 rounded-xl">
            <div className="flex flex-row justify-end p-2">
              <button
                className="cursor-pointer hover:opacity-80 text-2xl"
                onClick={() => setIsUserNameModalOpen(false)}>X</button>
            </div>
            <div className="flex items-center justify-center text-black flex-col space-y-6">
              <div className="flex-col flex space-y-2">
                <span className="text-white">Username X:</span>
                <input
                  className="bg-white rounded-md p-2"
                  type="text" placeholder="Enter username X" />
              </div>
              <div className="flex-col flex space-y-2">
                <span className="text-white">Username O:</span>
                <input
                  className="bg-white rounded-md p-2"
                  type="text" placeholder="Enter username O" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
