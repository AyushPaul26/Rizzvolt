type PreviewAttempt = {
  stage: "thumbnail" | "full" | "unavailable";
};

export function newPreviewAttempt(): PreviewAttempt {
  return { stage: "thumbnail" };
}

export function failPreviewAttempt(
  current: PreviewAttempt,
  failed: PreviewAttempt,
  hasFallback: boolean,
): PreviewAttempt {
  // A previous Image instance can report its failure after a retry.
  if (current !== failed || current.stage === "unavailable") return current;
  return {
    stage:
      current.stage === "thumbnail" && hasFallback ? "full" : "unavailable",
  };
}
