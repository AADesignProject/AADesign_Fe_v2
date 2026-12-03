'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { type FormEvent, Fragment, useEffect, useRef, useState } from 'react';
import { BsSendFill, BsXLg } from 'react-icons/bs';

import type { Dictionary } from '@/lib/dictionary';

import styles from './ChatWidget.module.scss';

type Message = { role: 'user' | 'assistant'; content: string };

// Site paths the assistant mentions become links (client-side, so the
// conversation survives the navigation).
const pathPattern =
  /((?:\/en)?\/(?:construction|services|profile|contact)[\w\-/]*)/;

const Linkified = ({ text }: { text: string }) =>
  text.split(pathPattern).map((part, index) =>
    index % 2 ? (
      <Link key={index} href={part}>
        {part}
      </Link>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    )
  );

// The panel only; FloatingContact owns the button that opens it.
const ChatWidget = ({
  text,
  open,
  onClose,
}: {
  text: Dictionary['chat'];
  open: boolean;
  onClose: () => void;
}) => {
  const { locale } = useParams<{ locale: string }>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages]);

  const send = async (question: string) => {
    const content = question.trim();
    if (!content || busy) return;
    const history: Message[] = [...messages, { role: 'user', content }];
    setMessages([...history, { role: 'assistant', content: '' }]);
    setInput('');
    setBusy(true);

    const setReply = (reply: string) =>
      setMessages([...history, { role: 'assistant', content: reply }]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Failed turns (empty replies) are not sent back.
        body: JSON.stringify({
          locale,
          messages: history.filter((message) => message.content),
        }),
      });
      if (!response.ok || !response.body) {
        setReply(response.status === 429 ? text.rateLimited : text.error);
        return;
      }
      const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader();
      let reply = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += value;
        setReply(reply);
      }
      if (!reply) setReply(text.error);
    } catch {
      setReply(text.error);
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    send(input);
  };

  if (!open) return null;

  return (
    <section
      className={styles.panel}
      role="dialog"
      aria-labelledby="chat-title"
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
    >
      <header className={styles.head}>
        <div>
          <h2 id="chat-title" className={styles.title}>
            {text.title}
          </h2>
          <p className={styles.subtitle}>{text.subtitle}</p>
        </div>
        <button
          type="button"
          className={styles.iconButton}
          onClick={onClose}
          aria-label={text.close}
        >
          <BsXLg aria-hidden="true" focusable="false" />
        </button>
      </header>

      <div ref={logRef} className={styles.log} role="log">
        <p className={styles.assistant}>{text.greeting}</p>
        {messages.map((message, index) => (
          <p key={index} className={styles[message.role]}>
            {message.content ? (
              <Linkified text={message.content} />
            ) : (
              <span className={styles.typing}>{text.thinking}</span>
            )}
          </p>
        ))}
        {!messages.length && (
          <div className={styles.suggestions}>
            {text.suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => send(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>

      <form className={styles.form} onSubmit={onSubmit}>
        <textarea
          ref={inputRef}
          value={input}
          rows={1}
          maxLength={1000}
          placeholder={text.placeholder}
          aria-label={text.placeholder}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            // Enter sends, Shift+Enter adds a line (not while composing
            // Vietnamese with an IME).
            if (
              event.key === 'Enter' &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              send(input);
            }
          }}
        />
        <button
          type="submit"
          className={styles.sendButton}
          disabled={busy || !input.trim()}
          aria-label={text.send}
        >
          <BsSendFill aria-hidden="true" focusable="false" />
        </button>
      </form>
      <p className={styles.disclaimer}>{text.disclaimer}</p>
    </section>
  );
};

export default ChatWidget;
