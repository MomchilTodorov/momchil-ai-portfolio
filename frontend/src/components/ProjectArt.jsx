function ProjectArt({visual}) {
if (visual === 'catalog-copilot') return (
  <div className="project-art art-ai-store" aria-hidden="true">
    <div className="art-top"><span>Catalog Copilot</span></div>
    <div className="ai-store-example">
      <div className="ai-store-answer"><strong>92.4% Recall@5</strong><span>Dense retrieval on 58 labelled queries</span></div>
    </div>
    <div className="art-bottom"><span>GEMINI · LANGGRAPH · MCP</span><span className="art-arrow">↗</span></div>
  </div>
);
if (visual === 'ai-store-assistant') return (
  <div className="project-art art-ai-store" aria-hidden="true">
    <div className="art-top"><span>AI Store Assistant</span></div>
    <div className="ai-store-example">
      <div className="ai-store-question">Is the wireless mouse in stock?</div>
      <div className="ai-store-answer">
        <strong>15 available</strong>
        <span>Source: sample catalog</span>
      </div>
    </div>
    <div className="art-bottom"><span>GEMINI · FASTAPI · REACT</span><span className="art-arrow">↗</span></div>
  </div>
);
if (visual === 'n8n-catalog-copilot') return (
  <div className="project-art art-ai-store" aria-hidden="true">
    <div className="art-top"><span>n8n Catalog Copilot</span></div>
    <div className="ai-store-example">
      <div className="ai-store-question">Search products → 5 items</div>
      <div className="ai-store-answer">
        <strong>One call per hit</strong>
        <span>Source: Catalog Copilot API</span>
      </div>
    </div>
    <div className="art-bottom"><span>TYPESCRIPT · N8N · REST API</span><span className="art-arrow">↗</span></div>
  </div>
);
return <div className="project-art art-ai-store" aria-hidden="true">
  <div className="art-top"><span>Applied AI</span></div>
  <div className="ai-store-example">
    <div className="ai-store-answer"><strong>Independent project</strong><span>Retrieval · Agents · Evaluation</span></div>
  </div>
  <div className="art-bottom"><span>PYTHON · GEMINI · LANGGRAPH</span><span className="art-arrow">↗</span></div>
</div>;
}

export default ProjectArt;
