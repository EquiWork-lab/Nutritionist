import type { ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes, InputHTMLAttributes } from "react";

/**
 * Shared, server-safe UI primitives styled with the cream / graphite / sage /
 * wine token system. No client hooks — these render in server or client
 * components alike. (The one interactive primitive, Accordion, lives in its
 * own 'use client' module and is re-exported below.)
 */

export { Accordion } from "./accordion";
export type { AccordionItem } from "./accordion";

// ---------------------------------------------------------------------------
// Section — a horizontally-centered content band with generous vertical rhythm.
// ---------------------------------------------------------------------------
export function Section({
  children,
  id,
  className = "",
  muted = false,
}: {
  children: ReactNode;
  id?: string;
  className?: string;
  muted?: boolean;
}) {
  return (
    <section id={id} className={muted ? "border-t border-[var(--color-line)] bg-[var(--color-cream-sunk)]" : ""}>
      <div className={`mx-auto max-w-[1180px] px-6 py-16 ${className}`}>{children}</div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Card — a rounded surface used across dashboards, pricing, materials, etc.
// ---------------------------------------------------------------------------
export function Card({
  children,
  className = "",
  highlight = false,
}: {
  children: ReactNode;
  className?: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-[var(--radius-lg)] border bg-[var(--color-cream-raised)] p-6 shadow-[var(--shadow-soft)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] ${
        highlight
          ? "border-[var(--color-wine)] ring-1 ring-[var(--color-wine)]"
          : "border-[var(--color-line)]"
      } ${className}`}
    >
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Field — label + one of input / textarea / select, chosen by the `as` prop.
// ---------------------------------------------------------------------------
type FieldOption = { value: string; label: string };

type FieldBaseProps = {
  label: string;
  name: string;
  id?: string;
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
  className?: string;
};

type FieldInputProps = FieldBaseProps & {
  as?: "input";
  type?: string;
  rows?: never;
  options?: never;
};

type FieldTextareaProps = FieldBaseProps & {
  as: "textarea";
  rows?: number;
  type?: never;
  options?: never;
};

type FieldSelectProps = FieldBaseProps & {
  as: "select";
  options: FieldOption[];
  type?: never;
  rows?: never;
};

export type FieldProps = FieldInputProps | FieldTextareaProps | FieldSelectProps;

const controlBase =
  "w-full rounded-[var(--radius-md)] border border-[var(--color-line-strong)] bg-[var(--color-cream-raised)] px-4 text-[15px] text-[var(--color-graphite)] placeholder:text-[var(--color-ink-faint)] outline-none transition focus:border-[var(--color-sage-dark)] focus:ring-2 focus:ring-[var(--color-sage)]/30";
const controlInput = `${controlBase} h-12`;
const controlArea = `${controlBase} min-h-[96px] py-3 leading-[1.55]`;

export function Field(props: FieldProps) {
  const { label, name, id, required, defaultValue, placeholder, className = "" } = props;
  const fieldId = id ?? name;

  let control: ReactNode;
  if (props.as === "textarea") {
    const textareaProps: TextareaHTMLAttributes<HTMLTextAreaElement> = {
      id: fieldId,
      name,
      required,
      defaultValue,
      placeholder,
      rows: props.rows ?? 4,
      className: controlArea,
    };
    control = <textarea {...textareaProps} />;
  } else if (props.as === "select") {
    const selectProps: SelectHTMLAttributes<HTMLSelectElement> = {
      id: fieldId,
      name,
      required,
      defaultValue,
      className: controlInput,
    };
    control = (
      <select {...selectProps}>
        {props.options.map((opt: FieldOption) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    );
  } else {
    const inputProps: InputHTMLAttributes<HTMLInputElement> = {
      id: fieldId,
      name,
      required,
      defaultValue,
      placeholder,
      type: props.type ?? "text",
      className: controlInput,
    };
    control = <input {...inputProps} />;
  }

  return (
    <label htmlFor={fieldId} className={`grid gap-1.5 ${className}`}>
      <span className="text-[13px] font-medium text-[var(--color-ink-muted)]">
        {label}
        {required ? <span className="text-[var(--color-sage-dark)]"> *</span> : null}
      </span>
      {control}
    </label>
  );
}

// ---------------------------------------------------------------------------
// Button — renders <button> by default, or <a> when `href` is provided.
// ---------------------------------------------------------------------------
type ButtonVariant = "primary" | "accent" | "sage" | "outline" | "ghost";
type ButtonSize = "sm" | "md";

type ButtonCommon = {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  pill?: boolean;
  className?: string;
};

type ButtonAsButton = ButtonCommon & {
  href?: undefined;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  name?: string;
  value?: string;
};

type ButtonAsLink = ButtonCommon & {
  href: string;
  target?: string;
  rel?: string;
};

export type ButtonProps = ButtonAsButton | ButtonAsLink;

const variantClass: Record<ButtonVariant, string> = {
  primary: "bg-[var(--color-graphite)] text-[var(--color-cream)] hover:opacity-90",
  accent: "bg-[var(--color-wine)] text-[var(--color-cream)] hover:bg-[var(--color-wine-dark)]",
  sage: "bg-[var(--color-sage)] text-white hover:bg-[var(--color-sage-dark)]",
  outline:
    "border border-[var(--color-line-strong)] bg-[var(--color-cream-raised)] text-[var(--color-graphite)] hover:border-[var(--color-graphite)]",
  ghost:
    "text-[var(--color-graphite)] underline decoration-[var(--color-line-strong)] underline-offset-4 hover:text-[var(--color-wine)] hover:decoration-[var(--color-wine)]",
};

const sizeClass: Record<ButtonSize, string> = {
  sm: "px-[18px] py-[9px] text-[13px]",
  md: "px-[26px] py-[14px] text-[15px]",
};

export function Button(props: ButtonProps) {
  const { children, variant = "primary", size = "md", pill = true, className = "" } = props;
  const shape = variant === "ghost" ? "" : pill ? "rounded-[var(--radius-pill)]" : "rounded-[var(--radius-md)]";
  const base = `inline-flex items-center justify-center font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-sage-dark)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-cream)] disabled:opacity-50 ${sizeClass[size]} ${shape} ${variantClass[variant]} ${className}`;

  if (props.href !== undefined) {
    return (
      <a href={props.href} target={props.target} rel={props.rel} className={base}>
        {children}
      </a>
    );
  }

  return (
    <button
      type={props.type ?? "button"}
      disabled={props.disabled}
      name={props.name}
      value={props.value}
      className={base}
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Badge — small pill label (e.g. "Премиум", "Активен").
// ---------------------------------------------------------------------------
type BadgeVariant = "neutral" | "sage" | "wine";

export function Badge({
  children,
  variant = "sage",
  className = "",
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  const tone: Record<BadgeVariant, string> = {
    neutral: "bg-[var(--color-cream-sunk)] text-[var(--color-ink-faint)]",
    sage: "bg-[var(--color-sage-tint)] text-[var(--color-sage-dark)]",
    wine: "bg-[var(--color-wine-tint)] text-[var(--color-wine-dark)]",
  };
  return (
    <span
      className={`inline-flex items-center rounded-[var(--radius-pill)] px-3 py-1 text-[12px] font-semibold tracking-[0.02em] ${tone[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
