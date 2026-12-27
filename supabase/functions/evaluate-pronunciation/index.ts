const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const MAX_AUDIO_BASE64_LENGTH = 4 * 1024 * 1024; // ~4 MB en base64
const GEMINI_API_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';

interface EvaluateRequest {
  audioBase64?: unknown;
  mimeType?: unknown;
  targetText?: unknown;
  language?: unknown;
  profileName?: unknown;
}

interface EvaluationResult {
  passed: boolean;
  score: number;
  heardText: string;
  feedback: string;
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  });
}

function stripDataUrlPrefix(base64: string): string {
  const commaIndex = base64.indexOf(',');
  if (base64.startsWith('data:') && commaIndex !== -1) {
    return base64.slice(commaIndex + 1).trim();
  }
  return base64.trim();
}

function normalizeMimeType(rawMimeType: string): string {
  return rawMimeType.split(';')[0].trim().toLowerCase();
}

function buildPrompt(
  targetText: string,
  language: string,
  profileName?: string
): string {
  const learner = profileName
    ? `El estudiante se llama ${profileName}.`
    : 'El estudiante es parte de una familia que aprende idiomas junta.';

  return [
    'Eres un coach de pronunciación cálido, paciente y alentador para una app familiar de idiomas (niños y adultos hispanohablantes).',
    learner,
    `Idioma objetivo: ${language}.`,
    `Frase objetivo que debía decir en voz alta: "${targetText}".`,
    '',
    'Instrucciones de evaluación:',
    '- Escucha con atención el audio adjunto y evalúa si el estudiante dijo la frase objetivo.',
    '- Sé tolerante con un acento hispanohablante leve siempre que las palabras clave se entiendan claramente.',
    '- Sé estricto si dijo una frase distinta, omitió palabras clave o solo hay silencio, estática o ruido ininteligible.',
    '- Si hubo silencio, ruido o no se entiende ninguna palabra de la frase objetivo: devuelve "passed": false, "score": 0, "heardText": "" y un "feedback" amable invitando a intentarlo otra vez.',
    '- Criterio de aprobación: "passed": true únicamente si "score" >= 70 y se entendió la frase objetivo.',
    '- "heardText": transcripción fiel de lo que realmente escuchaste en el idioma objetivo (o cadena vacía si no hubo habla clara).',
    '- "feedback": máximo 1-2 frases cortas, cálidas y concretas en español (si falló, sugiere con cariño qué sonido o palabra repetir).',
    '',
    'Responde únicamente con un objeto JSON válido con estas claves exactas:',
    '{ "passed": boolean, "score": number (0-100), "heardText": string, "feedback": string }',
  ].join('\n');
}

function normalizeEvaluation(raw: unknown): EvaluationResult | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;

  const rawScore = Number(record.score);
  const score = Number.isFinite(rawScore)
    ? Math.max(0, Math.min(100, Math.round(rawScore)))
    : 0;

  const passed = Boolean(record.passed) && score >= 70;
  const heardText =
    typeof record.heardText === 'string' ? record.heardText.trim() : '';
  const feedback =
    typeof record.feedback === 'string' && record.feedback.trim()
      ? record.feedback.trim()
      : passed
        ? '¡Muy bien! Tu pronunciación se entendió claro.'
        : 'No alcancé a escucharte bien. ¡Inténtalo una vez más!';

  return { passed, score, heardText, feedback };
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { status: 200, headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Método no permitido. Usa POST.' }, 405);
  }

  let body: EvaluateRequest;
  try {
    body = (await req.json()) as EvaluateRequest;
  } catch {
    return jsonResponse({ error: 'El cuerpo debe ser JSON válido.' }, 400);
  }

  const rawAudio =
    typeof body.audioBase64 === 'string' ? body.audioBase64 : '';
  const cleanAudioBase64 = stripDataUrlPrefix(rawAudio);
  const rawMimeType =
    typeof body.mimeType === 'string' ? body.mimeType.trim() : '';
  const cleanMimeType = normalizeMimeType(rawMimeType);
  const targetText =
    typeof body.targetText === 'string' ? body.targetText.trim() : '';
  const language =
    typeof body.language === 'string' ? body.language.trim() : '';
  const profileName =
    typeof body.profileName === 'string' && body.profileName.trim()
      ? body.profileName.trim()
      : undefined;

  if (!cleanAudioBase64 || !cleanMimeType || !targetText || !language) {
    return jsonResponse(
      {
        error:
          'Faltan campos requeridos: audioBase64, mimeType, targetText y language.',
      },
      400
    );
  }

  if (!cleanMimeType.startsWith('audio/')) {
    return jsonResponse(
      { error: 'mimeType inválido. Debe comenzar con "audio/".' },
      400
    );
  }

  if (cleanAudioBase64.length > MAX_AUDIO_BASE64_LENGTH) {
    return jsonResponse(
      { error: 'El audio supera el tamaño máximo permitido (~4 MB).' },
      413
    );
  }

  const apiKey = Deno.env.get('GEMINI_API_KEY')?.trim();
  if (!apiKey) {
    return jsonResponse(
      { error: 'El servicio de pronunciación no está configurado en el servidor.' },
      500
    );
  }

  const prompt = buildPrompt(targetText, language, profileName);

  try {
    const geminiRes = await fetch(GEMINI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              { text: prompt },
              {
                inline_data: {
                  mime_type: cleanMimeType,
                  data: cleanAudioBase64,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            required: ['passed', 'score', 'heardText', 'feedback'],
            properties: {
              passed: { type: 'BOOLEAN' },
              score: { type: 'INTEGER' },
              heardText: { type: 'STRING' },
              feedback: { type: 'STRING' },
            },
          },
        },
      }),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error('Gemini API error:', geminiRes.status, errText);
      return jsonResponse(
        { error: 'No se pudo evaluar el audio en este momento.' },
        502
      );
    }

    const geminiData = (await geminiRes.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      console.error('Gemini response without text candidate');
      return jsonResponse(
        { error: 'Respuesta vacía del evaluador de pronunciación.' },
        502
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      console.error('Failed to parse Gemini JSON response');
      return jsonResponse(
        { error: 'Respuesta inválida del evaluador de pronunciación.' },
        502
      );
    }

    const result = normalizeEvaluation(parsed);
    if (!result) {
      return jsonResponse(
        { error: 'Formato inesperado del evaluador de pronunciación.' },
        502
      );
    }

    return jsonResponse(result, 200);
  } catch (err) {
    console.error('Unexpected error calling Gemini API:', err);
    return jsonResponse(
      { error: 'Error de conexión al evaluar la pronunciación.' },
      502
    );
  }
});
