import { Fragment, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { site, terminal, type TerminalCommand } from '../../content';
import { cn } from '../../lib/utils';

type LineKind = 'command' | 'output' | 'accent';

interface Line {
  id: number;
  kind: LineKind;
  text: string;
}

const WELCOME: Line[] = terminal.welcome.map((text, i) => ({ id: -1 - i, kind: 'output', text }));
const COMMANDS = new Set<string>(terminal.commands);

/** URLs, site-relative paths to the résumé and email addresses in output become links. */
const LINK_PATTERN = /(https?:\/\/\S+|\/\S+\.pdf|[\w.+-]+@[\w-]+\.[\w.-]+)/g;

function linkify(text: string) {
  return text.split(LINK_PATTERN).map((part, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
    const isEmail = part.includes('@') && !part.startsWith('http');
    const isFile = part.endsWith('.pdf') && !part.startsWith('http');
    return (
      <a
        key={i}
        href={isEmail ? `mailto:${part}` : part}
        {...(isFile
          ? { download: site.resumeFileName }
          : isEmail
            ? {}
            : { target: '_blank', rel: 'noreferrer' })}
        className="underline decoration-line-strong underline-offset-4 hover:text-saffron hover:decoration-saffron"
      >
        {part}
      </a>
    );
  });
}

/** Opens the visitor's email app (an anchor click, so it never replaces this page). */
function openMail(email: string) {
  const a = document.createElement('a');
  a.href = `mailto:${email}`;
  a.click();
}

/**
 * The depot terminal: a real text input that runs a few commands, with history on
 * ArrowUp/ArrowDown. Keys are handled only on the input itself, never on the window.
 * New output is announced through the log region (role="log" is a polite live region).
 */
export function DepotTerminal({ className }: { className?: string }) {
  const [lines, setLines] = useState<Line[]>(WELCOME);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  /** Index into history while browsing with the arrows; history.length = not browsing. */
  const [cursor, setCursor] = useState(0);
  const nextId = useRef(0);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mailTimer = useRef<number | undefined>(undefined);

  // Keep the newest line in view (scrolls the terminal body only, never the page).
  useEffect(() => {
    const body = bodyRef.current;
    if (body) body.scrollTop = body.scrollHeight;
  }, [lines]);

  useEffect(() => () => window.clearTimeout(mailTimer.current), []);

  const make = (kind: LineKind, text: string): Line => ({ id: nextId.current++, kind, text });

  function run(raw: string) {
    const input = raw.trim().replace(/\s+/g, ' ');
    if (!input) return;
    const history2 = [...history, input];
    setHistory(history2);
    setCursor(history2.length);

    const command = input.toLowerCase();
    if (command === 'clear') {
      setLines([]);
      return;
    }

    const echo = make('command', input);
    if (!COMMANDS.has(command)) {
      setLines((l) => [...l, echo, make('output', terminal.notFound(input))]);
      return;
    }

    const name = command as TerminalCommand;
    if (name === 'hire sumit') {
      const extra = site.email
        ? terminal.hireEmailLine.replace('{email}', site.email)
        : terminal.hireNoEmail.replace('{linkedin}', site.linkedinUrl);
      const out = site.email ? [...terminal.output[name], extra] : [extra];
      setLines((l) => [...l, echo, ...out.map((t) => make('accent', t))]);
      window.clearTimeout(mailTimer.current);
      if (site.email) {
        mailTimer.current = window.setTimeout(() => openMail(site.email), terminal.hireDelayMs);
      }
      return;
    }

    setLines((l) => [...l, echo, ...terminal.output[name].map((t) => make('output', t))]);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    run(value);
    setValue('');
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    if (history.length === 0) return;
    e.preventDefault();
    const next =
      e.key === 'ArrowUp' ? Math.max(0, cursor - 1) : Math.min(history.length, cursor + 1);
    setCursor(next);
    setValue(next === history.length ? '' : history[next]);
  }

  function onQuick(command: TerminalCommand) {
    run(command);
  }

  return (
    <div
      className={cn(
        // The input hides its own outline; the frame lights up instead while it has focus.
        'flex flex-col overflow-hidden rounded-[18px] border border-line bg-sky-deep shadow-[0_24px_60px_-20px_rgb(0_0_0/0.6)] transition-colors has-[input:focus-visible]:border-saffron/70',
        className,
      )}
    >
      <div className="flex h-[41px] shrink-0 items-center gap-2 border-b border-line bg-surface px-4">
        <span aria-hidden="true" className="size-3 rounded-full bg-[#e0604b]" />
        <span aria-hidden="true" className="size-3 rounded-full bg-saffron" />
        <span aria-hidden="true" className="size-3 rounded-full bg-mint" />
        <p className="ml-3.5 font-mono text-sm text-ink-muted">{terminal.title}</p>
      </div>

      {/* Clicking the screen focuses the input, as in a real terminal (text can still be selected). */}
      <div
        ref={bodyRef}
        className="h-[247px] cursor-text overflow-y-auto overscroll-contain px-5 pt-4 pb-3 font-mono text-[15px] leading-7"
        onClick={() => {
          if (!window.getSelection()?.toString()) inputRef.current?.focus();
        }}
      >
        <div role="log" aria-label={terminal.outputLabel} aria-live="polite">
          {lines.map((line) => (
            <p
              key={line.id}
              className={cn(
                'break-words whitespace-pre-wrap',
                line.kind === 'accent' ? 'text-saffron' : 'text-ink-soft',
              )}
            >
              {line.kind === 'command' ? (
                <>
                  <span className="text-mint">{terminal.prompt}</span>{' '}
                  <span className="text-ink">{line.text}</span>
                </>
              ) : (
                linkify(line.text)
              )}
            </p>
          ))}
        </div>

        <form onSubmit={onSubmit} className="flex items-center gap-2.5">
          <span aria-hidden="true" className="text-mint">
            {terminal.prompt}
          </span>
          <label htmlFor="depot-terminal-input" className="sr-only">
            {terminal.inputLabel}
          </label>
          <input
            ref={inputRef}
            id="depot-terminal-input"
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={terminal.placeholder}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
            className="-my-2 h-11 min-w-0 flex-1 bg-transparent text-ink caret-saffron outline-none placeholder:text-ink-faint focus-visible:outline-none"
          />
        </form>
      </div>

      <div
        role="group"
        aria-label={terminal.quickLabel}
        className="flex shrink-0 flex-wrap gap-2 border-t border-line bg-surface/60 px-4 py-[13px]"
      >
        {terminal.quickCommands.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onQuick(c)}
            className="touch-hit h-[33px] rounded-xs border border-line-strong px-3.5 font-mono text-sm text-ink transition-colors hover:border-saffron hover:text-saffron-soft"
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
