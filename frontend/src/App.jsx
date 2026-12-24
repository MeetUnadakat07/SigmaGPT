import React, { useState } from "react";
import "./App.css";
import Sidebar from "./Sidebar.jsx";
import { v1 as uuidv1 } from "uuid";
import { MyContext } from "./MyContext.jsx";
import ChatWindow from "./ChatWindow.jsx";

function App() {
    const [prompt, setPrompt] = useState("");
    const [reply, setReply] = useState(null);
    const [currThreadId, setCurrThreadId] = useState(uuidv1());
    const [prevChats, setPrevChats] = useState([]);
    const [newChat, setNewChat] = useState(true);
    const [allThreads, setAllThreads] = useState([]);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [latestReply, setLatestReply] = useState(null);

    const providerValues = {
        prompt,
        setPrompt,
        reply,
        setReply,
        currThreadId,
        setCurrThreadId,
        newChat,
        setNewChat,
        prevChats,
        setPrevChats,
        allThreads,
        setAllThreads,
        latestReply,
        setLatestReply,
    };

    return (
        <div className="flex h-dvh overflow-hidden bg-canvas text-ink">
            <MyContext.Provider value={providerValues}>
                <Sidebar
                    isOpen={isSidebarOpen}
                    onClose={() => setIsSidebarOpen(false)}
                />
                <ChatWindow onMenuClick={() => setIsSidebarOpen(true)} />
            </MyContext.Provider>
        </div>
    );
}

export default App;
