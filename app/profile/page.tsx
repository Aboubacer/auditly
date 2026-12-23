
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  UserRound,
  Mail,
  CalendarDays,
  LockKeyhole,
  ArrowLeft,
  Save,
  Loader2,
  ShieldCheck,
} from "lucide-react";

const translations = {
  fr: {
    back: "Retour au tableau de bord",
    title: "Mon profil",
    subtitle: "G\u00e9rez les informations et la s\u00e9curit\u00e9 de votre compte AUDITLY.",
    account: "Informations du compte",
    fullName: "Nom complet",
    saveProfile: "Enregistrer le profil",
    profileSuccess: "Votre profil a été mis à jour.",
    identity: "Votre identit\u00e9 sur AUDITLY",
    email: "Adresse e-mail",
    creationDate: "Date de cr\u00e9ation",
    unavailable: "Non disponible",
    authenticated: "Compte authentifi\u00e9 avec Supabase",
    passwordTitle: "Modifier le mot de passe",
    passwordDescription: "Choisissez un nouveau mot de passe s\u00e9curis\u00e9.",
    newPassword: "Nouveau mot de passe",
    confirmPassword: "Confirmer le nouveau mot de passe",
    minimum: "Minimum 8 caract\u00e8res",
    confirmPlaceholder: "Confirmez votre mot de passe",
    saving: "Enregistrement...",
    updatePassword: "Modifier mon mot de passe",
    signOut: "Se d\u00e9connecter",
    passwordTooShort: "Le mot de passe doit contenir au moins 8 caract\u00e8res.",
    passwordMismatch: "Les deux mots de passe ne correspondent pas.",
    passwordSuccess: "Votre mot de passe a \u00e9t\u00e9 modifi\u00e9 avec succ\u00e8s.",
  },  en: {
    back: "Back to dashboard",
    title: "My profile",
    subtitle: "Manage your AUDITLY account information and security.",
    account: "Account information",
    fullName: "Full name",
    saveProfile: "Save profile",
    profileSuccess: "Your profile has been updated.",
    identity: "Your identity on AUDITLY",
    email: "Email address",
    creationDate: "Creation date",
    unavailable: "Not available",
    authenticated: "Account authenticated with Supabase",
    passwordTitle: "Change password",
    passwordDescription: "Choose a new secure password.",
    newPassword: "New password",
    confirmPassword: "Confirm new password",
    minimum: "Minimum 8 characters",
    confirmPlaceholder: "Confirm your password",
    saving: "Saving...",
    updatePassword: "Change my password",
    signOut: "Sign out",
    passwordTooShort: "Your password must contain at least 8 characters.",
    passwordMismatch: "The two passwords do not match.",
    passwordSuccess: "Your password has been changed successfully.",
  },
};

export default function ProfilePage() {
  const router = useRouter();
  const [language, setLanguage] = useState<"fr" | "en">("fr");
  const t = translations[language];
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [createdAt, setCreatedAt] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace("/login");
        return;
      }

      setEmail(data.user.email ?? "");
      setFullName(data.user.user_metadata?.full_name ?? "");
      setLanguage(
       data.user.user_metadata?.preferred_language === "en" ? "en" : "fr"
      );
      setCreatedAt(data.user.created_at ?? "");
      setLoading(false);
    }

    loadProfile();
  }, [router]);

  async function handleProfileUpdate(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setMessage("");
  setErrorMessage("");

  if (!fullName.trim()) {
    setErrorMessage(
      language === "fr"
        ? "Veuillez saisir votre nom complet."
        : "Please enter your full name."
    );
    return;
  }

  setSavingProfile(true);

  const { error } = await supabase.auth.updateUser({
    data: {
      full_name: fullName.trim(),
    },
  });

  setSavingProfile(false);

  if (error) {
    setErrorMessage(error.message);
    return;
  }

  setMessage(t.profileSuccess);
}

  async function handlePasswordUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setErrorMessage("");

    if (password.length < 8) {
      setErrorMessage(t.passwordTooShort);
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage(t.passwordMismatch);
      return;
    }

    setSaving(true);

    const { error } = await supabase.auth.updateUser({
      password,
    });

    setSaving(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setMessage(t.passwordSuccess);
    setConfirmPassword("");
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-blue-600" size={32} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10">
      <div className="mx-auto max-w-3xl">
        <button
          onClick={() => router.push("/")}
          className="mb-8 flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          {t.back}
        </button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
          <p className="mt-2 text-slate-500">
            {t.subtitle}
          </p>
        </div>

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-700">
              {email.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {t.account}
              </h2>
              <p className="text-sm text-slate-500">
                {t.identity}
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <Mail className="mt-1 text-blue-600" size={20} />
              <div>
                <p className="text-sm text-slate-500">{t.email}</p>
                <p className="font-semibold text-slate-800">{email}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CalendarDays className="mt-1 text-blue-600" size={20} />
              <div>
                <p className="text-sm text-slate-500">{t.creationDate}</p>
                <p className="font-semibold text-slate-800">
                  {createdAt
                    ? new Date(createdAt).toLocaleDateString(language === "fr" ? "fr-FR" : "en-US")
                    : "{t.unavailable}"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <ShieldCheck className="text-green-600" size={20} />
              <p className="text-sm font-medium text-green-700">
                {t.authenticated}
              </p>
            </div>
          </div>

                </section>

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <UserRound className="text-blue-600" size={23} />
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {t.fullName}
              </h2>
              <p className="text-sm text-slate-500">
                {t.identity}
              </p>
            </div>
          </div>

          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
              maxLength={80}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder={t.fullName}
            />

            {message && (
              <p className="text-sm text-green-600">{message}</p>
            )}

            {errorMessage && (
              <p className="text-sm text-red-600">{errorMessage}</p>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              {savingProfile ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}
              {savingProfile ? t.saving : t.saveProfile}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <LockKeyhole className="text-blue-600" size={23} />
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {t.passwordTitle}
              </h2>
              <p className="text-sm text-slate-500">
                {t.passwordDescription}
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordUpdate} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                {t.newPassword}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="{t.minimum}"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                {t.confirmPassword}
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="{t.confirmPlaceholder}"
              />
            </div>

            {errorMessage && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {errorMessage}
              </p>
            )}

            {message && (
              <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <Save size={18} />
              )}
              {saving ? t.saving : t.updatePassword}
             </button>
          </form>
        </section>


        <div className="mt-6 text-center">
          <button
            onClick={handleSignOut}
            className="text-sm font-semibold text-red-600 hover:text-red-700"
          >
            {t.signOut}
          </button>
        </div>
      </div>
    </main>
  );
}
