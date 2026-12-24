import { useContext, useEffect, useState } from "react";
import { MyContext } from "./MyContext";
import MarkdownMessage from "./MarkdownMessage";

function Chat() {
    const { newChat, prevChats, reply, latestReply, setLatestReply } = useContext(MyContext);

    useEffect(() => {
        if (reply == null) {
            setLatestReply(null);
            return;
        }

        if (!prevChats?.length) {
            return;
        }

        const content = reply.split(" ");

        let idx = 0;
        const interval = setInterval(() => {
            setLatestReply(content.slice(0, idx + 1).join(" "));

            idx++;
            if (idx >= content.length) clearInterval(interval);
        }, 40);

        return () => clearInterval(interval);
    }, [prevChats, reply]);

    return (
        <>
            {newChat && (
                <div className="mt-[20vh] flex flex-col items-center gap-4 px-4 text-center">
                    <span aria-hidden="true" className="text-7xl font-bold leading-none text-sigma">
                        Σ
                    </span>
                    <h1 className="text-3xl font-semibold">Start a New Chat!</h1>
                </div>
            )}
            <div className="min-h-0 w-full flex-1 overflow-y-auto">
                <div className="mx-auto max-w-3xl space-y-6 px-4 py-6">
                    {prevChats?.slice(0, -1).map((chat, idx) =>
                        chat.role === "user" ? (
                            <div className="flex justify-end" key={idx}>
                                <p className="max-w-[80%] whitespace-pre-wrap wrap-break-word rounded-2xl rounded-br-md bg-surface px-4 py-2.5">
                                    {chat.content}
                                </p>
                            </div>
                        ) : (
                            <MarkdownMessage key={idx} content={chat.content} />
                        )
                    )}

                    {/* Newest reply: typing effect if fresh, full text if loaded from history */}
                    {prevChats.length > 0 && (
                        <MarkdownMessage content={latestReply ?? prevChats[prevChats.length - 1].content} />
                    )}
                </div>
            </div>
        </>
    );
}

export default Chat;