// components/ChatSidebar.jsx
import { useState, useEffect, useRef, useCallback } from "react";
import { useSocket } from "../hooks/useSocket";
import { useAuth } from "../hooks/useAuth";
import axiosInstance from "../api/axiosInstance";

export default function ChatSidebar({ recipient, onClose }) {
  const { user } = useAuth();
  const socket = useSocket();

  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);
  const conversationRef = useRef(null); // track current conversation for cleanup

  useEffect(() => {
    if (!recipient?._id) return;
    // Reset state when recipient changes
    setMessages([]);
    setConversation(null);
    setLoading(true);
    initChat();
  }, [recipient?._id]);

  const initChat = async () => {
    try {
      const { data: convo } = await axiosInstance.post("/conversations", {
        recipientId: recipient._id,
      });
      if (!convo?._id) return;

      setConversation(convo);
      conversationRef.current = convo._id; // store for cleanup

      const { data: msgs } = await axiosInstance.get(
        `/conversations/${convo._id}/messages`,
      );
      setMessages(Array.isArray(msgs) ? msgs : []);
    } catch (err) {
      console.error("initChat error:", err);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  // Socket listener — separate effect, stable handler
  useEffect(() => {
    if (!socket || !conversation?._id) return;

    socket.emit("join_conversation", conversation._id);

    // Named function so we can remove exactly this listener
    const handleReceiveMessage = (message) => {
      // Only add if it belongs to this conversation
      if (
        message.conversation !== conversation._id &&
        message.conversation?._id !== conversation._id
      )
        return;

      setMessages((prev) => {
        if (prev.find((m) => m._id === message._id)) return prev;
        return [...prev, message];
      });
    };

    socket.on("receive_message", handleReceiveMessage);

    return () => {
      socket.emit("leave_conversation", conversation._id);
      socket.off("receive_message", handleReceiveMessage); // remove only THIS handler
    };
  }, [socket, conversation?._id]); // only re-run when conversation id changes

  // Scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!text.trim() || !socket || !conversation?._id) return;

    socket.emit("send_message", {
      conversationId: conversation._id,
      text: text.trim(),
    });
    setText("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-orange-100 px-5 py-4">
          <div className="flex items-center gap-3">
            {recipient.profilePicture ? (
              <img
                src={recipient.profilePicture}
                className="h-10 w-10 rounded-full object-cover"
                alt={recipient.username}
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-orange-600 font-semibold">
                {recipient.username?.[0]?.toUpperCase()}
              </div>
            )}
            <div>
              <p className="font-semibold text-stone-900">
                {recipient.username}
              </p>
              <p className="text-xs text-stone-400">Private conversation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-2xl p-2 text-stone-400 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {loading && (
            <p className="text-center text-sm text-stone-400 mt-8">
              Loading messages...
            </p>
          )}
          {!loading && messages.length === 0 && (
            <p className="text-center text-sm text-stone-400 mt-8">
              No messages yet. Say hi to {recipient.username}!
            </p>
          )}
          {messages.map((msg) => {
            const senderId = msg.sender?._id
              ? msg.sender._id.toString()
              : msg.sender?.toString();
            const isMine = senderId === user?._id?.toString();
            return (
              <div
                key={msg._id}
                className={`flex ${isMine ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[75%] rounded-3xl px-4 py-2.5 text-sm leading-6 ${
                    isMine
                      ? "rounded-br-sm bg-orange-500 text-white"
                      : "rounded-bl-sm bg-slate-100 text-stone-800"
                  }`}
                >
                  <p>{msg.text}</p>
                  <p
                    className={`mt-1 text-right text-[10px] ${isMine ? "text-orange-100" : "text-stone-400"}`}
                  >
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="border-t border-orange-100 px-4 py-4">
          <div className="flex items-end gap-2 rounded-3xl border border-orange-100 bg-slate-50 px-4 py-3">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Message ${recipient.username}...`}
              rows={1}
              className="flex-1 resize-none bg-transparent text-sm text-stone-800 outline-none placeholder:text-stone-400"
            />
            <button
              onClick={handleSend}
              disabled={!text.trim()}
              className="flex-shrink-0 rounded-2xl bg-orange-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-orange-600 disabled:opacity-40"
            >
              Send
            </button>
          </div>
          <p className="mt-2 text-center text-xs text-stone-400">
            Enter to send · Shift+Enter for new line
          </p>
        </div>
      </div>
    </div>
  );
}
