import { MCP_MAX_BYTES, MCP_RECOMMENDED_MIN_PX } from '../constants';

type Props = {
  compact?: boolean;
};

/**
 * Wording aligned with ChatGPT’s custom MCP server icon upload UI.
 */
export function ChatGptMcpRequirements({ compact = false }: Props) {
  if (compact) {
    return (
      <p className="reqBanner reqBannerCompact chatgptReq">
        <strong>ChatGPT MCP icon:</strong> PNG only · best ≥{MCP_RECOMMENDED_MIN_PX}×
        {MCP_RECOMMENDED_MIN_PX} px · max {MCP_MAX_BYTES / 1024} KB
      </p>
    );
  }

  return (
    <aside className="reqBanner chatgptReq" aria-label="ChatGPT MCP icon requirements">
      <p className="chatgptReqTitle">ChatGPT custom MCP server icon</p>
      <p className="chatgptReqLead">
        When you add a custom MCP server in ChatGPT, the connector asks for an icon with these
        rules:
      </p>
      <ul className="chatgptReqList">
        <li>
          <strong>PNG only</strong> (not JPG, SVG, or WebP for that upload field)
        </li>
        <li>
          <strong>Best results at {MCP_RECOMMENDED_MIN_PX}×{MCP_RECOMMENDED_MIN_PX} px or larger</strong>
        </li>
        <li>
          <strong>Max file size: {MCP_MAX_BYTES / 1024} KB</strong>
        </li>
      </ul>
      <p className="chatgptReqNote">
        This app exports an optimized PNG for that field. SVG trace is optional and not accepted
        there.
      </p>
    </aside>
  );
}