'use client'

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





  const setGameMode = (mode: string) => {
    setActiveGameMode(mode);
  }


  // const doCalculation = (receivedBoard: string[]) => {
  //   console.log(receivedBoard, 'received board of strings')
  //   return receivedBoard
  // }

  // const someResult = doCalculation(boardState);

  // console.log(someResult)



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


    if (boardState[index] !== '') {
      console.log(boardState, boardState[index], 'this is the value of the cell')
      return;
    }

    const newBoardState = [...boardState];

    newBoardState[index] = currentPlayer;
    const oppositePlayer = currentPlayer === 'X' ? 'O' : 'X'

    const winCombo = checkWin(newBoardState);
    console.log(winCombo, 'this is the win combo')

    // winCombo can be null
    // winCombo can be an array
    if (winCombo) {
      setIsGameActive(false);
    }

    setCurrentPlayer(oppositePlayer);
    setBoardState(newBoardState);

  }

  const resetGame = () => {

    const newEmptyArray = ['', '', '', '', '', '', '', '', ''] as any

    setBoardState(newEmptyArray);

    setCurrentPlayer('X');

  }


  const someArray = [1, 2, 3]




  const returnedArray = someArray.map(el => {
    const multiplied = el * 10
    // console.log(multiplied)
    return 'whatever'
  })

  // console.log(returnedArray)










  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">

        <div className="flex flex-col items-center gap-6 text-center ">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50 text-center">
            TicTacToe Game
          </h1>


          <button
            onClick={() => console.log('Hello, this is consoleLog')}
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
          <div>
            <button
              onClick={resetGame}
              className={`w-44 border-2 rounded-xl p-2 font-bold cursor-pointer bg-slate-700`}
            >
              Reset
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
