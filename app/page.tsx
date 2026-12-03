'use client'

import { useEffect, useState } from "react";

export default function Home() {

  // const boardState = ['', '', '', '', '', '', '', '', ''];

  const [activeGameMode, setActiveGameMode] = useState<string>('twoPlayers');

  const [boardState, setBoardState] = useState<string[]>(['', '', '', '', '', '', '', '', '']);



  const setUsername = () => {

  }

  const setGameMode = (mode: string) => {
    setActiveGameMode(mode);
  }

  const handleCellClick = (index: number) => {

    if (boardState[index] !== '') {
      return;
    }

    const newBoardState = [...boardState];
    newBoardState[index] = 'X';

    setBoardState(newBoardState);
  }









  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">

        <div className="flex flex-col items-center gap-6 text-center ">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50 text-center">
            TicTacToe Game
          </h1>




          <button
            onClick={setUsername}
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
            <button
              className={`w-72 rounded-lg p-2 font-bold cursor-pointer bg-emerald-800`}>
              Player's X turn
            </button>
          </div>
          <div className=" flex flex-row ">
            <button
              className={`w-72 rounded-lg p-2 font-bold cursor-pointer  bg-amber-500`}>
              Total Moves: 0
            </button>
          </div>

          {/* Here come the cells 3x3 */}
          <div className="grid grid-cols-3 gap-2">
            {boardState.map((item, index) => {
              return <button
                key={index}
                className="w-40 h-40 border-2 rounded-xl p-2 font-bold cursor-pointer"
                onClick={() => handleCellClick(index)}
              >
                {boardState[index]}
              </button>
            })}
          </div>

        </div>




      </main>
    </div>
  );
}
