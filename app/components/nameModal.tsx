'use client'

interface NameModalProps {
    userNames: { x: string, o: string };
    setUserNames: (value: { x: string, o: string }) => void;

    isModalOpen: boolean;
    setIsModalOpen: (value: boolean) => void;
}

export default function NameModal({ userNames, setUserNames, isModalOpen, setIsModalOpen }: NameModalProps) {

    const closeNameModal = () => {
        setIsModalOpen(false);
    }

    const handleUserNameChange = (e: React.ChangeEvent<HTMLInputElement>, player: 'x' | 'o') => {
        setUserNames({ ...userNames, [player]: e.target.value });
    }

    const handleSaveNames = () => {
        closeNameModal();
    }

    return (
        <div className={`
          absolute inset-0 flex items-center justify-center
          ${isModalOpen ? 'visible' : 'invisible'}
        `}>
            <div className="w-1/2 h-1/2 bg-slate-700 rounded-xl">
                <div className="flex flex-row justify-end p-2">

                    <button
                        className="cursor-pointer hover:opacity-80 text-2xl"
                        onClick={closeNameModal}>X</button>
                </div>
                <div className="flex items-center justify-center text-black flex-col space-y-6">
                    <div className="flex-col flex space-y-2">
                        <span className="text-white">Username {userNames.x}:</span>
                        <input
                            value={userNames.x}
                            onChange={(e) => handleUserNameChange(e, 'x')}
                            className="bg-white rounded-md p-2"
                            type="text" placeholder={`Enter username ${userNames.x}`} />
                    </div>
                    <div className="flex-col flex space-y-2">
                        <span className="text-white">Username {userNames.o}:</span>
                        <input
                            value={userNames.o}
                            onChange={(e) => handleUserNameChange(e, 'o')}
                            className="bg-white rounded-md p-2"
                            type="text" placeholder={`Enter username ${userNames.o}`} />
                    </div>
                </div>
                <div className="flex items-center justify-center mt-6">
                    <button
                        onClick={handleSaveNames}
                        className="w-44 text-center p-2 rounded-xl bg-mauve-500 cursor-pointer hover:bg-mauve-600"
                    >
                        Save Names
                    </button>
                </div>
            </div>
        </div>
    );
}
