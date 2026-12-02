import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkGfm from "remark-gfm";

const qlAlignmentClass: [string, RegExp] = [
  "className",
  /^ql-align-(?:center|right|justify)$/,
];

const sanitizeSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    blockquote: [...(defaultSchema.attributes?.blockquote ?? []), qlAlignmentClass],
    h1: [...(defaultSchema.attributes?.h1 ?? []), qlAlignmentClass],
    h2: [...(defaultSchema.attributes?.h2 ?? []), qlAlignmentClass],
    h3: [...(defaultSchema.attributes?.h3 ?? []), qlAlignmentClass],
    h4: [...(defaultSchema.attributes?.h4 ?? []), qlAlignmentClass],
    h5: [...(defaultSchema.attributes?.h5 ?? []), qlAlignmentClass],
    h6: [...(defaultSchema.attributes?.h6 ?? []), qlAlignmentClass],
    li: [...(defaultSchema.attributes?.li ?? []), qlAlignmentClass],
    ol: [...(defaultSchema.attributes?.ol ?? []), qlAlignmentClass],
    p: [...(defaultSchema.attributes?.p ?? []), qlAlignmentClass],
    pre: [...(defaultSchema.attributes?.pre ?? []), qlAlignmentClass],
    ul: [...(defaultSchema.attributes?.ul ?? []), qlAlignmentClass],
  },
};

export function MarkdownRenderer({ content }: { content: string }) {
  const normalizedContent = content.replace(
    /&nbsp;|&#0*160;|&#x0*a0;|\u00a0/gi,
    " "
  );

  return (
    <div className="prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, sanitizeSchema]]}
      >
        {normalizedContent}
      </ReactMarkdown>
    </div>
  );
}
