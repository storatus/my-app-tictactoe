'use client';

import React, { useEffect, useRef, useState } from 'react';

type PlayerMark = 'X' | 'O';
type CellValue = PlayerMark | '';
type GameMode = 'pvp' | 'ai';

interface Scores {
    x: number;
    o: number;
    ties: number;
}

interface PlayerNames {
    firstName: string;
    secondName: string;
}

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

const INITIAL_BOARD: CellValue[] = ['', '', '', '', '', '', '', '', ''];
const DEFAULT_SCORES: Scores = { x: 0, o: 0, ties: 0 };
const DEFAULT_NAMES: PlayerNames = { firstName: 'X', secondName: 'O' };

export default function Home() {
    const [boardState, setBoardState] = useState<CellValue[]>(INITIAL_BOARD);
    const [boardHistory, setBoardHistory] = useState<CellValue[][]>([]);
    const [currentPlayer, setCurrentPlayer] = useState<PlayerMark>('X');
    const [isGameActive, setIsGameActive] = useState<boolean>(true);
    const [winningCombo, setWinningCombo] = useState<number[] | null>(null);
    const [statusMessage, setStatusMessage] = useState<string>("Player X's Turn");
    const [statusType, setStatusType] = useState<'turn' | 'winner' | 'draw'>('turn');
    const [pulseActive, setPulseActive] = useState<boolean>(false);
    const [moves, setMoves] = useState<{ X: number; O: number }>({ X: 0, O: 0 });
    const [totalMovesDisplay, setTotalMovesDisplay] = useState<number>(0);

    const [gameMode, setGameMode] = useState<GameMode>('pvp');
    const [scores, setScores] = useState<Scores>(DEFAULT_SCORES);
    const [names, setNames] = useState<PlayerNames>(DEFAULT_NAMES);

    // Draft inputs inside the name modal
    const [draftFirstName, setDraftFirstName] = useState<string>('X');
    const [draftSecondName, setDraftSecondName] = useState<string>('O');

    const dialogRef = useRef<HTMLDialogElement | null>(null);
    const clickAudioRef = useRef<HTMLAudioElement | null>(null);
    const winAudioRef = useRef<HTMLAudioElement | null>(null);
    const pulseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const aiTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Load saved state from localStorage on mount
    useEffect(() => {
        try {
            const savedMode = localStorage.getItem('gameMode');
            if (savedMode) {
                const parsedMode: GameMode = JSON.parse(savedMode);
                if (parsedMode === 'pvp' || parsedMode === 'ai') {
                    setGameMode(parsedMode);
                }
            }

            const savedScores = localStorage.getItem('tictactoe_scores');
            if (savedScores) {
                setScores(JSON.parse(savedScores));
            }

            const savedNames = localStorage.getItem('names');
            if (savedNames) {
                const parsedNames: PlayerNames = JSON.parse(savedNames);
                const normalized: PlayerNames = {
                    firstName: parsedNames.firstName || 'X',
                    secondName: parsedNames.secondName || 'O',
                };
                setNames(normalized);
                setDraftFirstName(normalized.firstName);
                setDraftSecondName(normalized.secondName);
                setStatusMessage(`Player ${normalized.firstName}'s Turn`);
            }
        } catch {
            // Ignore malformed localStorage entries
        }
    }, []);

    // Clean up pending timers on unmount
    useEffect(() => {
        return () => {
            if (pulseTimeoutRef.current) clearTimeout(pulseTimeoutRef.current);
            if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
        };
    }, []);

    const triggerPulse = (duration = 1000) => {
        if (pulseTimeoutRef.current) clearTimeout(pulseTimeoutRef.current);
        setPulseActive(false);
        requestAnimationFrame(() => {
            setPulseActive(true);
            pulseTimeoutRef.current = setTimeout(() => {
                setPulseActive(false);
            }, duration);
        });
    };

    const playSound = (audio: HTMLAudioElement | null) => {
        if (!audio) return;
        audio.currentTime = 0;
        audio.play().catch(() => {
            // Autoplay or missing audio file can fail silently in some browsers
        });
    };

    const checkWin = (board: CellValue[]): number[] | null => {
        for (const combo of WINNING_COMBINATIONS) {
            const [a, b, c] = combo;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return combo;
            }
        }
        return null;
    };

    const executeMove = (index: number, player: PlayerMark) => {
        if (boardState[index] !== '' || !isGameActive) return;

        const nextBoard = [...boardState];
        nextBoard[index] = player;

        const nextHistory = [...boardHistory, nextBoard];
        const nextMoves = { ...moves, [player]: moves[player] + 1 };

        setBoardState(nextBoard);
        setBoardHistory(nextHistory);
        setMoves(nextMoves);

        const winCombo = checkWin(nextBoard);
        if (winCombo) {
            setIsGameActive(false);
            setWinningCombo(winCombo);
            setStatusType('winner');
            setTotalMovesDisplay(nextMoves[player]);

            const winnerName = player === 'X' ? names.firstName : names.secondName;
            setStatusMessage(`Player ${winnerName} Wins!`);

            const updatedScores: Scores = {
                ...scores,
                [player === 'X' ? 'x' : 'o']: scores[player === 'X' ? 'x' : 'o'] + 1,
            };
            setScores(updatedScores);
            localStorage.setItem('tictactoe_scores', JSON.stringify(updatedScores));

            playSound(winAudioRef.current);
            triggerPulse(3000);
            return;
        }

        playSound(clickAudioRef.current);

        if (!nextBoard.includes('')) {
            setIsGameActive(false);
            setStatusType('draw');
            setStatusMessage('Game Draw!');

            const updatedScores: Scores = { ...scores, ties: scores.ties + 1 };
            setScores(updatedScores);
            localStorage.setItem('tictactoe_scores', JSON.stringify(updatedScores));
            return;
        }

        const nextPlayer: PlayerMark = player === 'X' ? 'O' : 'X';
        const nextPlayerName = nextPlayer === 'X' ? names.firstName : names.secondName;

        setCurrentPlayer(nextPlayer);
        setStatusType('turn');
        setStatusMessage(`Player ${nextPlayerName}'s Turn`);
        triggerPulse(1000);

        if (gameMode === 'ai' && nextPlayer === 'O') {
            if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
            aiTimeoutRef.current = setTimeout(() => {
                const emptyIndices = nextBoard
                    .map((val, idx) => (val === '' ? idx : null))
                    .filter((idx): idx is number => idx !== null);

                if (emptyIndices.length === 0) return;
                const randomIndex = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];

                // Perform AI move against latest board state
                setBoardState((latestBoard) => {
                    if (latestBoard[randomIndex] !== '') return latestBoard;
                    const aiBoard = [...latestBoard];
                    aiBoard[randomIndex] = 'O';

                    setBoardHistory((prevHist) => [...prevHist, aiBoard]);
                    setMoves((prevMoves) => {
                        const updated = { ...prevMoves, O: prevMoves.O + 1 };
                        const aiWin = checkWin(aiBoard);

                        if (aiWin) {
                            setIsGameActive(false);
                            setWinningCombo(aiWin);
                            setStatusType('winner');
                            setTotalMovesDisplay(updated.O);
                            setStatusMessage(`Player ${names.secondName} Wins!`);
                            setScores((prevScores) => {
                                const nextScores = { ...prevScores, o: prevScores.o + 1 };
                                localStorage.setItem('tictactoe_scores', JSON.stringify(nextScores));
                                return nextScores;
                            });
                            playSound(winAudioRef.current);
                            triggerPulse(3000);
                        } else if (!aiBoard.includes('')) {
                            setIsGameActive(false);
                            setStatusType('draw');
                            setStatusMessage('Game Draw!');
                            setScores((prevScores) => {
                                const nextScores = { ...prevScores, ties: prevScores.ties + 1 };
                                localStorage.setItem('tictactoe_scores', JSON.stringify(nextScores));
                                return nextScores;
                            });
                        } else {
                            playSound(clickAudioRef.current);
                            setCurrentPlayer('X');
                            setStatusType('turn');
                            setStatusMessage(`Player ${names.firstName}'s Turn`);
                            triggerPulse(1000);
                        }

                        return updated;
                    });

                    return aiBoard;
                });
            }, 800);
        }
    };

    const handleCellClick = (index: number) => {
        if (!isGameActive || boardState[index] !== '') return;
        if (gameMode === 'ai' && currentPlayer === 'O') return;
        executeMove(index, currentPlayer);
    };

    const undoOneMove = () => {
        if (!isGameActive || boardHistory.length === 0) return;
        if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);

        playSound(clickAudioRef.current);

        if (boardHistory.length === 1) {
            setBoardState(INITIAL_BOARD);
            setBoardHistory([]);
            setCurrentPlayer('X');
            setMoves({ X: 0, O: 0 });
            setStatusType('turn');
            setStatusMessage(`Player ${names.firstName}'s Turn`);
            return;
        }

        const updatedHistory = boardHistory.slice(0, -1);
        const previousBoard = updatedHistory[updatedHistory.length - 1];
        const xCount = previousBoard.filter((c) => c === 'X').length;
        const oCount = previousBoard.filter((c) => c === 'O').length;
        const restoredPlayer: PlayerMark = xCount <= oCount ? 'X' : 'O';
        const restoredName = restoredPlayer === 'X' ? names.firstName : names.secondName;

        setBoardState(previousBoard);
        setBoardHistory(updatedHistory);
        setCurrentPlayer(restoredPlayer);
        setMoves({ X: xCount, O: oCount });
        setStatusType('turn');
        setStatusMessage(`Player ${restoredName}'s Turn`);
    };

    const resetGame = (overrideNames?: PlayerNames) => {
        if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
        const activeNames = overrideNames ?? names;

        setBoardState(INITIAL_BOARD);
        setBoardHistory([]);
        setCurrentPlayer('X');
        setIsGameActive(true);
        setWinningCombo(null);
        setStatusType('turn');
        setStatusMessage(`Player ${activeNames.firstName}'s Turn`);
        setMoves({ X: 0, O: 0 });
        setTotalMovesDisplay(0);
        setPulseActive(false);
    };

    const handleFullReset = () => {
        const resetNames: PlayerNames = { firstName: 'X', secondName: 'O' };
        setNames(resetNames);
        setDraftFirstName('X');
        setDraftSecondName('O');
        localStorage.setItem('names', JSON.stringify(resetNames));
        resetGame(resetNames);
    };

    const resetScores = () => {
        setScores(DEFAULT_SCORES);
        localStorage.setItem('tictactoe_scores', JSON.stringify(DEFAULT_SCORES));
    };

    const handleModeChange = (mode: GameMode) => {
        setGameMode(mode);
        localStorage.setItem('gameMode', JSON.stringify(mode));
        resetGame();
    };

    const openNameModal = () => {
        setDraftFirstName(names.firstName);
        setDraftSecondName(names.secondName);
        dialogRef.current?.showModal();
    };

    const handleSaveNames = (e: React.FormEvent) => {
        e.preventDefault();
        const updatedNames: PlayerNames = {
            firstName: draftFirstName.trim() || 'X',
            secondName: draftSecondName.trim() || 'O',
        };
        setNames(updatedNames);
        localStorage.setItem('names', JSON.stringify(updatedNames));
        if (isGameActive && statusType === 'turn') {
            const activeName = currentPlayer === 'X' ? updatedNames.firstName : updatedNames.secondName;
            setStatusMessage(`Player ${activeName}'s Turn`);
        }
        dialogRef.current?.close();
    };

    const totalGames = scores.x + scores.o + scores.ties;
    const xPercent = totalGames > 0 ? Math.round((scores.x / totalGames) * 100) : 0;
    const oPercent = totalGames > 0 ? Math.round((scores.o / totalGames) * 100) : 0;
    const tiePercent = totalGames > 0 ? Math.round((scores.ties / totalGames) * 100) : 0;

    const turnBgClass =
        statusType === 'winner' || statusType === 'draw'
            ? 'bg-emerald-900'
            : currentPlayer === 'X'
                ? 'bg-green-700'
                : 'bg-red-600';

    const statusBorderClass =
        statusType === 'winner'
            ? 'text-[#0ed400] border-2 border-dashed border-[#0ed400]'
            : statusType === 'draw'
                ? 'text-[#eed605] border-2 border-dashed border-[#eed605]'
                : 'text-white';

    return (
        <div className="min-h-screen flex justify-center items-start bg-[#1a1a2e] py-10 px-5">
            <div className="bg-[#16213e] rounded-[20px] p-7 shadow-2xl w-full max-w-[480px]">
                <h1 className="text-[#e94560] text-center mb-6 text-3xl font-bold">
                    Tic Tac Toe
                </h1>

                {/* Set Username Button */}
                <div className="flex justify-center mb-4">
                    <button
                        type="button"
                        onClick={openNameModal}
                        className="rounded-xl px-5 py-2.5 text-sm text-white bg-[#0f3460] hover:bg-[#1a4a7a] transition cursor-pointer"
                    >
                        Set User Name
                    </button>
                </div>

                {/* Name Modal Dialog */}
                <dialog
                    ref={dialogRef}
                    className="m-auto rounded-2xl p-6 bg-[#0ed400] text-[#1a1a2e] w-[320px] max-w-full backdrop:bg-black/60"
                >
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="font-bold text-lg">Player Names</h2>
                        <button
                            type="button"
                            onClick={() => dialogRef.current?.close()}
                            aria-label="Close modal"
                            className="w-8 h-8 rounded-lg bg-[#1a1a2e] text-white font-bold cursor-pointer"
                        >
                            X
                        </button>
                    </div>

                    <form onSubmit={handleSaveNames} className="flex flex-col gap-4">
                        <label className="flex flex-col gap-1 text-left font-semibold text-sm">
                            User Name X:
                            <input
                                type="text"
                                value={draftFirstName}
                                onChange={(e) => setDraftFirstName(e.target.value)}
                                required
                                className="rounded-lg px-3 py-2 bg-white text-[#1a1a2e]"
                            />
                        </label>

                        <label className="flex flex-col gap-1 text-left font-semibold text-sm">
                            User Name O:
                            <input
                                type="text"
                                value={draftSecondName}
                                onChange={(e) => setDraftSecondName(e.target.value)}
                                required
                                className="rounded-lg px-3 py-2 bg-white text-[#1a1a2e]"
                            />
                        </label>

                        <button
                            type="submit"
                            className="w-4/5 mx-auto mt-2 rounded-xl py-2.5 px-4 bg-[#0f3460] hover:bg-[#1a4a7a] text-white font-semibold cursor-pointer"
                        >
                            set user name
                        </button>
                    </form>
                </dialog>

                {/* Game Mode Selector */}
                <div className="flex justify-center gap-2.5 mb-5">
                    <button
                        type="button"
                        onClick={() => handleModeChange('pvp')}
                        className={`rounded-xl px-5 py-3 text-[0.95rem] text-white transition cursor-pointer ${gameMode === 'pvp'
                            ? 'bg-[#e94560] hover:bg-[#ff6b81]'
                            : 'bg-[#0f3460] hover:bg-[#1a4a7a]'
                            }`}
                    >
                        2 Players
                    </button>
                    <button
                        type="button"
                        onClick={() => handleModeChange('ai')}
                        className={`rounded-xl px-5 py-3 text-[0.95rem] text-white transition cursor-pointer ${gameMode === 'ai'
                            ? 'bg-[#e94560] hover:bg-[#ff6b81]'
                            : 'bg-[#0f3460] hover:bg-[#1a4a7a]'
                            }`}
                    >
                        Vs CPU
                    </button>
                </div>

                {/* Status Box */}
                <div
                    className={`text-center py-3.5 px-4 rounded-xl mb-5 text-[1.1rem] font-semibold transition ${turnBgClass} ${statusBorderClass} ${pulseActive ? 'animate-pulse scale-105' : ''
                        }`}
                >
                    {statusMessage}
                </div>

                {/* Total Moves Banner */}
                <div className="flex justify-center rounded-xl text-[1.1rem] mb-5 py-3.5 px-4 text-white font-semibold border border-[#c2e709] bg-[#8d9405]">
                    Total moves: {totalMovesDisplay}
                </div>

                {/* Audio Elements */}
                <audio ref={clickAudioRef} preload="auto">
                    <source src="/click-on-mouse.wav" type="audio/wav" />
                </audio>
                <audio ref={winAudioRef} preload="auto">
                    <source src="/winning-sound.wav" type="audio/wav" />
                </audio>

                {/* 3x3 Board */}
                <div className="grid grid-cols-3 gap-3 mb-5">
                    {boardState.map((cell, index) => {
                        const isWinningCell = winningCombo?.includes(index) ?? false;
                        const markColor =
                            cell === 'X' ? 'text-[#0ed400]' : cell === 'O' ? 'text-[#e94560]' : '';

                        return (
                            <button
                                key={index}
                                type="button"
                                onClick={() => handleCellClick(index)}
                                className={`aspect-square rounded-2xl flex justify-center items-center text-[2.5rem] font-bold select-none transition cursor-pointer ${isWinningCell
                                    ? 'bg-[#533483] scale-[1.03]'
                                    : 'bg-[#0f3460] hover:bg-[#1a4a7a]'
                                    } ${markColor}`}
                            >
                                {cell}
                            </button>
                        );
                    })}
                </div>

                {/* Scoreboard */}
                <div className="flex justify-around items-center border border-dashed border-[#0ed400] rounded-xl p-3 mb-5 text-white text-sm">
                    <div className="text-center">
                        <span className="block text-[#7a9cc6] text-xs">{names.firstName} Wins</span>
                        <strong className="text-base">{scores.x}</strong>
                        <div className="text-xs">{xPercent}%</div>
                    </div>

                    <div className="text-center">
                        <span className="block text-[#7a9cc6] text-xs">Ties</span>
                        <strong className="text-base">{scores.ties}</strong>
                        <div className="text-xs">{tiePercent}%</div>
                    </div>

                    <div className="text-center">
                        <span className="block text-[#7a9cc6] text-xs">{names.secondName} Wins</span>
                        <strong className="text-base">{scores.o}</strong>
                        <div className="text-xs">{oPercent}%</div>
                    </div>
                </div>

                {/* Footer Controls */}
                <div className="flex justify-between items-center gap-2.5">
                    <button
                        type="button"
                        onClick={handleFullReset}
                        className="flex-1 rounded-xl py-3 px-4 text-sm text-white bg-[#e94560] hover:bg-[#ff6b81] transition cursor-pointer"
                    >
                        Restart Game
                    </button>
                    <button
                        type="button"
                        onClick={resetScores}
                        className="rounded-xl py-3 px-4 text-sm text-white bg-[#533483] hover:bg-[#6a4c9c] transition cursor-pointer"
                    >
                        Reset Scores
                    </button>
                    <button
                        type="button"
                        onClick={undoOneMove}
                        className="rounded-xl py-3 px-4 text-sm text-white bg-[#0f3460] hover:bg-[#1a4a7a] transition cursor-pointer"
                    >
                        Undo
                    </button>
                </div>
            </div>
        </div>
    );
}