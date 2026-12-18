import { z } from "zod";

export const DrugSearchSchema = z
    .object({
        setId: z.string(),
        brandNames: z.array(z.string()),      // display list of such names so people can recognize
        genericNames: z.array(z.string()),    // ^
        substanceNames: z.array(z.string()),
        routes: z.array(z.string()), 
        manufacturerName: z.string().nullable(),
        productType: z.string().nullable(),
        hasBoxedWarning: z.boolean()
    });

export type DrugSearchResult = z.infer<typeof DrugSearchSchema>;

export const DrugSearchResponseSchema = z
    .object({
        query: z.string(),                  
        total: z.number(),
        results: z.array(DrugSearchSchema)
    });

export type DrugSearchResponse = z.infer<typeof DrugSearchResponseSchema>;