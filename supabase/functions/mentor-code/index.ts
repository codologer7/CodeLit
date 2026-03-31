import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const { code, language, error: codeError, output } = await req.json();
    if (!code) {
      return new Response(JSON.stringify({ error: "code is required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const prompt = `You are CodeLit Mentor, an AI coding coach. Analyze this ${language || "javascript"} code and provide brief, actionable coaching insights.

Code:
\`\`\`
${code}
\`\`\`

${codeError ? `Error: ${codeError}` : output ? `Output: ${output}` : "The code hasn't been run yet."}

Respond with exactly 3 short insights in this JSON format (no markdown, just raw JSON):
[
  {"type": "warning", "message": "..."},
  {"type": "tip", "message": "..."},
  {"type": "tip", "message": "..."}
]

Rules:
- Each message must be 1 short sentence (max 15 words)
- "warning" type for issues/bugs/bad practices found
- "tip" type for improvements/learning suggestions
- Be specific to THIS code, not generic advice
- If there's an error, focus first insight on the error cause`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: "You are a coding mentor. Return ONLY valid JSON arrays. No markdown, no code fences." },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited, please try again shortly." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    let content = data.choices?.[0]?.message?.content || "[]";
    
    // Strip markdown fences if present
    content = content.replace(/^```\w*\n?/gm, "").replace(/\n?```$/gm, "").trim();

    let insights;
    try {
      insights = JSON.parse(content);
    } catch {
      insights = [
        { type: "tip", message: "Keep practicing and experimenting with your code!" },
        { type: "tip", message: "Try breaking complex problems into smaller functions." },
        { type: "tip", message: "Use meaningful variable names for better readability." },
      ];
    }

    return new Response(JSON.stringify({ insights }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  } catch (e) {
    const err = e as Error;
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
});
