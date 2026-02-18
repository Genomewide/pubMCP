/**
 * Tool registry — imports and collects all 32 tool modules.
 */
import type { ToolModule } from "./types.js";

// Category 1: Name Resolution
import { resolveName } from "./tools/resolution/resolve-name.js";
import { normalizeCurie } from "./tools/resolution/normalize-curie.js";

// Category 2: Gene Annotation
import { getGeneInfo } from "./tools/gene/get-gene-info.js";
import { getGeneConstraint } from "./tools/gene/get-gene-constraint.js";
import { getGeneDosage } from "./tools/gene/get-gene-dosage.js";
import { getGeneExpression } from "./tools/gene/get-gene-expression.js";

// Category 3: Disease Annotation
import { getDiseaseInfo } from "./tools/disease/get-disease-info.js";
import { getOmimEntry } from "./tools/disease/get-omim-entry.js";

// Category 4: Interactions
import { getStringInteractions } from "./tools/interactions/get-string-interactions.js";

// Category 5: Knowledge Graph
import { queryBte } from "./tools/knowledge-graph/query-bte.js";
import { getBteMetaKg } from "./tools/knowledge-graph/bte-meta-kg.js";
import { queryBteAsync } from "./tools/knowledge-graph/query-bte-async.js";
import { queryArs } from "./tools/knowledge-graph/query-ars.js";

// Category 6: Pathway Enrichment
import { reactomeEnrichment } from "./tools/enrichment/reactome-enrichment.js";

// Category 7: Literature
import { searchPubmed } from "./tools/literature/search-pubmed.js";
import { getArticleDetails } from "./tools/literature/get-article-details.js";
import { getCitations } from "./tools/literature/get-citations.js";
import { getRelatedArticles } from "./tools/literature/get-related-articles.js";
import { getReferences } from "./tools/literature/get-references.js";

// Category 8: Text Mining
import { pubtatorAnnotate } from "./tools/text-mining/pubtator-annotate.js";
import { pubtatorSearch } from "./tools/text-mining/pubtator-search.js";
import { pubtatorRelations } from "./tools/text-mining/pubtator-relations.js";

// Category 9: Meta / Provenance
import { logEvidence } from "./tools/meta/log-evidence.js";
import { suggestMissingTools } from "./tools/meta/suggest-missing-tools.js";
import { getInvestigationProtocol } from "./tools/meta/get-investigation-protocol.js";
import { getNextStep } from "./tools/meta/get-next-step.js";

// Category 10: Investigation Persistence
import { startInvestigation } from "./tools/investigation/start-investigation.js";
import { logReasoning } from "./tools/investigation/log-reasoning.js";
import { endInvestigation } from "./tools/investigation/end-investigation.js";
import { resumeInvestigation } from "./tools/investigation/resume-investigation.js";
import { listInvestigations } from "./tools/investigation/list-investigations.js";
import { getInvestigationFile } from "./tools/investigation/get-investigation-file.js";

export const tools: Map<string, ToolModule> = new Map([
  // Resolution
  [resolveName.definition.name, resolveName],
  [normalizeCurie.definition.name, normalizeCurie],
  // Gene
  [getGeneInfo.definition.name, getGeneInfo],
  [getGeneConstraint.definition.name, getGeneConstraint],
  [getGeneDosage.definition.name, getGeneDosage],
  [getGeneExpression.definition.name, getGeneExpression],
  // Disease
  [getDiseaseInfo.definition.name, getDiseaseInfo],
  [getOmimEntry.definition.name, getOmimEntry],
  // Interactions
  [getStringInteractions.definition.name, getStringInteractions],
  // Knowledge Graph
  [queryBte.definition.name, queryBte],
  [getBteMetaKg.definition.name, getBteMetaKg],
  [queryBteAsync.definition.name, queryBteAsync],
  [queryArs.definition.name, queryArs],
  // Enrichment
  [reactomeEnrichment.definition.name, reactomeEnrichment],
  // Literature
  [searchPubmed.definition.name, searchPubmed],
  [getArticleDetails.definition.name, getArticleDetails],
  [getCitations.definition.name, getCitations],
  [getRelatedArticles.definition.name, getRelatedArticles],
  [getReferences.definition.name, getReferences],
  // Text Mining
  [pubtatorAnnotate.definition.name, pubtatorAnnotate],
  [pubtatorSearch.definition.name, pubtatorSearch],
  [pubtatorRelations.definition.name, pubtatorRelations],
  // Meta
  [logEvidence.definition.name, logEvidence],
  [suggestMissingTools.definition.name, suggestMissingTools],
  [getInvestigationProtocol.definition.name, getInvestigationProtocol],
  [getNextStep.definition.name, getNextStep],
  // Investigation Persistence
  [startInvestigation.definition.name, startInvestigation],
  [logReasoning.definition.name, logReasoning],
  [endInvestigation.definition.name, endInvestigation],
  [resumeInvestigation.definition.name, resumeInvestigation],
  [listInvestigations.definition.name, listInvestigations],
  [getInvestigationFile.definition.name, getInvestigationFile],
]);
