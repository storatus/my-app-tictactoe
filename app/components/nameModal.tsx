'use client'

interface NameModalProps {
    isModalOpen: boolean;
    setIsModalOpen: (value: boolean) => void;
}

export default function NameModal({ isModalOpen, setIsModalOpen }: NameModalProps) {

    const closeNameModal = () => {
        setIsModalOpen(false);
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
    );
}
