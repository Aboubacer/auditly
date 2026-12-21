"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  Settings,
  UserRound,
  Mail,
  Globe,
  Palette,
  Save,
  Loader2,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";

const translations = {
  fr: {
    back: "Retour au tableau de bord",
    title: "Param\u00e8tres",
    subtitle: "G\u00e9rez les pr\u00e9f\u00e9rences de votre espace AUDITLY.",
    account: "Informations du compte",
    email: "Adresse e-mail",
    manageProfile: "G\u00e9rer mon profil",
    language: "Langue",
    chooseLanguage: "Choisissez votre langue pr\u00e9f\u00e9r\u00e9e.",
    french: "Fran\u00e7ais",
    appearance: "Apparence",
    chooseTheme: "Choisissez votre th\u00e8me pr\u00e9f\u00e9r\u00e9.",
    light: "Mode clair",
    dark: "Mode sombre",
    save: "Enregistrer les pr\u00e9f\u00e9rences",
    saving: "Enregistrement...",
    saveError: "Impossible d'enregistrer les pr\u00e9f\u00e9rences.",
    saveSuccess: "Pr\u00e9f\u00e9rences enregistr\u00e9es avec succ\u00e8s.",
  },
  en: {
    back: "Back to dashboard",
    title: "Settings",
    subtitle: "Manage your AUDITLY workspace preferences.",
    account: "Account information",
    email: "Email address",
    manageProfile: "Manage my profile",
    language: "Language",
    chooseLanguage: "Choose your preferred language.",
    french: "French",
    appearance: "Appearance",
    chooseTheme: "Choose your preferred theme.",
    light: "Light mode",
    dark: "Dark mode",
    save: "Save preferences",
    saving: "Saving...",
    saveError: "Unable to save preferences.",
    saveSuccess: "Preferences saved successfully.",
  },
};

export default function SettingsPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [language, setLanguage] = useState("fr");
  const [theme, setTheme] = useState("light");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const t = translations[language as "fr" | "en"];

  useEffect(() => {
    async function loadSettings() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace("/login");
        return;
      }

      setEmail(data.user.email ?? "");

      const metadata = data.user.user_metadata ?? {};

      setLanguage(
        metadata.preferred_language === "en" ? "en" : "fr"
      );

      setTheme(
        metadata.preferred_theme === "dark" ? "dark" : "light"
      );

      setLoading(false);
    }

    loadSettings();
  }, [router]);

  async function saveSettings() {
    setSaving(true);
    setMessage("");

    const { error } = await supabase.auth.updateUser({
      data: {
        preferred_language: language,
        preferred_theme: theme,
      },
    });

        if (error) {
      setMessage(t.saveError);
    } else {
      document.documentElement.classList.toggle(
        "dark",
        theme === "dark"
      );

      setMessage(t.saveSuccess);
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-blue-600" size={30} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-3xl">

        <button
          onClick={() => router.push("/")}
          className="mb-6 flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          {t.back}
        </button>

        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <Settings size={25} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {t.title}
              </h1>
              <p className="text-sm text-slate-500">
                {t.subtitle}
              </p>
            </div>
          </div>
        </div>

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <UserRound className="text-blue-600" size={21} />
            <h2 className="text-lg font-semibold text-slate-900">
              {t.account}
            </h2>
          </div>

          <label className="mb-2 block text-sm font-medium text-slate-700">
            {t.email}
          </label>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <Mail size={18} className="text-slate-400" />
            <span className="text-sm text-slate-700">{email}</span>
          </div>

          <button
            onClick={() => router.push("/profile")}
            className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            {t.manageProfile}
          </button>
        </section>

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <Globe className="text-blue-600" size={21} />
            <h2 className="text-lg font-semibold text-slate-900">
              {t.language}
            </h2>
          </div>

          <p className="mb-4 text-sm text-slate-500">
            {t.chooseLanguage}
          </p>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>
        </section>

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <Palette className="text-blue-600" size={21} />
            <h2 className="text-lg font-semibold text-slate-900">
              {t.appearance}
            </h2>
          </div>

          <p className="mb-4 text-sm text-slate-500">
            {t.chooseTheme}
          </p>

          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="light">{t.light}</option>
            <option value="dark">{t.dark}</option>
          </select>
        </section>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <button
            onClick={saveSettings}
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}
            {saving ? t.saving : t.save}
          </button>

          {message && (
            <p className="mt-4 flex items-center justify-center gap-2 text-center text-sm text-slate-600">
              <CheckCircle2 size={17} className="text-green-600" />
              {message}
            </p>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          {language === "fr" ? "AUDITLY · Plateforme d'audit et de croissance web" : "AUDITLY · Website Audit & Growth Platform"}
        </p>
      </div>
    </main>
  );
}