import { LinkButton } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <Logo className="mx-auto h-12" />
        <h1 className="mt-8 font-display text-3xl font-bold text-ink">Page introuvable</h1>
        <p className="mt-2 text-ink-soft">Ce lien n&apos;existe pas ou plus.</p>
        <LinkButton href="/" className="mt-6">Retour à l&apos;accueil</LinkButton>
      </div>
    </main>
  );
}
