
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) throw error;

        if (data.session) {
          router.push("/");
          router.refresh();
        } else {
          setMessage(
            "Inscription réussie. Vérifiez votre boîte mail pour confirmer votre adresse."
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        router.push("/");
        router.refresh();
      }
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Une erreur est survenue."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    if (!email) {
      setMessage("Veuillez saisir votre adresse e-mail.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;

      setMessage(
        "Un lien de réinitialisation a été envoyé à votre adresse e-mail."
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Une erreur est survenue."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-center text-3xl font-black text-blue-600">
          AUDITLY
        </h1>

        <h2 className="mt-6 text-center text-xl font-bold text-slate-900">
          {isForgotPassword
            ? "Réinitialisation du mot de passe"
            : isSignup
              ? "Créer un compte"
              : "Connexion"}
        </h2>

        <p className="mt-2 text-center text-sm text-slate-500">
          {isForgotPassword
            ? "Entrez votre adresse e-mail pour recevoir un lien de récupération."
            : isSignup
              ? "Créez votre espace personnel AUDITLY."
              : "Connectez-vous à votre espace AUDITLY."}
        </p>

        <form
          onSubmit={(e) => {
            if (isForgotPassword) {
              e.preventDefault();
              void handleForgotPassword();
            } else {
              void handleSubmit(e);
            }
          }}
          className="mt-8 space-y-4"
        >
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Adresse e-mail
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              placeholder="vous@exemple.com"
            />
          </div>

          {!isForgotPassword && (
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Mot de passe
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                placeholder="Minimum 6 caractères"
              />
            </div>
          )}

          {!isSignup && !isForgotPassword && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => {
                  setIsForgotPassword(true);
                  setMessage("");
                }}
                className="text-sm font-semibold text-blue-600 hover:underline"
              >
                Mot de passe oublié ?
              </button>
            </div>
          )}

          {message && (
            <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading
              ? "Chargement..."
              : isForgotPassword
                ? "Envoyer le lien de récupération"
                : isSignup
                  ? "Créer mon compte"
                  : "Se connecter"}
          </button>
        </form>

        {isForgotPassword ? (
          <button
            type="button"
            onClick={() => {
              setIsForgotPassword(false);
              setMessage("");
            }}
            className="mt-6 w-full text-center text-sm font-semibold text-blue-600 hover:underline"
          >
            Retour à la connexion
          </button>
        ) : (
          <p className="mt-6 text-center text-sm text-slate-600">
            {isSignup ? "Vous avez déjà un compte ?" : "Pas encore de compte ?"}{" "}
            <button
              type="button"
              onClick={() => {
                setIsSignup(!isSignup);
                setMessage("");
              }}
              className="font-semibold text-blue-600 hover:underline"
            >
              {isSignup ? "Se connecter" : "Créer un compte"}
            </button>
          </p>
        )}
      </div>
    </main>
  );
}
