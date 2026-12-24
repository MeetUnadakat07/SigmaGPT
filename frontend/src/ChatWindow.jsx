import Chat from "./Chat.jsx";
import { MyContext } from "./MyContext.jsx";
import { useContext, useState, useEffect, useRef } from "react";
import { ScaleLoader } from "react-spinners";

function ChatWindow({ onMenuClick }) {
    const {
        prompt,
        setPrompt,
        reply,
        setReply,
        currThreadId,
        prevChats,
        setPrevChats,
        setNewChat,
        latestReply,
    } = useContext(MyContext);
    const abortRef = useRef(null);
    const isTyping =
        reply !== null && latestReply !== null && latestReply !== reply;
    const textareaRef = useRef(null);

    // Grow with the text; max-h-40 caps the height, then it scrolls
    useEffect(() => {
        const el = textareaRef.current;
        el.style.height = "auto";
        el.style.height = `${el.scrollHeight}px`;
    }, [prompt]);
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
        abortRef.current = new AbortController();
        const options = {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                message: trimmedPrompt,
                threadId: currThreadId,
            }),
            signal: abortRef.current.signal,
        };

        try {
            const response = await fetch(
                "http://localhost:8080/api/v1/chat",
                options,
            );
            const res = await response.json();
            console.log(res);

            if (!response.ok || !res.data?.reply) {
                throw new Error(
                    res.message || "Failed to get a reply from server",
                );
            }

            const assistantReply = res.data.reply;
            setReply(assistantReply);
            setPrevChats((prevChats) => [
                ...prevChats,
                { role: "user", content: trimmedPrompt },
                { role: "assistant", content: assistantReply },
            ]);
        } catch (err) {
            if (err.name === "AbortError") {
                setNewChat(prevChats.length === 0);
            } else {
                console.error(err);
                setError(
                    err.message ||
                        "Unable to reach the server. Please try again.",
                );
            }
            setPrompt(trimmedPrompt);
        } finally {
            setLoading(false);
            abortRef.current = null;
        }
    };

    const stopReply = () => {
        if (loading) {
            abortRef.current?.abort();
            return;
        }
        // Keep only what is already on screen
        setPrevChats((chats) => [
            ...chats.slice(0, -1),
            { role: "assistant", content: latestReply },
        ]);
        setReply(null);
    };

    const handleProfileClick = () => {
        setIsOpen(!isOpen);
    };

    return (
        <main className="relative flex min-w-0 flex-1 flex-col items-center">
            <header className="flex w-full items-center gap-3 px-4 py-3 md:px-6">
                <button
                    onClick={onMenuClick}
                    aria-label="Open chat history"
                    className="size-8 rounded-lg hover:bg-surface md:hidden"
                >
                    <i className="fa-solid fa-bars"></i>
                </button>
                <span className="font-semibold">
                    SigmaGPT{" "}
                    <i className="fa-solid fa-chevron-down ml-1 text-xs text-muted"></i>
                </span>
                <button
                    onClick={handleProfileClick}
                    aria-label="Account menu"
                    aria-expanded={isOpen}
                    className="ml-auto size-8 rounded-full bg-sigma text-sm text-rail"
                >
                    <i className="fa-solid fa-user"></i>
                </button>
            </header>

            {isOpen && (
                <div className="absolute right-4 top-14 z-10 w-48 rounded-xl border border-line bg-surface p-1.5 text-sm shadow-xl md:right-6">
                    <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-white/10">
                        <i className="fa-solid fa-gear w-4 text-muted"></i>
                        Settings
                    </button>
                    <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-white/10">
                        <i className="fa-solid fa-cloud-arrow-up w-4 text-muted"></i>
                        Upgrade plan
                    </button>
                    <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-white/10">
                        <i className="fa-solid fa-arrow-right-from-bracket w-4 text-muted"></i>
                        Log out
                    </button>
                </div>
            )}

            <Chat />

            {error && (
                <p role="alert" className="px-4 py-2 text-sm text-red-400">
                    {error}
                </p>
            )}

            <ScaleLoader
                color="var(--color-sigma)"
                height={24}
                loading={loading}
            />

            <div className="flex items-end gap-2 rounded-2xl border border-line bg-surface p-2 focus-within:border-sigma">
                <textarea
                    ref={textareaRef}
                    rows={1}
                    className="max-h-40 min-w-0 w-3xl flex-1 resize-none overflow-y-auto bg-transparent px-3 py-2 leading-6 outline-none placeholder:text-muted"
                    placeholder="Ask anything"
                    aria-label="Message"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={(e) => {
                        if (
                            e.key === "Enter" &&
                            !e.shiftKey &&
                            !e.nativeEvent.isComposing
                        ) {
                            e.preventDefault();
                            getReply();
                        }
                    }}
                />
                <button
                    onClick={loading || isTyping ? stopReply : getReply}
                    disabled={!loading && !isTyping && !prompt.trim()}
                    aria-label={
                        loading || isTyping ? "Stop response" : "Send message"
                    }
                    className="size-10 shrink-0 rounded-xl bg-sigma text-rail disabled:bg-line disabled:text-muted"
                >
                    <i
                        className={`fa-solid ${loading || isTyping ? "fa-stop" : "fa-paper-plane"}`}
                    ></i>
                </button>
            </div>
        </main>
    );
}

export default ChatWindow;
