export default function Expertise() {
  return (
    <section className="expertise-section" id="expertise" aria-labelledby="expertise-heading">
      <div className="wrap expertise-inner">
        <div className="expertise-heading"><h2 id="expertise-heading">What I work on</h2></div>
        <div className="expertise-list">
          <div className="expertise-item">
            <h3>Retrieval &amp; RAG</h3>
            <p>Embeddings, hybrid search and grounded answers over product catalogs and policy documents.</p>
            <div className="skill-tags"><span>Embeddings</span><span>Vector search</span><span>BM25</span></div>
          </div>
          <div className="expertise-item">
            <h3>Agents &amp; tool calling</h3>
            <p>Tool-using agents built with LangGraph, MCP servers and REST APIs that keep answers tied to real data.</p>
            <div className="skill-tags"><span>LangGraph</span><span>MCP</span><span>Function calling</span></div>
          </div>
          <div className="expertise-item">
            <h3>Evaluation &amp; delivery</h3>
            <p>Labelled-query benchmarks, scenario-based evals, tracing and Docker or Render deployments.</p>
            <div className="skill-tags"><span>pytest</span><span>Evals</span><span>Docker</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}
