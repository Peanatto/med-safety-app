import { z } from "zod";

export const AISummarySchema = z
    .object({
        whatItTreats: z.string().nullable(),        // 1-2 sentences from instructions and uses
        boxedWarningSummary: z.string().nullable(), // sentence summary of boxed warning
        majorWarnings: z.array(z.string()),         // list of most serious risks
        whoShouldAvoid: z.array(z.string()),        // list summarizing contraindictions and "do not use" conditions
        notableInteractions: z.array(z.string()),   // list of things to watch out for when using this drug
        sideEffects: z.array(z.string()),           // list of side effects (possibly only common, then have suggestion to look at detailed view for more)
        questionsToAsk: z.array(z.string()),
        setId: z.string(),                          // metadata (backend can attach this information from FDA label before returning final object)
        effectiveTime: z.string().nullable()        // ^
    });

export type AISummary = z.infer<typeof AISummarySchema>;