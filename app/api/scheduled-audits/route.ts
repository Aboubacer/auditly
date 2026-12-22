import { NextResponse } from "next/server";
import { isIP } from "node:net";
import { supabaseAdmin } from "@/lib/supabase-admin";
export const maxDuration = 240;
function isPrivateIPv4(host: string) {
  const parts = host.split(".").map(Number);

  if (
    parts.length !== 4 ||
    parts.some(
      (part) =>
        !Number.isInteger(part) ||
        part < 0 ||
        part > 255
    )
  ) {
    return false;
  }

  return (
    parts[0] === 10 ||
    parts[0] === 127 ||
    parts[0] === 0 ||
    (parts[0] === 169 && parts[1] === 254) ||
    (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
    (parts[0] === 192 && parts[1] === 168)
  );
}

function validateUrl(value: string) {
  const normalizedValue = /^https?:\/\//i.test(value.trim())
    ? value.trim()
    : `https://${value.trim()}`;

  let parsed: URL;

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
    ipVersion === 6
  ) {
    throw new Error("Cette adresse n'est pas autorisée pour l'audit.");
  }

  return parsed;
}


async function fetchPageSpeedAudit(siteUrl: URL) {
  const apiUrl = new URL(
    "https://www.googleapis.com/pagespeedonline/v5/runPagespeed"
  );

  apiUrl.searchParams.set("url", siteUrl.toString());
  apiUrl.searchParams.set("strategy", "mobile");
  apiUrl.searchParams.set("locale", "fr");

  ["performance", "accessibility", "best-practices", "seo"].forEach(
    (category) => {
      apiUrl.searchParams.append("category", category);
    }
  );

  const apiKey = process.env.PAGESPEED_API_KEY;

  if (apiKey) {
    apiUrl.searchParams.set("key", apiKey);
  }

  const response = await fetch(apiUrl.toString(), {
    signal: AbortSignal.timeout(60000),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `PageSpeed API error: ${response.status}`
    );
  }

  return await response.json();
}

function buildPageSpeedScores(data: any) {
  const categories = data.lighthouseResult?.categories;

  const requiredCategories = [
    "performance",
    "accessibility",
    "best-practices",
    "seo",
  ];

  const hasValidCategories = requiredCategories.every((category) => {
    const value = categories?.[category]?.score;

    return (
      typeof value === "number" &&
      Number.isFinite(value) &&
      value >= 0 &&
      value <= 1
    );
  });

  if (!hasValidCategories) {
    throw new Error("Résultats PageSpeed incomplets.");
  }

  return {
    performance: Math.round(categories.performance.score * 100),
    accessibility: Math.round(categories.accessibility.score * 100),
    bestPractices: Math.round(categories["best-practices"].score * 100),
    seo: Math.round(categories.seo.score * 100),
  };
}

