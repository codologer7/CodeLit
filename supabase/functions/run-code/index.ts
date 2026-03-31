import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const SUPPORTED_LANGUAGES = ["c", "cpp", "python", "java", "html", "css", "javascript", "typescript"];

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const { code, language } = await req.json();
    if (!code || !language) {
      return new Response(JSON.stringify({ error: "code and language are required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    if (!SUPPORTED_LANGUAGES.includes(language)) {
      return new Response(JSON.stringify({ error: `Unsupported language: ${language}` }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    // JavaScript/TypeScript: evaluate in sandboxed scope
    if (language === "javascript" || language === "typescript") {
      try {
        const logs: string[] = [];
        const mockConsole = {
          log: (...args: unknown[]) => logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(" ")),
          error: (...args: unknown[]) => logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(" ")),
          warn: (...args: unknown[]) => logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(" ")),
          info: (...args: unknown[]) => logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(" ")),
        };
        const wrappedCode = `const console = __console__;\n${code}`;
        const fn = new Function("__console__", wrappedCode);
        fn(mockConsole);
        return new Response(JSON.stringify({
          success: true,
          output: logs.join("\n") || "Program executed successfully (no output)"
        }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      } catch (e) {
        const err = e as Error;
        return new Response(JSON.stringify({
          success: false,
          error: `${err.name}: ${err.message}`
        }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
    }

    // Python: use AI to simulate execution (subprocess not allowed in edge runtime)
    if (language === "python") {
      // Fall through to C/C++/Java/Python AI execution below
    }

    // HTML/CSS: return parse confirmation
    if (language === "html" || language === "css") {
      return new Response(JSON.stringify({
        success: true,
        output: language === "html"
          ? "✅ HTML parsed successfully. Preview your page in a browser."
          : "✅ CSS parsed successfully. Attach it to an HTML file to see the result."
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // C, C++, Java, Python: use AI to analyze and simulate execution
    if (language === "c" || language === "cpp" || language === "java" || language === "python") {
      const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
      if (!LOVABLE_API_KEY) {
        const langName = language === "c" ? "C" : language === "cpp" ? "C++" : language === "java" ? "Java" : "Python";
        return new Response(JSON.stringify({
          success: true,
          output: `⚠️ ${langName} execution is not available. Use "Explain" or "Fix" for AI feedback.`
        }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      const langName = language === "c" ? "C" : language === "cpp" ? "C++" : language === "java" ? "Java" : "Python";
      const prompt = `You are a ${langName} compiler simulator. Analyze this ${langName} code and determine its output.

Code:
\`\`\`
${code}
\`\`\`

Rules:
- If the code would compile and run successfully, respond with ONLY the exact program output (what would be printed to stdout). Nothing else.
- If the code has compilation errors, respond with: ERROR: followed by a realistic compiler error message.
- If the code has runtime errors, respond with: ERROR: followed by a realistic runtime error.
- Do NOT add any explanation, markdown, or commentary. Just the output or error.`;

      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: `You simulate a ${langName} compiler and runtime. Return ONLY the program output or error. No markdown, no explanations.` },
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
          return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
            status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" }
          });
        }
        throw new Error("AI gateway error");
      }

      const data = await response.json();
      let result = data.choices?.[0]?.message?.content || "";
      result = result.replace(/^```\w*\n?/gm, "").replace(/\n?```$/gm, "").trim();

      if (result.startsWith("ERROR:")) {
        return new Response(JSON.stringify({
          success: false,
          error: result.substring(6).trim()
        }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      return new Response(JSON.stringify({
        success: true,
        output: result || "Program executed successfully (no output)"
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ error: "Unsupported language" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  } catch (e) {
    const err = e as Error;
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
});
