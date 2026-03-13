import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Bot, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const peekMessages = [
  "Looking for help with AI? I can point you in the right direction.",
  "Not sure where to start with AI? Tell me what you're trying to solve.",
  "Curious how AI could help your business? Ask me anything.",
  "Need help figuring out if AI is right for your challenge? Let's chat.",
];

export function AIChatbot() {
  const [open, setOpen] = useState(false);
  const [showPeek, setShowPeek] = useState(false);
  const [peekDismissed, setPeekDismissed] = useState(false);
  const [peekText] = useState(() => peekMessages[Math.floor(Math.random() * peekMessages.length)]);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hi there! I'm the Human Agency AI assistant.\n\nTell me what you're looking for and I'll help you find the right service, article, or next step. For example:\n\n• \"What services do you offer?\"\n• \"How can AI help my support team?\"\n• \"I need help automating invoices\"" }
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (peekDismissed || open) return;
    const timer = setTimeout(() => setShowPeek(true), 5000);
    return () => clearTimeout(timer);
  }, [peekDismissed, open]);

  useEffect(() => {
    if (open) {
      setShowPeek(false);
      setPeekDismissed(true);
    }
  }, [open]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || streaming) return;

    setInput("");
    setMessages(prev => [...prev, { role: "user", content: text }]);
    setStreaming(true);
    setMessages(prev => [...prev, { role: "assistant", content: "" }]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, conversationId }),
      });

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const event = JSON.parse(line.slice(6));
            if (event.content) {
              setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  ...updated[updated.length - 1],
                  content: updated[updated.length - 1].content + event.content,
                };
                return updated;
              });
            }
            if (event.conversationId && !conversationId) {
              setConversationId(event.conversationId);
            }
            if (event.done) break;
          } catch {}
        }
      }
    } catch {
      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          content: "Sorry, I had trouble processing that. Please try again.",
        };
        return updated;
      });
    }

    setStreaming(false);
  };

  const handleQuickAction = (text: string) => {
    setInput(text);
    setOpen(true);
  };

  return (
    <>
      {!open && (
        <div className="fixed bottom-8 left-8 z-50 flex flex-col items-start gap-3">
          {showPeek && !peekDismissed && (
            <div className="relative bg-background border border-border/60 rounded-2xl rounded-bl-md shadow-xl p-4 max-w-[280px] animate-in slide-in-from-bottom-2 fade-in duration-300" data-testid="chat-peek">
              <button
                onClick={(e) => { e.stopPropagation(); setPeekDismissed(true); setShowPeek(false); }}
                className="absolute top-2 right-2 text-foreground/30 hover:text-foreground transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              <p className="text-sm text-foreground/70 font-light leading-relaxed pr-4">{peekText}</p>
              <button
                onClick={() => setOpen(true)}
                className="mt-3 text-xs font-medium text-foreground/50 hover:text-foreground transition-colors"
              >
                Chat with us →
              </button>
            </div>
          )}
          <button
            onClick={() => setOpen(true)}
            className="w-14 h-14 bg-foreground text-background rounded-full shadow-xl hover:scale-110 transition-all flex items-center justify-center"
            data-testid="button-open-chat"
          >
            <MessageCircle className="w-6 h-6" />
          </button>
        </div>
      )}

      {open && (
        <div className="fixed bottom-8 left-8 z-50 w-[380px] h-[520px] bg-background border border-border/60 rounded-[2rem] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-300" data-testid="chatbot-panel">
          <div className="flex items-center justify-between p-5 border-b border-border/40 bg-foreground/[0.02]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-foreground/10 flex items-center justify-center">
                <Bot className="w-4 h-4 text-foreground/70" />
              </div>
              <div>
                <p className="text-sm font-medium">Human Agency AI</p>
                <p className="text-xs text-foreground/40">How can we help?</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-foreground/40 hover:text-foreground transition-colors" data-testid="button-close-chat">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                {msg.role === "assistant" && (
                  <div className="w-7 h-7 rounded-full bg-foreground/10 flex items-center justify-center flex-shrink-0 mt-1">
                    <Bot className="w-3.5 h-3.5 text-foreground/60" />
                  </div>
                )}
                <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-foreground text-background rounded-br-md"
                    : "bg-foreground/5 text-foreground rounded-bl-md"
                }`}>
                  {msg.content || (streaming && i === messages.length - 1 ? (
                    <span className="animate-pulse">Thinking...</span>
                  ) : "")}
                </div>
                {msg.role === "user" && (
                  <div className="w-7 h-7 rounded-full bg-foreground/20 flex items-center justify-center flex-shrink-0 mt-1">
                    <User className="w-3.5 h-3.5 text-foreground/60" />
                  </div>
                )}
              </div>
            ))}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pl-10" data-testid="quick-actions">
                {["What services do you offer?", "How can AI help my team?", "I want to book a call"].map((q, i) => (
                  <button
                    key={i}
                    onClick={() => handleQuickAction(q)}
                    className="text-xs px-3 py-2 rounded-full border border-border/40 text-foreground/50 hover:border-foreground/30 hover:text-foreground transition-all"
                    data-testid={`quick-action-${i}`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="p-4 border-t border-border/40 flex gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tell us what you need..."
              className="flex-1 h-11 rounded-full border-border/40 bg-foreground/[0.02] text-sm px-4"
              disabled={streaming}
              data-testid="input-chat"
            />
            <Button
              type="submit"
              disabled={streaming || !input.trim()}
              className="h-11 w-11 rounded-full bg-foreground text-background hover:bg-foreground/90 p-0 flex-shrink-0"
              data-testid="button-send-chat"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      )}
    </>
  );
}
