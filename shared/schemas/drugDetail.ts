import { z } from "zod";

export const RecallSchema = z
    .object({
        eventId: z.string(),                // if not nullable(), backend normalizer must give safe fallbacks for all (except eventId)
        recallNumber: z.string(), 
        recallingFirm: z.string(), 
        productDescription: z.string(), 
        recallReason: z.string(), 
        severityClass: z.string(), 
        status: z.string(), 
        reportDate: z.string()
    });

export type Recall = z.infer<typeof RecallSchema>;

export const DrugDetailSchema = z
    .object({
        setId: z.string(), 
        effectiveTime: z.string().nullable(), 
        activeIngredients: z.array(z.string()), 
        whoShouldAvoid: z.array(z.string()), 
        drugInteractions: z.array(z.string()),
        sideFxGuidance: z.array(z.string()), 
        uses: z.array(z.string()), 
        brandNames: z.array(z.string()),                // normalizer must find cleanest name and place in index[0]
        genericNames: z.array(z.string()),              // ^
        boxedWarnings: z.array(z.string()),
        warnings: z.array(z.string()),                  // let normalizer pick warningsAndCautions or warnings from raw openFDA label
        productType: z.string().nullable(),             // Cleaned up in frontend
        manufacturerName: z.string().nullable(),        // ^
        routes: z.array(z.string()),
        recalls: z.array(RecallSchema)
    });

export type DrugDetails = z.infer<typeof DrugDetailSchema>;