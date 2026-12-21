
import { NextResponse } from "next/server";
import { isIP } from "node:net";
import { createClient } from "@/lib/supabase-server";

function isPrivateIPv4(host: string) {
  const parts = host.split(".").map(Number);

  if (parts.length !== 4 || parts.some(
    (part) => !Number.isInteger(part) || part < 0 || part > 255
  )) return false;

  return (
    parts[0] === 10 ||
    parts[0] === 127 ||
    parts[0] === 0 ||
    (parts[0] === 169 && parts[1] === 254) ||
    (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
    (parts[0] === 192 && parts[1] === 168)
  );
}


const auditCache = new Map<
  string,
  { data: any; expiresAt: number }
>();

const CACHE_DURATION = 30 * 60 * 1000;


function validateUrl(value: string) {
  let parsed: URL;

  const normalizedValue = /^https?:\/\//i.test(value.trim())
    ? value.trim()
    : `https://${value.trim()}`;

  try {
    parsed = new URL(normalizedValue);
  } catch {
    throw new Error("Adresse URL invalide.");
  }

  const host = parsed.hostname.toLowerCase();
  const ipVersion = isIP(host);

  if (
    !host ||
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "[::1]" ||
    (ipVersion === 4 && isPrivateIPv4(host)) ||
    (ipVersion === 6 && host !== "[::1]")
  ) {
    throw new Error("Cette adresse n'est pas autorisée pour l'audit.");
  }

  return parsed;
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
        { error: "Authentification requise. Veuillez vous connecter." },
        { status: 401 }
      );
    }

    const body = await request.json();
const value = body?.url;
const language = body?.language === "en" ? "en" : "fr";

if (typeof value !== "string" || value.length > 2048) {
  return NextResponse.json(
    { error: "Veuillez fournir une URL valide." },
    { status: 400 }
  );
}

const siteUrl = validateUrl(value);


    const cacheKey = `${siteUrl.toString()}|${language}`;

    const cached = auditCache.get(cacheKey);

    if (cached && cached.expiresAt > Date.now()) {
      return NextResponse.json({
        ...cached.data,
        cached: true,
      });
    }


    const apiUrl = new URL(
      "https://www.googleapis.com/pagespeedonline/v5/runPagespeed"
    );

    apiUrl.searchParams.set("url", siteUrl.toString());
    apiUrl.searchParams.set("strategy", "mobile");
    apiUrl.searchParams.set("locale", language);

    [
      "performance",
      "accessibility",
      "best-practices",
      "seo",
    ].forEach((category) => {
      apiUrl.searchParams.append("category", category);
    });

    const apiKey = process.env.PAGESPEED_API_KEY;

    if (apiKey) {
      apiUrl.searchParams.set("key", apiKey);
    }

    const response = await fetch(apiUrl.toString(), {
      signal: AbortSignal.timeout(60000),
      cache: "no-store",
    });

    
    if (!response.ok) {
      const details = await response.text();

      console.error("PageSpeed API error:", response.status, details);

      if (response.status === 429) {
        return NextResponse.json(
          {
            error: "Google PageSpeed a temporairement limité les analyses. Veuillez patienter quelques minutes avant de réessayer.",
          },
          {
            status: 429,
            headers: {
              "Retry-After": response.headers.get("Retry-After") || "60",
            },
          }
        );
      }

      return NextResponse.json(
        {
          error: "Google PageSpeed n'a pas pu analyser ce site. Veuillez réessayer.",
        },
        { status: 502 }
      );
    }

    const data = await response.json();
const categories = data.lighthouseResult?.categories;

const requiredCategories = [
  "performance",
  "accessibility",
  "best-practices",
  "seo",
];

const hasValidCategories =
  requiredCategories.every((category) => {
    const categoryScore = categories?.[category]?.score;

    return (
      typeof categoryScore === "number" &&
      Number.isFinite(categoryScore) &&
      categoryScore >= 0 &&
      categoryScore <= 1
    );
  });

