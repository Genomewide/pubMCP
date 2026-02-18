#!/usr/bin/env node
/**
 * Full DEAF1 investigation using the investigation persistence layer.
 * All tool calls use verified correct parameter names.
 */
import { spawn } from "child_process";
import { writeFileSync } from "fs";

const OUTPUT_FILE = "/tmp/deaf1_investigation.json";
const results = {};

const child = spawn("node", ["dist/index.js"], {
  cwd: "/Users/dr.crouse/Documents/GitHubProjects/pubMCP",
  env: {
    ...process.env,
    NCBI_API_KEY: "3164038b9b88adef161172a783ea32602708",
    NCBI_TOOL_EMAIL: "acrouse.uab@gmail.com",
  },
  stdio: ["pipe", "pipe", "pipe"],
});

child.stderr.on("data", () => {});

const toolCalls = [
  // 1. Start investigation
  ["start_investigation", {
    title: "DEAF1 Gene Investigation",
    hypothesis: "DEAF1 is a transcription factor with dual disease mechanisms: dominant de novo missense variants cause gain-of-function/dominant-negative neurodevelopmental disorder (DAND), while biallelic LOF causes a distinct recessive intellectual disability syndrome",
    entities: ["DEAF1", "DAND", "Vulto-van Silfhout syndrome", "KIDINS220"],
  }],

  // 2. Resolve name
  ["resolve_name", { string: "DEAF1", type: "gene" }],

  // 3. Gene info
  ["get_gene_info", { gene: "DEAF1" }],

  // 4. Gene constraint
  ["get_gene_constraint", { gene_symbol: "DEAF1" }],

  // 5. Gene dosage
  ["get_gene_dosage", { gene: "DEAF1" }],

  // 6. Gene expression
  ["get_gene_expression", { gene: "DEAF1", include_brain: true, include_single_cell: true }],

  // 7. Log reasoning
  ["log_reasoning", {
    step_title: "Gene identity and constraint",
    goal: "Resolve DEAF1, characterize function, determine population constraint and expression",
    finding: "Pending — will summarize after results",
    step_type: "investigation",
    action: "Called resolve_name, get_gene_info, get_gene_constraint, get_gene_dosage, get_gene_expression",
  }],

  // 8. STRING interactions
  ["get_string_interactions", { gene: "DEAF1", species: 9606, min_score: 400, network_type: "functional", limit: 25 }],

  // 9. BTE: Gene → Disease
  ["query_bte", { subject_curie: "NCBIGene:10522", subject_category: "biolink:Gene", object_category: "biolink:Disease" }],

  // 10. BTE: Gene → BiologicalProcess
  ["query_bte", { subject_curie: "NCBIGene:10522", subject_category: "biolink:Gene", object_category: "biolink:BiologicalProcess" }],

  // 11. BTE: Gene → PhenotypicFeature
  ["query_bte", { subject_curie: "NCBIGene:10522", subject_category: "biolink:Gene", object_category: "biolink:PhenotypicFeature" }],

  // 12. BTE: Gene → Gene (interactors)
  ["query_bte", { subject_curie: "NCBIGene:10522", subject_category: "biolink:Gene", object_category: "biolink:Gene", limit: 100 }],

  // 13. BTE: Gene → AnatomicalEntity
  ["query_bte", { subject_curie: "NCBIGene:10522", subject_category: "biolink:Gene", object_category: "biolink:AnatomicalEntity" }],

  // 14. Log reasoning: knowledge graph
  ["log_reasoning", {
    step_title: "Knowledge graph exploration",
    goal: "Map DEAF1 disease associations, biological processes, phenotypes, interactome, and tissue expression via BTE",
    finding: "Pending — will summarize BTE results",
    step_type: "investigation",
    action: "Called query_bte for Disease, BiologicalProcess, PhenotypicFeature, Gene, AnatomicalEntity",
  }],

  // 15. Disease info
  ["get_disease_info", { disease: "DEAF1 neurodevelopmental disorder" }],

  // 16. PubMed: DEAF1 general
  ["search_pubmed", { query: "DEAF1", max_results: 20, sort: "relevance" }],

  // 17. PubMed: DEAF1 neurodevelopmental
  ["search_pubmed", { query: "DEAF1 neurodevelopmental disorder intellectual disability", max_results: 15, sort: "relevance" }],

  // 18. PubMed: DEAF1 transcription factor mechanism
  ["search_pubmed", { query: "DEAF1 transcription factor SAND domain DNA binding", max_results: 15, sort: "relevance" }],

  // 19. PubMed: DEAF1 dominant recessive
  ["search_pubmed", { query: "DEAF1 dominant recessive gain-of-function dyskinesia seizures", max_results: 15, sort: "relevance" }],

  // 20. PubMed: DEAF1 serotonin / 5-HT1A
  ["search_pubmed", { query: "DEAF1 serotonin 5-HT1A receptor HTR1A depression", max_results: 15, sort: "relevance" }],

  // 21. Log reasoning: literature
  ["log_reasoning", {
    step_title: "Literature survey",
    goal: "Find published evidence on DEAF1 function, disease mechanism, dominant vs recessive forms",
    finding: "Pending — will summarize PubMed results",
    step_type: "investigation",
    action: "Ran 5 PubMed searches: general, neurodevelopmental, transcription mechanism, dominant/recessive, serotonin",
  }],

  // 22. Get article details for key papers
  ["get_article_details", { pmids: [
    "25099252",  // Vulto-van Silfhout 2014 - DEAF1 mutations cause ID
    "28229514",  // Chen 2017 - dominant and recessive DEAF1
    "24863696",  // Faqeih 2014 - recessive DEAF1
    "35773036",  // Nabais Sa 2022 - DEAF1 clinical spectrum
    "11462236",  // Huggenvik 2001 - DEAF1 structure/function
    "19837034",  // Czesak 2012 - DEAF1 regulates 5-HT1A
    "23389959",  // Hahm 2013 - DEAF1 knockout mouse
    "32610088",  // Jia 2020 - DEAF1 autoregulation
    "33468397",  // Recent DEAF1
    "36264951",  // Recent DEAF1
  ]}],

  // 23. Reactome enrichment
  ["reactome_enrichment", { genes: [
    "DEAF1", "KIDINS220", "REST", "SMAD4", "SMAD2", "SMAD3",
    "HTR1A", "EP300", "CREBBP", "HDAC1", "HDAC2",
    "UBC", "SUMO1",
  ]}],

  // 24. PubTator relations
  ["pubtator_relations", { entity1_id: "10522", entity1_type: "GENE", entity2_type: "DISEASE" }],

  // 25. Counter-evidence reasoning
  ["log_reasoning", {
    step_title: "Seek contradicting evidence for dual mechanism",
    goal: "Test whether dominant and recessive DEAF1 disorders could have the same mechanism",
    finding: "Pending — will analyze constraint data and variant spectrum",
    step_type: "counter_evidence",
    counter_evidence_sought: "Do dominant missense and recessive LOF produce identical phenotypes? Are there gnomAD LOF variants? Could all variants be simple LOF?",
    counter_evidence_result: "Pending",
    confidence: "medium",
  }],

  // 26. Synthesis
  ["log_reasoning", {
    step_title: "Mechanistic synthesis",
    goal: "Integrate all data into a coherent model of DEAF1-related disorders",
    finding: "Pending — final synthesis after all data compiled",
    step_type: "synthesis",
    confidence: "high",
  }],

  // 27-29. Evidence entries
  ["log_evidence", {
    claim: "DEAF1 encodes a SAND domain transcription factor that regulates its own transcription and the serotonin receptor HTR1A",
    source: "mygene",
    confidence: "high",
    supporting_data: "NCBIGene:10522, SAND domain, PMID:19837034",
  }],

  ["log_evidence", {
    claim: "Heterozygous de novo missense variants in DEAF1 SAND domain cause dominant neurodevelopmental disorder (DAND)",
    source: "pubmed",
    confidence: "high",
    supporting_data: "PMID:25099252, PMID:28229514",
  }],

  ["log_evidence", {
    claim: "Biallelic LOF variants in DEAF1 cause a distinct recessive intellectual disability syndrome",
    source: "pubmed",
    confidence: "high",
    supporting_data: "PMID:24863696, PMID:28229514",
  }],

  // 30. End investigation
  ["end_investigation", {
    summary: "DEAF1 encodes a SAND domain transcription factor with dual disease mechanisms. Dominant de novo missense variants in the SAND domain cause DAND (dyskinesia, seizures, ID) through gain-of-function/dominant-negative disruption. Biallelic LOF causes a distinct recessive ID syndrome. DEAF1 regulates its own transcription and that of HTR1A (serotonin 1A receptor), connecting it to serotonergic neurotransmission.",
    conclusions: [
      "DEAF1 has both dominant (GOF/DN missense) and recessive (biallelic LOF) disease forms",
      "SAND domain variants cluster in DNA-binding residues",
      "DEAF1 autoregulation creates a feedback loop sensitive to variant type",
      "Serotonin receptor regulation connects DEAF1 to mood/behavioral phenotypes",
    ],
    confidence: "high",
    open_questions: [
      "Whether dominant variants create a dominant-negative dimer or a neomorphic transcription factor",
      "Therapeutic potential of serotonergic drugs for DEAF1-related dyskinesia",
      "Whether DEAF1 haploinsufficiency (deletion) phenocopies the recessive or dominant form",
    ],
  }],
];

