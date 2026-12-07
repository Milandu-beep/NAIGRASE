import { cn } from "@/lib/utils";

const control =
  "w-full rounded-2xl border border-transparent bg-surface px-4 py-3 text-[15px] text-ink placeholder:text-ink-soft/60 " +
  "transition hover:bg-brand-50/60 focus:border-brand/40 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand/10 " +
  "disabled:cursor-not-allowed disabled:opacity-60";

export function Label({ children, htmlFor, hint }: { children: React.ReactNode; htmlFor?: string; hint?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-ink">
      {children}
      {hint && <span className="ml-1 font-normal text-ink-soft">{hint}</span>}
    </label>
  );
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(control, "h-12 py-0", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(control, "min-h-28 resize-y leading-relaxed", className)} {...props} />;
}

export function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(control, "h-12 py-0", className)} {...props} />;
}

export function Field({
  label,
  hint,
  id,
  children,
  className,
}: {
  label: string;
  hint?: string;
  id?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <Label htmlFor={id} hint={hint}>
        {label}
      </Label>
      {children}
    </div>
  );
}

export function FormError({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-2xl bg-accent-50 px-4 py-3 text-sm font-medium text-accent-600">
      {children}
    </p>
  );
}
