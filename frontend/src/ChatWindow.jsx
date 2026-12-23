import Chat from "./Chat.jsx";
import { MyContext } from "./MyContext.jsx";
import { useContext, useState } from "react";
import {ScaleLoader} from "react-spinners";

function ChatWindow({ onMenuClick }) {
    const {prompt, setPrompt, setReply, currThreadId, setPrevChats, setNewChat} = useContext(MyContext);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [error, setError] = useState("");

    const getReply = async () => {
        const trimmedPrompt = prompt.trim();
        if (!trimmedPrompt || loading) return;

        setLoading(true);
        setError("");
        setNewChat(false);
        setPrompt("");

        console.log("message ", trimmedPrompt, " threadId ", currThreadId);
        const options = {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: trimmedPrompt,
                threadId: currThreadId
            })
        };

        try {
            const response = await fetch("http://localhost:8080/api/v1/chat", options);
            const res = await response.json();
            console.log(res);

            if (!response.ok || !res.data?.reply) {
                throw new Error(res.message || "Failed to get a reply from server");
            }

            const assistantReply = res.data.reply;
            setReply(assistantReply);
            setPrevChats(prevChats => [
                ...prevChats,
                { role: "user", content: trimmedPrompt },
                { role: "assistant", content: assistantReply }
            ]);
        } catch(err) {
            console.error(err);
            setError(err.message || "Unable to reach the server. Please try again.");
            setPrompt(trimmedPrompt);
        }
        setLoading(false);
    }

    const handleProfileClick = () => {
        setIsOpen(!isOpen);
    }

    return (
        <main className="relative flex min-w-0 flex-1 flex-col items-center">
            <header className="flex w-full items-center gap-3 px-4 py-3 md:px-6">
                <button onClick={onMenuClick} aria-label="Open chat history" className="size-8 rounded-lg hover:bg-surface md:hidden">
                    <i className="fa-solid fa-bars"></i>
                </button>
                <span className="font-semibold">SigmaGPT <i className="fa-solid fa-chevron-down ml-1 text-xs text-muted"></i></span>
                <button onClick={handleProfileClick} aria-label="Account menu" aria-expanded={isOpen} className="ml-auto size-8 rounded-full bg-sigma text-sm text-rail">
                    <i className="fa-solid fa-user"></i>
                </button>
            </header>

            {
                isOpen &&
                <div className="absolute right-4 top-14 z-10 w-48 rounded-xl border border-line bg-surface p-1.5 text-sm shadow-xl md:right-6">
                    <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-white/10"><i className="fa-solid fa-gear w-4 text-muted"></i>Settings</button>
                    <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-white/10"><i className="fa-solid fa-cloud-arrow-up w-4 text-muted"></i>Upgrade plan</button>
                    <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-white/10"><i className="fa-solid fa-arrow-right-from-bracket w-4 text-muted"></i>Log out</button>
                </div>
            }

            <Chat />

            {error && <p role="alert" className="px-4 py-2 text-sm text-red-400">{error}</p>}

            <ScaleLoader color="var(--color-sigma)" height={24} loading={loading} />

            <div className="w-full max-w-3xl px-4">
                <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface p-2 focus-within:border-sigma">
                    <input
                        className="min-w-0 flex-1 bg-transparent px-3 py-2 outline-none placeholder:text-muted"
                        placeholder="Ask anything"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter'? getReply() : ''}
                    />
                    <button
                        onClick={getReply}
                        disabled={loading || !prompt.trim()}
                        aria-label="Send message"
                        className="size-10 shrink-0 rounded-xl bg-sigma text-rail disabled:bg-line disabled:text-muted"
                    >
                        <i className="fa-solid fa-paper-plane"></i>
                    </button>
                </div>
                <p className="py-2 text-center text-xs text-muted">
                    SigmaGPT can make mistakes. Check important info. See Cookie Preferences.
                </p>
            </div>
        </main>
    )
}

export default ChatWindow;