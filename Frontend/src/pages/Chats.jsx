// pages/Chats.jsx
import { useState, useEffect } from "react";
import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../hooks/useAuth";
import ChatSidebar from "../components/ChatSidebar";
import Card from "../ui-components/Card";

export default function Chats() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeRecipient, setActiveRecipient] = useState(null);

  useEffect(() => {
    axiosInstance.get("/conversations")
      .then(({ data }) => setConversations(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const getOtherParticipant = (convo) =>
    convo.participants.find(
      (p) => p._id?.toString() !== user._id?.toString(),
    );

  if (loading) return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 text-center text-stone-500">
      Loading chats...
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-2xl space-y-4">
        <h1 className="text-2xl font-semibold text-stone-900">Messages</h1>

        {conversations.length === 0 && (
          <Card className="p-8 text-center text-stone-400">
            No conversations yet. Message an author from any post!
          </Card>
        )}

        {conversations.map((convo) => {
          const other = getOtherParticipant(convo);
          if (!other) return null;
          return (
            <button
              key={convo._id}
              onClick={() => setActiveRecipient(other)}
              className="w-full text-left"
            >
              <Card className="flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-md">
                {other.profilePicture ? (
                  <img
                    src={other.profilePicture}
                    className="h-12 w-12 rounded-full object-cover flex-shrink-0"
                    alt={other.username}
                  />
                ) : (
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600 font-semibold text-lg">
                    {other.username?.[0]?.toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-stone-900">{other.username}</p>
                  {convo.lastMessage?.text && (
                    <p className="truncate text-sm text-stone-500">
                      {convo.lastMessage.sender?.toString() === user._id?.toString() ? "You: " : ""}
                      {convo.lastMessage.text}
                    </p>
                  )}
                </div>
                {convo.updatedAt && (
                  <p className="flex-shrink-0 text-xs text-stone-400">
                    {new Date(convo.updatedAt).toLocaleDateString()}
                  </p>
                )}
              </Card>
            </button>
          );
        })}
      </div>

      {activeRecipient && (
        <ChatSidebar
          recipient={activeRecipient}
          onClose={() => setActiveRecipient(null)}
        />
      )}
    </div>
  );
}