import { useContext, useEffect } from "react";
import { MyContext } from "./MyContext.jsx";
import { v1 as uuidv1 } from "uuid";
import blackLogo from "./assets/blacklogo.png";

function Sidebar({ isOpen, onClose }) {
    const {
        allThreads,
        setAllThreads,
        currThreadId,
        setNewChat,
        setPrompt,
        setReply,
        setCurrThreadId,
        setPrevChats,
    } = useContext(MyContext);

    const getAllThreads = async () => {
        try {
            const response = await fetch("http://localhost:8080/api/v1/thread");
            const res = await response.json();
            if (!response.ok || !Array.isArray(res.data)) {
                throw new Error(res.message || "Failed to fetch threads");
            }
            const filteredData = res.data.map((thread) => ({
                threadId: thread.threadId,
                title: thread.title,
            }));
            setAllThreads(filteredData);
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        getAllThreads();
    }, [currThreadId]);

    const createNewChat = () => {
        setNewChat(true);
        setPrompt("");
        setReply(null);
        setCurrThreadId(uuidv1());
        setPrevChats([]);
    };

    const changeThread = async (newThreadId) => {
        setCurrThreadId(newThreadId);

        try {
            const response = await fetch(
                `http://localhost:8080/api/v1/thread/${newThreadId}`,
            );
            const res = await response.json();
            console.log(res);
            if (!response.ok) throw new Error(res.message);
            setPrevChats(res.data);
            setNewChat(false);
            setReply(null);
        } catch (err) {
            console.log(err);
        }
    };

    const deleteThread = async (threadId) => {
        try {
            const response = await fetch(
                `http://localhost:8080/api/v1/thread/${threadId}`,
                { method: "DELETE" },
            );
            const res = await response.json();
            console.log(res);
            if (!response.ok)
                throw new Error(res.message || "Failed to delete thread");

            //updated threads re-render
            setAllThreads((prev) =>
                prev.filter((thread) => thread.threadId !== threadId),
            );

            if (threadId === currThreadId) {
                createNewChat();
            }
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 z-20 bg-black/60 md:hidden"
                    onClick={onClose}
                ></div>
            )}

            <section
                className={`fixed inset-y-0 left-0 z-30 flex w-72 shrink-0 flex-col bg-rail transition-[translate,visibility] md:visible md:static md:translate-x-0 ${isOpen ? "visible translate-x-0" : "invisible -translate-x-full"}`}
            >
                <button
                    onClick={() => {
                        createNewChat();
                        onClose();
                    }}
                    className="m-3 flex items-center gap-3 rounded-xl border border-line p-2.5 text-sm font-medium hover:bg-surface"
                >
                    <img
                        src={blackLogo}
                        alt=""
                        className="size-7 rounded-full bg-white object-cover"
                    />
                    New chat
                    <i className="fa-solid fa-pen-to-square ml-auto mr-1 text-muted"></i>
                </button>

                <ul className="flex-1 space-y-0.5 overflow-y-auto px-3">
                    {allThreads?.map((thread) => (
                        <li
                            key={thread.threadId}
                            onClick={() => {
                                changeThread(thread.threadId);
                                onClose();
                            }}
                            className={`group flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-surface hover:text-ink ${thread.threadId === currThreadId ? "bg-surface text-ink" : "text-muted"}`}
                        >
                            <span className="flex-1 truncate">
                                {thread.title}
                            </span>
                            <button
                                aria-label="Delete chat"
                                className="shrink-0 text-red-200 opacity-0 hover:text-red-400 md:opacity-100 md:group-hover:opacity-100 md:focus-visible:opacity-100"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    deleteThread(thread.threadId);
                                }}
                            >
                                <i className="fa-solid fa-trash"></i>
                            </button>
                        </li>
                    ))}
                </ul>

                <p className="mx-3 border-t border-line py-4 text-center text-sm text-muted">
                    Created by Meet &hearts;
                </p>
            </section>
        </>
    );
}

export default Sidebar;
