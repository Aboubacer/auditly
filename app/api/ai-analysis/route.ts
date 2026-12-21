
import OpenAI from "openai";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";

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

    const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  return NextResponse.json(
    { error: "La configuration du service IA est manquante." },
    { status: 503 }
  );
}

const body = await request.json();

    const { url, scores, metrics, strategy } = body;

    if (
      typeof url !== "string" ||
      url.length > 2048 ||
      !scores ||
      typeof scores !== "object" ||
      Array.isArray(scores) ||
      !metrics ||
      typeof metrics !== "object" ||
      Array.isArray(metrics)
    ) {
      return NextResponse.json(
        { error: "Les donnÃ©es de l'audit sont invalides." },
        { status: 400 }
      );
    }

    let parsedUrl: URL;

    try {
      parsedUrl = new URL(url);
    } catch {
      return NextResponse.json(
        { error: "L'adresse du site est invalide." },
        { status: 400 }
      );
    }

    if (
      parsedUrl.protocol !== "https:" ||
      !parsedUrl.hostname ||
      parsedUrl.username ||
      parsedUrl.password
    ) {
      return NextResponse.json(
        { error: "Une adresse HTTPS valide est nÃ©cessaire." },
        { status: 400 }
      );
    }

    const scoreKeys = [
      "performance",
      "accessibility",
      "bestPractices",
      "seo",
    ];

    const cleanScores: Record<string, number | null> = {};

    for (const key of scoreKeys) {
      const value = scores[key];

      if (
        value !== null &&
        (typeof value !== "number" ||
          !Number.isFinite(value) ||
          value < 0 ||
          value > 100)
      ) {
        return NextResponse.json(
          { error: "Un score d'audit est invalide." },
          { status: 400 }
        );
      }

      cleanScores[key] = value ?? null;
    }

    const metricKeys = [
      "firstContentfulPaint",
      "largestContentfulPaint",
      "cumulativeLayoutShift",
      "speedIndex",
    ];

    const cleanMetrics: Record<string, string | number | null> = {};

    for (const key of metricKeys) {
      const value = metrics[key];

      if (
        value !== null &&
        value !== undefined &&
        typeof value !== "string" &&
        typeof value !== "number"
      ) {
        return NextResponse.json(
          { error: "Une mÃ©trique d'audit est invalide." },
          { status: 400 }
        );
      }

      if (typeof value === "number" && !Number.isFinite(value)) {
        return NextResponse.json(
          { error: "Une mÃ©trique d'audit est invalide." },
          { status: 400 }
        );
      }

      cleanMetrics[key] = value ?? null;
    }

    const auditData = {
      url: parsedUrl.origin,
      strategy: strategy === "desktop" ? "desktop" : "mobile",
      scores: cleanScores,
      metrics: cleanMetrics,
    };

    const openai = new OpenAI({ apiKey });

    const response = await openai.responses.create({
      model: "gpt-6-luna",
      store: false,
      max_output_tokens: 1500,

      instructions: `
Tu es AUDITLY AI, un consultant expert en audit web.

Tu analyses les rÃ©sultats techniques fournis par Google PageSpeed.

RÃ©ponds exclusivement en franÃ§ais, avec un langage professionnel,
simple et comprÃ©hensible par un entrepreneur.

RÃˆGLES IMPORTANTES :
- Utilise uniquement les donnÃ©es rÃ©ellement fournies.
- N'invente jamais de problÃ¨me ou de score.
- Signale les mÃ©triques manquantes.
- Ne prÃ©tends pas avoir visitÃ© ou inspectÃ© le site.
- Distingue les constats mesurÃ©s des recommandations gÃ©nÃ©rales.
- Ne prÃ©sente pas une recommandation gÃ©nÃ©rale comme un dÃ©faut confirmÃ©.

STRUCTURE DU RAPPORT :

1. DIAGNOSTIC GLOBAL
PrÃ©sente l'Ã©tat gÃ©nÃ©ral du site Ã  partir des scores disponibles.

2. POINTS FORTS
Explique les bons rÃ©sultats.

3. POINTS Ã€ AMÃ‰LIORER
Identifie les scores faibles et les mÃ©triques qui mÃ©ritent attention.

4. RECOMMANDATIONS
Propose des amÃ©liorations concrÃ¨tes et comprÃ©hensibles.

5. PLAN D'ACTION PRIORITAIRE
Classe les actions en :
- PrioritÃ© haute
- PrioritÃ© moyenne
- PrioritÃ© basse

6. CONCLUSION
RÃ©dige une conclusion professionnelle destinÃ©e au propriÃ©taire du site.

Reste prÃ©cis, utile et honnÃªte.
      `,

      input: JSON.stringify(auditData),
    });

    const analysis = response.output_text;

    if (!analysis) {
      return NextResponse.json(
        { error: "L'IA n'a pas gÃ©nÃ©rÃ© de diagnostic." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      analysis,
      model: "gpt-6-luna",
      generatedAt: new Date().toISOString(),
    });

  } catch (error) {
  const details = error as {
    message?: string;
    status?: number;
    code?: string;
    type?: string;
    request_id?: string;
  };

  console.error("AUDITLY AI error details:", {
    message: details?.message,
    status: details?.status,
    code: details?.code,
    type: details?.type,
    request_id: details?.request_id,
  });

  return NextResponse.json(
    { error: "Impossible de générer le diagnostic IA." },
    { status: 500 }
  );
  }
}
