import { useEffect, useState } from 'react';
import { formatBrl, parseBrlInput } from '../../lib/price';
import { TextField } from '../TextField/TextField';

interface PriceInputProps {
  id: string;
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  placeholder?: string;
  message?: string | null;
  size?: 'large' | 'small';
}

function display(value: number | null): string {
  return value === null ? '' : formatBrl(value);
}

export function PriceInput({ id, label, value, onChange, placeholder, message, size }: PriceInputProps) {
  const [text, setText] = useState(() => display(value));

  useEffect(() => {
    setText((current) => (parseBrlInput(current) === value ? current : display(value)));
  }, [value]);

  return (
    <TextField
      id={id}
      label={label}
      value={text}
      size={size}
      placeholder={placeholder}
      message={message}
      inputMode="decimal"
      autoComplete="off"
      onValueChange={(next) => {
        setText(next);
        onChange(parseBrlInput(next));
      }}
      onBlur={() => {
        const parsed = parseBrlInput(text);
        setText(parsed === null ? (text.trim() ? text : '') : formatBrl(parsed));
      }}
    />
  );
}
