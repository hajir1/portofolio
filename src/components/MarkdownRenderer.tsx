import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";

export function MarkdownRenderer({ content }: { content: string }) {
  const normalizedContent = content.replace(
    /&nbsp;|&#0*160;|&#x0*a0;|\u00a0/gi,
    " "
  );

  return (
    <div className="prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeSanitize]}
      >
        {normalizedContent}
      </ReactMarkdown>
    </div>
  );
}
