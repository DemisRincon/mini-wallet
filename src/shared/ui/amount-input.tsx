"use client";

import { useLayoutEffect, useRef, type ComponentProps, type Ref } from "react";
import {
  caretAfterSignificant,
  countSignificant,
  formatAmountInput,
  nextAmountInput,
} from "./amount-mask";
import { TextField } from "./text-field";

type AmountInputProps = Omit<
  ComponentProps<typeof TextField>,
  "value" | "defaultValue" | "onChange" | "type" | "inputMode" | "startAdornment"
> & {
  /** Raw value without grouping, e.g. "1234.5". Parse it with `parseAmount`. */
  value: string;
  onValueChange: (raw: string) => void;
  ref?: Ref<HTMLInputElement>;
};

export function AmountInput({ value, onValueChange, ref, ...props }: AmountInputProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const pendingCaret = useRef<number | null>(null);
  const shown = formatAmountInput(value);

  // Re-inserting commas moves the caret to the end; put it back where the person was.
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (input && pendingCaret.current !== null && input === document.activeElement) {
      input.setSelectionRange(pendingCaret.current, pendingCaret.current);
    }
    pendingCaret.current = null;
  }, [shown]);

  return (
    <TextField
      {...props}
      ref={(node) => {
        inputRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      startAdornment="$"
      value={shown}
      onChange={(event) => {
        const typed = event.target.value;
        const next = nextAmountInput(value, typed);
        if (next === value) return;

        const caret = event.target.selectionStart ?? typed.length;
        pendingCaret.current = caretAfterSignificant(
          formatAmountInput(next),
          countSignificant(typed.slice(0, caret)),
        );
        onValueChange(next);
      }}
    />
  );
}
