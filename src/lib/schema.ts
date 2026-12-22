import { z } from "zod";
import { MODEL_MAP } from "./models";

export const ProviderIdSchema = z.enum([
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "together"
]);

export const TaskTypeSchema = z.enum([
  "chat",
  "classification_extraction",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic_multistep"
]);

export const QualityRequirementSchema = z.enum([
  "must_stay_frontier",
  "good_enough",
  "cheapest_that_works"
]);

export const WorkloadLineSchema = z
  .object({
    id: z.string().min(1).max(64),
    label: z.string().min(1).max(120),
    provider: ProviderIdSchema,
    modelId: z.string().min(1).max(80),
    requestsPerMonth: z.number().finite().int().min(0).max(1_000_000_000),
    avgInputTokens: z.number().finite().min(1).max(200_000),
    avgOutputTokens: z.number().finite().min(1).max(100_000),
    taskType: TaskTypeSchema,
    qualityRequirement: QualityRequirementSchema,
    repeatedPrefixShare: z.number().finite().min(0).max(0.95),
    batchableShare: z.number().finite().min(0).max(1),
    inferredFields: z.array(z.string().max(40)).max(12).optional()
  })
  .superRefine((line, ctx) => {
    const model = MODEL_MAP.get(line.modelId);
    if (!model) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["modelId"],
        message: `Model "${line.modelId}" is not in the supported catalog`
      });
      return;
    }
    if (model.provider !== line.provider) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["provider"],
        message: `Model "${line.modelId}" belongs to "${model.provider}", not "${line.provider}"`
      });
    }
  });

export const IntakeResponseSchema = z.object({
  lines: z.array(WorkloadLineSchema).min(1).max(10),
  assumptionsNote: z.string().max(400).optional()
});

export type ValidatedIntakeResponse = z.infer<typeof IntakeResponseSchema>;

export const LeadRequestSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(180),
  companyName: z.string().trim().max(120).optional(),
  role: z.string().trim().max(100).optional(),
  spendBand: z
    .enum(["<$500", "$500–$2k", "$2k–$10k", "$10k–$50k", "$50k+"])
    .optional(),
  /** Honeypot field — real users leave it empty */
  website: z.string().max(200).optional(),
  workloads: z.array(WorkloadLineSchema).min(1).max(10)
});
