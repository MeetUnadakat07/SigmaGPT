import React, { useContext, useEffect, useState } from "react";
import { MyContext } from "./MyContext";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";

const markdown =
    "porse porse-invert max-w-none break-words porse-pre:bg-transparent porse-pre:p-0 [&_pre_code]:rounded-xl";

function Chat() {
    const { newChat, prevChats, reply } = useContext(MyContext);
    const [latestReply, setLatestReply] = useState(null);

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
                    <span
                        aria-hidden="true"
                        className="text-7xl font-bold leading-none text-sigma"
                    >
                        Σ
                    </span>
                    <h1 className="text-3xl font-semibold">
                        Start a New Chat!
                    </h1>
                </div>
            )}
            <div className="min-h-0 w-full flex-1 overflow-y-auto">
                <div className="mx-auto max-w-3xl space-y-6 px-4 py-6">
                    {prevChats?.slice(0, -1).map((chat, idx) => (
                        <div
                            className={
                                chat.role === "user"
                                    ? "flex justify-end"
                                    : markdown
                            }
                            key={idx}
                        >
                            {chat.role === "user" ? (
                                <p className="max-w-[80%] whitespace-pre-wrap wrap-break-word rounded-2xl rounded-br-md bg-surface px-4 py-2.5">
                                    {chat.content}
                                </p>
                            ) : (
                                <ReactMarkdown
                                    rehypePlugins={[rehypeHighlight]}
                                >
                                    {chat.content}
                                </ReactMarkdown>
                            )}
                        </div>
                    ))}

                    {prevChats.length > 0 && (
                        <>
                            {latestReply === null ? (
                                <div className={markdown} key={"non-typing"}>
                                    <ReactMarkdown
                                        rehypePlugins={[rehypeHighlight]}
                                    >
                                        {
                                            prevChats[prevChats.length - 1]
                                                .content
                                        }
                                    </ReactMarkdown>
                                </div>
                            ) : (
                                <div className={markdown} key={"typing"}>
                                    <ReactMarkdown
                                        rehypePlugins={[rehypeHighlight]}
                                    >
                                        {latestReply}
                                    </ReactMarkdown>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </>
    );
}

export default Chat;
