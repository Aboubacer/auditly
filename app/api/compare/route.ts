
import { NextResponse } from "next/server";
import { isIP } from "node:net";
import { createClient } from "@/lib/supabase-server";


type Language = "fr" | "en";

function isPrivateIPv4(host: string) {
  const parts = host.split(".").map(Number);

  if (
    parts.length !== 4 ||
    parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)
  ) {
    return false;
  }

  const [a, b] = parts;

  return (
    a === 10 ||
    a === 127 ||
    a === 0 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
  );
}

function validateUrl(value: string): URL {
  const normalized = /^https?:\/\//i.test(value)
    ? value
    : `https://${value}`;

  const parsed = new URL(normalized);
  const host = parsed.hostname.toLowerCase();

  if (
    !["http:", "https:"].includes(parsed.protocol) ||
    !host ||
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "[::1]" ||
    host === "::1"
  ) {
    throw new Error("URL non autorisée.");
  }

  const ipVersion = isIP(host.replace(/^\[|\]$/g, ""));

  if (ipVersion === 4 && isPrivateIPv4(host)) {
    throw new Error("Adresse IP privée non autorisée.");
  }

  if (ipVersion === 6 && host !== "[::1]" && host !== "::1") {
    throw new Error("Adresse IPv6 non autorisée.");
  }

  return parsed;
}

async function analyzeSite(url: URL, language: Language) {
  const endpoint = new URL(
    "https://www.googleapis.com/pagespeedonline/v5/runPagespeed"
  );

  endpoint.searchParams.set("url", url.toString());
  endpoint.searchParams.set("strategy", "mobile");
  endpoint.searchParams.set("locale", language);

  for (const category of [
    "performance",
    "accessibility",
    "best-practices",
    "seo",
  ]) {
    endpoint.searchParams.append("category", category);
  }

  const apiKey = process.env.PAGESPEED_API_KEY;

  if (apiKey) {
    endpoint.searchParams.set("key", apiKey);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);

  try {
    const response = await fetch(endpoint.toString(), {
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(
        response.status === 429
          ? language === "fr"
            ? "Limite temporaire de l'API PageSpeed atteinte."
            : "PageSpeed API rate limit reached."
          : language === "fr"
            ? `Échec de l'analyse (HTTP ${response.status}).`
            : `Analysis failed (HTTP ${response.status}).`
      );
    }

    const data = await response.json();
    const lighthouse = data.lighthouseResult;

    if (!lighthouse?.categories) {
      throw new Error(
        language === "fr"
          ? "Résultats Lighthouse indisponibles."
          : "Lighthouse results unavailable."
      );
    }

    const getScore = (key: string) => {
      const score = lighthouse.categories[key]?.score;

      return typeof score === "number"
        ? Math.round(score * 100)
        : null;
    };

    return {
      success: true,
      url: url.toString(),
      finalUrl: lighthouse.finalDisplayedUrl || url.toString(),
      fetchedAt: new Date().toISOString(),
      scores: {
        performance: getScore("performance"),
        accessibility: getScore("accessibility"),
        bestPractices: getScore("best-practices"),
        seo: getScore("seo"),
      },
      error: null,
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: "Non autorisé." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const language: Language =
      body.language === "en" ? "en" : "fr";

    const mainSite =
      typeof body.url === "string" ? body.url.trim() : "";

    const competitors = Array.isArray(body.competitors)
      ? body.competitors
      : [];

    if (!mainSite || mainSite.length > 2048) {
      return NextResponse.json(
        {
          success: false,
          error:
            language === "fr"
              ? "Veuillez fournir l'URL de votre site."
              : "Please provide your website URL.",
        },
        { status: 400 }
      );
    }

    if (
      competitors.length < 1 ||
      competitors.length > 3 ||
      competitors.some(
        (item: unknown) =>
          typeof item !== "string" ||
          item.trim().length === 0 ||
          item.trim().length > 2048
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            language === "fr"
              ? "Ajoutez entre 1 et 3 concurrents."
              : "Add between 1 and 3 competitors.",
        },
        { status: 400 }
      );
    }

    const urls = [mainSite, ...competitors].map((value) =>
      validateUrl(value.trim())
    );

    const uniqueUrls = new Set(
      urls.map((url) => url.toString().toLowerCase())
    );

    if (uniqueUrls.size !== urls.length) {
      return NextResponse.json(
        {
          success: false,
          error:
            language === "fr"
              ? "Chaque site doit avoir une URL différente."
              : "Each website must have a different URL.",
        },
        { status: 400 }
      );
    }

    const results = await Promise.all(
      urls.map(async (url, index) => {
        try {
          const result = await analyzeSite(url, language);

          return {
            ...result,
            role: index === 0 ? "main" : "competitor",
          };
        } catch (error) {
          return {
            success: false,
            url: url.toString(),
            role: index === 0 ? "main" : "competitor",
            finalUrl: null,
            fetchedAt: new Date().toISOString(),
            scores: null,
            error:
              error instanceof Error
                ? error.message
                : language === "fr"
                  ? "Erreur inconnue pendant l'analyse."
                  : "Unknown analysis error.",
          };
        }
      })
    );

    const mainResult = results[0];

    if (!mainResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: mainResult.error,
          results,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      language,
      strategy: "mobile",
      fetchedAt: new Date().toISOString(),
      results,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Erreur interne.",
      },
      { status: 400 }
    );
  }
}
