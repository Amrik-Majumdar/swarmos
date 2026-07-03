import { useEffect, useRef, useState } from 'react';
import ChatMessage from '@/components/ChatMessage';
import ScrollReveal from '@/components/reactbits/ScrollReveal';
import { useOllamaStream } from '@/hooks/useOllamaStream';

export default function Chat() {
  const { messages, streaming, error, sendMessage, stop } = useOllamaStream();
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const text = input;
    setInput('');
    await sendMessage(text);
  };

  return (
    <div className="flex h-[calc(100dvh-8rem)] flex-col">
      <div ref={scrollRef} className="flex-1 overflow-y-auto pb-4">
        {messages.length === 0 ? (
          <ScrollReveal containerClassName="mt-8 text-center text-sm text-zinc-500">
            Direct Ollama access via your Tailscale bridge. Ask about pipeline status, sources, or leads.
          </ScrollReveal>
        ) : (
          messages.map((message, index) => (
            <ChatMessage
              key={message.id}
              message={message}
              streaming={streaming && index === messages.length - 1 && message.role === 'assistant'}
            />
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {error && <p className="mb-2 text-xs text-red-300">{error}</p>}

      <form
        onSubmit={submit}
        className="sticky bottom-0 border-t border-white/10 bg-[#0a0a0f]/95 pb-[env(safe-area-inset-bottom)] pt-3 backdrop-blur-md"
      >
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Message llama3…"
            className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none ring-indigo-500 focus:ring-2"
          />
          {streaming ? (
            <button
              type="button"
              onClick={stop}
              className="rounded-xl border border-white/10 px-4 py-3 text-sm text-zinc-300"
            >
              Stop
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              className="rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white disabled:opacity-40"
            >
              Send
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
