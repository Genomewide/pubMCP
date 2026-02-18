/**
 * get_gene_constraint — Retrieve gene constraint metrics (pLI, LOEUF,
 * missense Z, synonymous Z) from gnomAD via their GraphQL API.
 */
import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { fetchJSON } from "../../lib/http.js";
import { RateLimiter } from "../../lib/rate-limiter.js";

const GNOMAD_API = "https://gnomad.broadinstitute.org/api";

// Module-level singleton rate limiter: 10 tokens, refill 10 per 60 seconds
const limiter = new RateLimiter(10, 10 / 60);

interface GnomadConstraint {
  exp_lof: number | null;
  obs_lof: number | null;
  oe_lof: number | null;
  oe_lof_lower: number | null;
  oe_lof_upper: number | null;
  pLI: number | null;
  lof_z: number | null;
  mis_z: number | null;
  syn_z: number | null;
}

interface GnomadGeneResponse {
  data: {
    gene: {
      gene_id: string;
      symbol: string;
      gnomad_constraint: GnomadConstraint | null;
    } | null;
  };
  errors?: Array<{ message: string }>;
}

const inputSchema = z.object({
  gene_symbol: z
    .string()
    .describe("Official HGNC gene symbol (e.g. 'BRCA1', 'TP53', 'SCN1A')."),
});

function interpretConstraint(constraint: GnomadConstraint): string {
  const interpretations: string[] = [];

  const pli = constraint.pLI;
  const loeuf = constraint.oe_lof_upper; // LOEUF = upper bound of o/e LOF CI

  if (pli !== null && loeuf !== null) {
    if (pli > 0.9 || loeuf < 0.35) {
      interpretations.push(
        "Highly constrained (LOF-intolerant): Loss-of-function variants in this gene are " +
        "strongly selected against. Heterozygous LOF variants are likely pathogenic. " +
        "This gene is a strong candidate for haploinsufficiency."
      );
    } else if (pli > 0.5 || loeuf < 0.6) {
      interpretations.push(
        "Moderately constrained: Some intolerance to loss-of-function variants. " +
        "LOF variants may be deleterious but with reduced penetrance."
      );
    } else {
      interpretations.push(
        "Tolerant to loss-of-function: LOF variants are observed at expected rates. " +
        "Heterozygous LOF variants are less likely to be pathogenic on their own."
      );
    }
  }

  if (constraint.mis_z !== null) {
    if (constraint.mis_z > 3.09) {
      interpretations.push(
        "Strongly missense-constrained (mis_z > 3.09): Missense variants are significantly " +
        "depleted, suggesting strong purifying selection against amino acid changes."
      );
    } else if (constraint.mis_z > 2.0) {
      interpretations.push(
        "Moderately missense-constrained (mis_z > 2.0): Some depletion of missense variants."
      );
    }
  }

  return interpretations.length > 0
    ? interpretations.join(" ")
    : "Insufficient data for constraint interpretation.";
}

export const getGeneConstraint: ToolModule = {
  definition: {
    name: "get_gene_constraint",
    description:
      `Retrieve gene-level constraint metrics from gnomAD for a human gene. ` +
      `Returns observed/expected ratios and scores for loss-of-function (LOF), ` +
      `missense, and synonymous variation.\n\n` +
      `**Key metrics:**\n` +
      `- **pLI**: Probability of being LOF-intolerant (>0.9 = highly constrained)\n` +
      `- **LOEUF** (oe_lof_upper): Upper bound of LOF observed/expected CI (<0.35 = highly constrained)\n` +
      `- **mis_z**: Missense Z-score (>3.09 = significant missense constraint)\n` +
      `- **syn_z**: Synonymous Z-score (control metric, should be near 0)\n\n` +
      `Includes an automatic interpretation of the constraint profile.`,
    inputSchema,
  },

  handler: async (args) => {
    const parsed = inputSchema.parse(args);
    const symbol = parsed.gene_symbol.toUpperCase();

    const query = `{
      gene(gene_symbol: "${symbol}", reference_genome: GRCh38) {
        gene_id
        symbol
        gnomad_constraint {
          exp_lof
          obs_lof
          oe_lof
          oe_lof_lower
          oe_lof_upper
          pLI
          lof_z
          mis_z
          syn_z
        }
      }
    }`;

    try {
      await limiter.acquire();

      const response = await fetchJSON<GnomadGeneResponse>(GNOMAD_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      if (response.errors && response.errors.length > 0) {
        return toolError(
          `gnomAD API error: ${response.errors.map((e) => e.message).join("; ")}`
        );
      }

      const gene = response.data?.gene;
      if (!gene) {
        return toolError(
          `Gene "${symbol}" not found in gnomAD. Verify this is a valid HGNC symbol.`
        );
      }

      const constraint = gene.gnomad_constraint;
      if (!constraint) {
        return toolResult({
          gene_symbol: gene.symbol,
          gene_id: gene.gene_id,
          constraint: null,
          interpretation: "No constraint data available for this gene in gnomAD.",
        });
      }

      return toolResult({
        gene_symbol: gene.symbol,
        gene_id: gene.gene_id,
        constraint: {
          pLI: constraint.pLI,
          LOEUF: constraint.oe_lof_upper,
          oe_lof: constraint.oe_lof,
          oe_lof_lower: constraint.oe_lof_lower,
          oe_lof_upper: constraint.oe_lof_upper,
          obs_lof: constraint.obs_lof,
          exp_lof: constraint.exp_lof,
          lof_z: constraint.lof_z,
          mis_z: constraint.mis_z,
          syn_z: constraint.syn_z,
        },
        interpretation: interpretConstraint(constraint),
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`Gene constraint lookup failed: ${msg}`);
    }
  },
};

