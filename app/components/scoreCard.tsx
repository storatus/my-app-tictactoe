'use client'

interface ScoreCardProps {
    scores: Score
    title: string
    playerScore: number
}


type Score = {
    x: number,
    o: number,
    draw: number,
}

export default function ScoreCard({ scores, title, playerScore }: ScoreCardProps) {


    const getScorePercentage = (wins: number) => {
        const totalScores = scores.x + scores.o + scores.draw;

        if (totalScores === 0) {
            return 0;
        }

        return Math.round((wins / totalScores) * 100)
    }



    return (
        <div className="w-1/3 flex-col flex">
            <span>{title}</span>
            <span>{playerScore}</span>
            <span>{getScorePercentage(playerScore)}%</span>
        </div>
    );
}
