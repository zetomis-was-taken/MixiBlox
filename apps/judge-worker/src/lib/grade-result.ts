import { supabase } from "./supabase.js";
import type { SaveGradeResultInput } from "./types.js";

export async function saveGradeResult(input: SaveGradeResultInput) {
  return supabase.rpc("finalize_submission_grade", {
    p_submission_id: input.submissionId,
    p_status: input.status,
    p_match_percent: input.matchPercent,
    p_execution_ms: input.executionMs,
    p_error_message: input.errorMessage,
  });
}
