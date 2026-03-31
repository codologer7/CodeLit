import { supabase } from "@/integrations/supabase/client";

export async function runCode(code: string, language: string) {
  const { data, error } = await supabase.functions.invoke("run-code", {
    body: { code, language },
  });
  if (error) throw new Error(error.message);
  return data as { success: boolean; output?: string; error?: string };
}

export async function explainCode(code: string, codeError: string, language: string) {
  const { data, error } = await supabase.functions.invoke("explain-code", {
    body: { code, error: codeError, language },
  });
  if (error) throw new Error(error.message);
  return data as { explanation: string; error?: string };
}

export async function fixCode(code: string, language: string, codeError?: string) {
  const { data, error } = await supabase.functions.invoke("fix-code", {
    body: { code, language, error: codeError },
  });
  if (error) throw new Error(error.message);
  return data as { fixedCode: string; error?: string };
}

export interface MentorInsight {
  type: "warning" | "tip";
  message: string;
}

export async function getMentorInsights(code: string, language: string, codeError?: string, output?: string) {
  const { data, error } = await supabase.functions.invoke("mentor-code", {
    body: { code, language, error: codeError, output },
  });
  if (error) throw new Error(error.message);
  return data as { insights: MentorInsight[]; error?: string };
}