if (!hasValidCategories) {
  return NextResponse.json(
    {
      error:
        "Les résultats de l'analyse sont incomplets. Veuillez relancer l'audit.",
    },
    { status: 502 }
  );
}

    const score = (category: string) => {
      const value = categories[category]?.score;

      return typeof value === "number"
        ? Math.round(value * 100)
        : null;
    };

    const detailedAudits = Object.values(
      data.lighthouseResult?.audits || {}
    )
      .filter((audit: any) =>
        audit.scoreDisplayMode === "numeric" &&
        typeof audit.score === "number" &&
        audit.score < 1 &&
        audit.details?.type !== "opportunity"
          ? true
          : audit.details?.type === "opportunity" &&
            typeof audit.score === "number" &&
            audit.score < 1
      )
      .map((audit: any) => ({
        id: audit.id,
        title: audit.title,
        description: audit.description,
        displayValue: audit.displayValue ?? null,
        score: audit.score,
        scoreDisplayMode: audit.scoreDisplayMode,
        detailsType: audit.details?.type ?? null,
        numericValue: audit.numericValue ?? null,
        numericUnit: audit.numericUnit ?? null,
        overallSavingsMs: audit.details?.overallSavingsMs ?? null,
        overallSavingsBytes: audit.details?.overallSavingsBytes ?? null,
      }))
      .sort((a: any, b: any) => a.score - b.score)
      .slice(0, 50);
      console.log(
  "AUDITLY IDS:",
  detailedAudits.map((audit: any) => ({
    id: audit.id,
    title: audit.title,
  }))
);

        const finalUrl =
      data.lighthouseResult?.finalDisplayedUrl ||
      data.lighthouseResult?.finalUrl ||
      siteUrl.toString();

    const blockedPagePattern =
      /\/sorry\/|captcha|challenge|verify|verification|access-denied|robot/i;

    const blockedPage =
      blockedPagePattern.test(finalUrl);
    const result = {
      success: true,
      url: siteUrl.toString(),
      finalUrl,
      redirected: finalUrl !== siteUrl.toString(),
      blockedPage,
      strategy: "mobile",
      fetchedAt: new Date().toISOString(),
      scores: {
        performance: score("performance"),
        accessibility: score("accessibility"),
        bestPractices: score("best-practices"),
        seo: score("seo"),
      },
      detailedAudits,
      
      metrics: {
  firstContentfulPaint:
    data.lighthouseResult?.audits?.["first-contentful-paint"]?.displayValue ?? null,
  largestContentfulPaint:
    data.lighthouseResult?.audits?.["largest-contentful-paint"]?.displayValue ?? null,
  cumulativeLayoutShift:
    data.lighthouseResult?.audits?.["cumulative-layout-shift"]?.displayValue ?? null,
  speedIndex:
    data.lighthouseResult?.audits?.["speed-index"]?.displayValue ?? null,
  interactive:
    data.lighthouseResult?.audits?.["interactive"]?.displayValue ?? null,
  totalBlockingTime:
    data.lighthouseResult?.audits?.["total-blocking-time"]?.displayValue ?? null,
  maxPotentialFid:
    data.lighthouseResult?.audits?.["max-potential-fid"]?.displayValue ?? null,
},
    };

    if (!blockedPage) {
  auditCache.set(cacheKey, {
    data: result,
    expiresAt: Date.now() + CACHE_DURATION,
  });
}

    return NextResponse.json({
      ...result,
      cached: false,
    });
    } catch (error) {
    const message =
      error instanceof Error ? error.message : "Une erreur est survenue.";

    const isTimeout =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError");

    const isInvalidInput =
      message === "Adresse URL invalide." ||
      message === "Cette adresse n'est pas autorisée pour l'audit." ||
      error instanceof SyntaxError;

    const status = isTimeout ? 504 : isInvalidInput ? 400 : 500;

    const clientMessage = isTimeout
      ? "L'analyse a pris trop de temps. Veuillez réessayer."
      : isInvalidInput
        ? message
        : "Une erreur interne est survenue. Veuillez réessayer.";

    console.error("AUDIT API error:", error);

    return NextResponse.json(
      { error: clientMessage },
      { status }
    );
  }
}





