import { useId, type InputHTMLAttributes, type ReactNode } from "react";

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  label: string;
  error?: string;
  hint?: string;
  /** Contenido a la derecha dentro del campo (por ejemplo, mostrar/ocultar contraseña). */
  trailing?: ReactNode;
}

export function Field({ label, error, hint, trailing, className = "", ...rest }: Props) {
  const id = useId();
  const messageId = `${id}-msg`;
  const hasMessage = Boolean(error || hint);
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          {...rest}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={hasMessage ? messageId : undefined}
          className={`min-h-12 w-full rounded-control border bg-surface px-4 text-base transition placeholder:text-muted/60 focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15 ${
            error ? "border-danger" : "border-line hover:border-ink/30"
          } ${trailing ? "pr-12" : ""} ${className}`}
        />
        {trailing && <div className="absolute inset-y-0 right-1.5 flex items-center">{trailing}</div>}
      </div>
      {hasMessage && (
        <p id={messageId} className={`mt-1.5 text-sm ${error ? "font-medium text-danger" : "text-muted"}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