function buildScheduledAuditResult(data: any, siteUrl: URL) {
  const scores = buildPageSpeedScores(data);
  const audits = data.lighthouseResult?.audits || {};

  const detailedAudits = (Object.values(audits) as any[])
    .filter((audit: any) =>
      typeof audit.score === "number" &&
      audit.score < 1 &&
      (
        audit.scoreDisplayMode === "numeric" ||
        audit.details?.type === "opportunity"
      )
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

  const finalUrl =
    data.lighthouseResult?.finalDisplayedUrl ||
    data.lighthouseResult?.finalUrl ||
    siteUrl.toString();

  const blockedPage =
    /\/sorry\/|captcha|challenge|verify|verification|access-denied|robot/i.test(finalUrl);

  return {
    success: true,
    url: siteUrl.toString(),
    finalUrl,
    redirected: finalUrl !== siteUrl.toString(),
    blockedPage,
    strategy: "mobile",
    fetchedAt: new Date().toISOString(),
    scores: {
      performance: scores.performance,
      accessibility: scores.accessibility,
      bestPractices: scores.bestPractices,
      seo: scores.seo,
    },
    detailedAudits,
    metrics: {
      firstContentfulPaint: audits["first-contentful-paint"]?.displayValue ?? null,
      largestContentfulPaint: audits["largest-contentful-paint"]?.displayValue ?? null,
      cumulativeLayoutShift: audits["cumulative-layout-shift"]?.displayValue ?? null,
      speedIndex: audits["speed-index"]?.displayValue ?? null,
      interactive: audits["interactive"]?.displayValue ?? null,
      totalBlockingTime: audits["total-blocking-time"]?.displayValue ?? null,
      maxPotentialFid: audits["max-potential-fid"]?.displayValue ?? null,
    },
  };
}

function calculateOverallScore(scores: {
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
}) {
  const values = [
    scores.performance,
    scores.accessibility,
    scores.bestPractices,
    scores.seo,
  ];

  return Math.round(
    values.reduce((sum, value) => sum + value, 0) / values.length
  );
}

function calculateNextRunAt(currentDate: string, frequency: string) {
  const nextDate = new Date(currentDate);

  if (frequency === "daily") {
    nextDate.setUTCDate(nextDate.getUTCDate() + 1);
  } else if (frequency === "weekly") {
    nextDate.setUTCDate(nextDate.getUTCDate() + 7);
  } else if (frequency === "monthly") {
    const day = nextDate.getUTCDate();
    nextDate.setUTCDate(1);
    nextDate.setUTCMonth(nextDate.getUTCMonth() + 1);

    const lastDay = new Date(
      Date.UTC(
        nextDate.getUTCFullYear(),
        nextDate.getUTCMonth() + 1,
        0
      )
    ).getUTCDate();

    nextDate.setUTCDate(Math.min(day, lastDay));
  } else {
    throw new Error("Fréquence de programmation invalide.");
  }

  return nextDate.toISOString();
}
async function handleScheduledAudits(request: Request) {
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    console.error("CRON_SECRET manquant.");
    return NextResponse.json(
      { error: "Configuration serveur manquante." },
      { status: 500 }
    );
  }

  const authorization = request.headers.get("authorization");

  if (authorization !== `Bearer ${cronSecret}`) {
    return NextResponse.json(
      { error: "Accès non autorisé." },
      { status: 401 }
    );
  }

  const nowIso = new Date().toISOString();

  const { data: scheduledAudits, error } = await supabaseAdmin
    .from("scheduled_audits")
    .select("id, user_id, url, frequency, next_run_at, last_run_at")
    .eq("is_active", true)
    .lte("next_run_at", nowIso)
    .order("next_run_at", { ascending: true })
    .limit(3);

  if (error) {
    console.error("Erreur récupération audits programmés :", error);

    return NextResponse.json(
      { error: "Impossible de récupérer les audits programmés." },
      { status: 500 }
    );
  }

  const claimedAudits = [];

  for (const scheduledAudit of scheduledAudits ?? []) {
    const claimUntil = new Date(
      Date.now() + 10 * 60 * 1000
    ).toISOString();

    const { data: claimedAudit, error: claimError } = await supabaseAdmin
      .from("scheduled_audits")
      .update({ next_run_at: claimUntil })
      .eq("id", scheduledAudit.id)
      .eq("is_active", true)
      .eq("next_run_at", scheduledAudit.next_run_at)
      .select("id, user_id, url, frequency, next_run_at, last_run_at")
      .maybeSingle();

    if (claimError) {
      console.error("Erreur réservation audit :", claimError);
      continue;
    }

    if (claimedAudit) {
      claimedAudits.push({
        ...claimedAudit,
        original_next_run_at: scheduledAudit.next_run_at,
      });
    }
  }

  const results = [];

  for (const scheduledAudit of claimedAudits) {
    try {
      const siteUrl = validateUrl(scheduledAudit.url);

      const pageSpeedData = await fetchPageSpeedAudit(siteUrl);

      const auditResult = buildScheduledAuditResult(
        pageSpeedData,
        siteUrl
      );

      const overallScore = auditResult.blockedPage
        ? null
        : calculateOverallScore(auditResult.scores);

      const { error: saveError } = await supabaseAdmin
        .from("audits")
        .insert({
          user_id: scheduledAudit.user_id,
          url: auditResult.url,
          final_url: auditResult.finalUrl,
          performance: auditResult.scores.performance,
          accessibility: auditResult.scores.accessibility,
          best_practices: auditResult.scores.bestPractices,
          seo: auditResult.scores.seo,
          overall_score: overallScore,
          audit_result: auditResult,
          scheduled_audit_id: scheduledAudit.id,
          scheduled_run_at: scheduledAudit.original_next_run_at,
        });

      if (saveError && saveError.code !== "23505") {
      throw new Error(
      `Erreur enregistrement historique : ${saveError.message}`
   );
  }

  if (saveError) {
  const { data: existingAudit, error: existingAuditError } =
    await supabaseAdmin
      .from("audits")
      .select("id")
      .eq("scheduled_audit_id", scheduledAudit.id)
      .eq("scheduled_run_at", scheduledAudit.original_next_run_at)
      .maybeSingle();

  if (existingAuditError || !existingAudit) {
    throw new Error(
      `Impossible de confirmer le rapport existant : ${
        existingAuditError?.message ?? "Rapport introuvable."
      }`
    );
  }
}
      const completedAt = new Date().toISOString();

      const nextRunAt = calculateNextRunAt(
        completedAt,
        scheduledAudit.frequency
      );

      const { data: updatedSchedule, error: updateError } =
  await supabaseAdmin
    .from("scheduled_audits")
    .update({
      last_run_at: completedAt,
      next_run_at: nextRunAt,
    })
    .eq("id", scheduledAudit.id)
    .eq("next_run_at", scheduledAudit.next_run_at)
    .select("id")
    .maybeSingle();

if (updateError || !updatedSchedule) {
  throw new Error(
    `Erreur mise à jour programmation : ${
      updateError?.message ?? "La programmation n'a pas été mise à jour."
    }`
  );
}

      results.push({
        id: scheduledAudit.id,
        status: "success",
        url: auditResult.url,
        overallScore,
        nextRunAt,
      });
    } catch (auditError) {
      console.error(
        `Échec audit programmé ${scheduledAudit.id} :`,
        auditError
      );

      const retryAt = new Date(
        Date.now() + 5 * 60 * 1000
      ).toISOString();

      const { data: retriedSchedule, error: retryError } =
  await supabaseAdmin
    .from("scheduled_audits")
    .update({ next_run_at: retryAt })
    .eq("id", scheduledAudit.id)
    .eq("next_run_at", scheduledAudit.next_run_at)
    .select("id")
    .maybeSingle();

if (retryError || !retriedSchedule) {
  console.error(
    "Erreur programmation nouvelle tentative :",
    retryError?.message ?? "Aucune programmation mise à jour."
  );
}

      results.push({
        id: scheduledAudit.id,
        status: "error",
        message:
          auditError instanceof Error
            ? auditError.message
            : "Erreur inconnue.",
      });
    }
  }

  return NextResponse.json({
    success: true,
    dueCount: scheduledAudits?.length ?? 0,
    claimedCount: claimedAudits.length,
    processedCount: results.length,
    results,
  });
}

export async function GET(request: Request) {
  return handleScheduledAudits(request);
}

export async function POST(request: Request) {
  return handleScheduledAudits(request);
}


