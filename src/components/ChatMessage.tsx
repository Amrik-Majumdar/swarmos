import FadeContent from '@/components/reactbits/FadeContent';
import TextType from '@/components/reactbits/TextType';
import type { ChatMessage as Message } from '@/hooks/useOllamaStream';

type ChatMessageProps = {
  message: Message;
  streaming?: boolean;
};

export default function ChatMessage({ message, streaming = false }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <FadeContent className={`mb-4 flex ${isUser ? 'justify-end' : 'justify-start'}`} blur={false}>
      <div
        className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? 'bg-indigo-500/30 text-white'
            : 'border border-white/10 bg-white/5 text-zinc-100'
        }`}
      >
        {isUser ? (
          message.content
        ) : streaming && message.content.length === 0 ? (
          <TextType
            text="Thinking..."
            typingSpeed={40}
            loop={false}
            showCursor
            className="text-zinc-300"
          />
        ) : streaming ? (
          <span>
            {message.content}
            <span className="ml-1 animate-pulse text-indigo-300">|</span>
          </span>
        ) : (
          message.content
        )}
      </div>
    </FadeContent>
  );
}
