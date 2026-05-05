import { useEffect, useRef, useState } from "react";
import {
  createAIChat,
  deleteAIChat,
  getAIChat,
  getAIChats,
  sendAIMessage,
} from "../services/api";
import type { AIChat, AIMessage } from "../types";

export function AIChatPage() {
  const [chats, setChats] = useState<AIChat[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const loadChats = async () => {
    const { data } = await getAIChats();
    setChats(data);
    if (!activeId && data[0]) {
      setActiveId(data[0].id);
    }
  };

  useEffect(() => {
    void loadChats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      return;
    }
    (async () => {
      const { data } = await getAIChat(activeId);
      setMessages(data.messages || []);
    })();
  }, [activeId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const newChat = async () => {
    const { data } = await createAIChat();
    setChats((prev) => [data, ...prev]);
    setActiveId(data.id);
    setMessages([]);
  };

  const removeChat = async (id: number) => {
    if (!confirm("Энэ чатыг устгах уу?")) return;
    await deleteAIChat(id);
    setChats((prev) => prev.filter((c) => c.id !== id));
    if (activeId === id) {
      setActiveId(null);
      setMessages([]);
    }
  };

  const send = async () => {
    const text = input.trim();
    if (!text || sending) return;
    setInput("");
    setSending(true);

    const optimistic: AIMessage = {
      id: -Date.now(),
      chat_id: activeId ?? 0,
      role: "user",
      content: text,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);

    try {
      const { data } = await sendAIMessage({
        message: text,
        chat_id: activeId ?? undefined,
      });
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimistic.id),
        { ...optimistic, id: -optimistic.id },
        data.message,
      ]);
      if (!activeId) {
        setActiveId(data.chat_id);
        void loadChats();
      }
    } catch (e) {
      const errMsg = (e as { response?: { data?: { error?: string } } }).response?.data?.error ?? "Алдаа";
      setMessages((prev) => [
        ...prev,
        {
          id: -Date.now() - 1,
          chat_id: activeId ?? 0,
          role: "assistant",
          content: `❌ ${errMsg}`,
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-full">
      <div className="hidden md:flex w-64 flex-col border-r border-border bg-card">
        <div className="p-3 border-b border-border">
          <button
            type="button"
            onClick={newChat}
            className="w-full rounded-lg bg-accent text-bg font-semibold py-2"
          >
            + Шинэ чат
          </button>
        </div>
        <div className="flex-1 overflow-auto">
          {chats.length === 0 && (
            <div className="p-3 text-sm text-gray-400">Чат байхгүй байна.</div>
          )}
          {chats.map((c) => (
            <div
              key={c.id}
              className={`px-3 py-2 cursor-pointer flex items-center justify-between ${
                activeId === c.id ? "bg-surface" : "hover:bg-surface/60"
              }`}
              onClick={() => setActiveId(c.id)}
            >
              <span className="truncate text-sm">{c.title || "Шинэ чат"}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  void removeChat(c.id);
                }}
                className="text-xs text-gray-500 hover:text-danger"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">AI санхүүгийн зөвлөгч</h1>
            <p className="text-xs text-gray-400">
              Хэрэглэгчийн санхүүгийн мэдээлэлд тулгуурлан Монгол хэлээр зөвлөнө.
            </p>
          </div>
          <button
            type="button"
            onClick={newChat}
            className="md:hidden rounded-lg bg-accent text-bg font-semibold px-3 py-1 text-sm"
          >
            + Чат
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-auto p-6 space-y-3">
          {messages.length === 0 && (
            <div className="text-sm text-gray-400 text-center mt-10">
              Жишээ: <span className="text-accent">"Сардаа хэр хэмнэлт хийж байна?"</span> гэж асууж үзээрэй.
            </div>
          )}
          {messages.map((m) => (
            <div
              key={m.id}
              className={`max-w-[80%] px-4 py-3 rounded-2xl ${
                m.role === "user"
                  ? "ml-auto bg-accent text-bg"
                  : "bg-surface border border-border"
              }`}
            >
              <div className="whitespace-pre-wrap text-sm">{m.content}</div>
            </div>
          ))}
          {sending && (
            <div className="bg-surface border border-border max-w-[80%] px-4 py-3 rounded-2xl text-sm text-gray-400">
              AI бодож байна...
            </div>
          )}
        </div>

        <div className="border-t border-border p-4 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send();
              }
            }}
            placeholder="Асуултаа бичнэ үү..."
            className="flex-1 rounded-lg bg-surface border border-border px-3 py-2"
          />
          <button
            type="button"
            onClick={send}
            disabled={sending || !input.trim()}
            className="rounded-lg bg-accent text-bg font-semibold px-4 disabled:opacity-50"
          >
            Илгээх
          </button>
        </div>
      </div>
    </div>
  );
}