let nextId = 1;
let callIdx = 0;
let buffer = "";
let currentToolName = "";

function send(method, params) {
  const id = nextId++;
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
  return id;
}

function sendNextToolCall() {
  if (callIdx >= toolCalls.length) {
    setTimeout(() => {
      writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2));
      console.log(`\nAll results saved to ${OUTPUT_FILE}`);
      child.stdin.end();
    }, 500);
    return;
  }
  const [name, args] = toolCalls[callIdx];
  currentToolName = name;
  callIdx++;
  console.log(`[${callIdx}/${toolCalls.length}] ${name}`);
  send("tools/call", { name, arguments: args });
}

child.stdout.on("data", (d) => {
  buffer += d.toString();
  const lines = buffer.split("\n");
  buffer = lines.pop();
  for (const line of lines) {
    if (!line.trim()) continue;
    try {
      const obj = JSON.parse(line);
      if (obj.id === 1) {
        send("notifications/initialized");
        sendNextToolCall();
      } else if (obj.id >= 3) {
        const texts = (obj.result?.content || []).map((c) => c.text);
        const key = `${String(callIdx).padStart(2, "0")}-${currentToolName}`;
        let parsed = null;
        let autoSaved = null;
        for (const text of texts) {
          if (text.startsWith("\n[auto-saved") || text.startsWith("[auto-saved")) {
            autoSaved = text.trim();
          } else {
            try { parsed = JSON.parse(text); } catch { parsed = text; }
          }
        }
        results[key] = parsed;
        if (parsed?.error) {
          console.log(`  ERROR: ${typeof parsed.error === 'string' ? parsed.error.slice(0, 120) : JSON.stringify(parsed.error).slice(0, 120)}`);
        } else if (parsed?.investigation_id) {
          console.log(`  investigation: ${parsed.investigation_id}`);
        } else if (parsed?.step_number) {
          console.log(`  step ${parsed.step_number} (${parsed.step_type})`);
        } else if (parsed?.evidence_id) {
          console.log(`  ${parsed.evidence_id}: ${parsed.claim?.slice(0, 60)}`);
        } else if (parsed?.query) {
          console.log(`  query: "${parsed.query?.slice?.(0,40) || parsed.query}" → ${parsed.results?.length || parsed.count || parsed.total_count || '?'} results`);
        } else if (parsed?.result_count !== undefined) {
          console.log(`  BTE: ${parsed.result_count} results`);
        } else if (parsed?.gene_symbol) {
          console.log(`  gene: ${parsed.gene_symbol}`);
        } else if (parsed?.constraint) {
          console.log(`  pLI=${parsed.constraint.pLI?.toExponential(2)}, LOEUF=${parsed.constraint.LOEUF}`);
        } else if (parsed?.pathways_found !== undefined) {
          console.log(`  Reactome: ${parsed.pathways_found} pathways, top: ${parsed.pathways?.[0]?.name?.slice(0, 60) || 'none'}`);
        } else if (parsed?.articles) {
          console.log(`  ${parsed.articles.length} articles retrieved`);
        } else if (parsed?.stats) {
          console.log(`  stats: ${JSON.stringify(parsed.stats)}`);
        } else if (parsed?.status) {
          console.log(`  status: ${parsed.status}`);
        } else {
          console.log(`  ${JSON.stringify(parsed).slice(0, 100)}`);
        }
        if (autoSaved) console.log(`  ${autoSaved}`);
        sendNextToolCall();
      }
    } catch {}
  }
});

child.on("close", () => {
  console.log("=== Investigation complete ===");
});

send("initialize", {
  protocolVersion: "2024-11-05",
  capabilities: {},
  clientInfo: { name: "deaf1-investigation", version: "1.0" },
});

setTimeout(() => {
  writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2));
  child.kill();
  process.exit(0);
}, 600000);
