import { z } from "zod";
import { todayIso } from "./utils";

export const onboardingSchema = z
  .object({
    hours: z.coerce
      .number({ invalid_type_error: "Enter a number of hours." })
      .int("Use whole hours.")
      .min(1, "Use at least 1 hour.")
      .max(168, "That is more than a whole week."),
    reviewDay: z.string().min(1, "Pick a review day."),
    start: z.string().min(1, "Pick a start time."),
    end: z.string().min(1, "Pick an end time."),
    goalTitle: z.string().max(120, "Use 120 characters or fewer.").optional(),
    goalDate: z.string().optional(),
  })
  .superRefine((values, ctx) => {
    if (values.start && values.end && values.end <= values.start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["end"],
        message: "The end time has to be after the start time.",
      });
    }

    const title = (values.goalTitle ?? "").trim();
    if (title && title.length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["goalTitle"],
        message: "Use at least 3 characters, or leave it empty.",
      });
    }

    if (values.goalDate && values.goalDate < todayIso()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["goalDate"],
        message: "Pick today or a later date.",
      });
    }
  });

export type OnboardingValues = z.infer<typeof onboardingSchema>;

export const ONBOARDING_STEP_FIELDS: Record<number, (keyof OnboardingValues)[]> = {
  1: [],
  2: ["hours", "reviewDay", "start", "end"],
  3: ["goalTitle", "goalDate"],
};
