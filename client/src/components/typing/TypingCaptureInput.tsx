import { forwardRef, useEffect, useRef, useState } from 'react';

interface TypingCaptureInputProps {
  /** The active word's typed text from the engine (wordStates[currentWordIndex].typed). */
  typed: string;
  /** Replays one key into the engine: a single character, ' ' or 'Backspace'. */
  onKey: (key: string) => void;
  dir?: 'ltr' | 'rtl';
}

/**
 * Invisible text input that lets phone/tablet users type into the typing
 * engine. The engine itself only hears window keydown events, which a phone
 * never produces because no input is focused — so without this component the
 * on-screen keyboard never even opens and the test is view-only on mobile.
 *
 * How it works: the parent focuses this input when the user taps the typing
 * area (touch/pen pointers only; desktop keeps the window-keydown path). The
 * phone keyboard then edits this input's value, and every change is diffed
 * against the engine's current word and replayed through onKey — appended
 * characters are typed, a space commits the word (and clears the buffer for
 * the next word), and a shortened value sends Backspaces. The engine's own
 * keydown listener ignores events coming from this input (data-typing-capture)
 * so a key is never counted twice on keyboards that fire both.
 *
 * The input stays technically visible (1px, nearly transparent, 16px font to
 * stop iOS zooming on focus) because iOS refuses to open the keyboard for
 * display:none or fully hidden fields.
 */
export const TypingCaptureInput = forwardRef<HTMLInputElement, TypingCaptureInputProps>(
  function TypingCaptureInput({ typed, onKey, dir = 'ltr' }, ref) {
    // Shadow of what the engine has for the current word, advanced locally as
    // we replay so a single change event carrying several characters (fast
    // typing, swipe keyboards) is applied in order even before React commits.
    const shadow = useRef(typed);
    const [draft, setDraft] = useState(typed);
    const composing = useRef(false);
    const processValue = (value: string) => {
      let current = shadow.current;
      if (value === current) return;
      if (value.startsWith(current)) {
        for (const ch of Array.from(value.slice(current.length))) {
          onKey(ch);
          current = ch === ' ' ? '' : current + ch;
        }
      } else if (current.startsWith(value)) {
        const count = Array.from(current).length - Array.from(value).length;
        for (let i = 0; i < count; i++) onKey('Backspace');
        current = value;
      } else {
        for (let i = 0; i < Array.from(current).length; i++) onKey('Backspace');
        current = '';
        for (const ch of Array.from(value)) {
          onKey(ch);
          current = ch === ' ' ? '' : current + ch;
        }
      }
      shadow.current = current;
    };
    useEffect(() => {
      shadow.current = typed;
      if (!composing.current) setDraft(typed);
    }, [typed]);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setDraft(event.target.value);
      if (!composing.current) processValue(event.target.value);
    };

    return (
      <input
        ref={ref}
        type="text"
        data-typing-capture="true"
        aria-label="Typing input — tap the text above and type here"
        className="absolute bottom-0 left-0 h-px w-px opacity-[0.01] pointer-events-none"
        style={{ fontSize: 16 }}
        dir={dir}
        value={draft}
        onChange={handleChange}
        onCompositionStart={() => { composing.current = true; }}
        onCompositionEnd={(event) => {
          composing.current = false;
          processValue(event.currentTarget.value);
        }}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        tabIndex={-1}
      />
    );
  },
);
