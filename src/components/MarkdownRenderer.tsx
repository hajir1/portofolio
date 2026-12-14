import ReactMarkdown from "react-markdown";
import type { Element, Root } from "hast";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkGfm from "remark-gfm";

const qlAlignmentClass: [string, RegExp] = [
  "className",
  /^ql-align-(?:center|right|justify)$/,
];
const editorFormatClass: [string, RegExp] = [
  "className",
  /^ql-(?:font-(?:serif|monospace)|size-(?:large|huge)|indent-[1-8]|direction-rtl)$/,
];
const safeColor =
  /^(?:#[\da-f]{3,8}|rgba?\(\s*(?:\d{1,3}%?\s*,\s*){2}\d{1,3}%?(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)|[a-z]{1,20})$/i;

function rehypeNormalizeQuillLists() {
  return (tree: Root) => {
    function visit(node: Root | Element) {
      for (const child of node.children) {
        if (child.type === "element") visit(child);
      }

      for (const child of node.children) {
        if (child.type !== "element" || child.tagName !== "ol") continue;
        const firstItem = child.children.find(
          (item): item is Element =>
            item.type === "element" && item.tagName === "li"
        );
        if (firstItem?.properties.dataList === "bullet") {
          child.tagName = "ul";
        }

        child.children = child.children.filter((item) => {
          if (item.type !== "element" || item.tagName !== "li") return true;
          delete item.properties.dataList;
          item.children = item.children.filter(
            (content) =>
              content.type !== "element" ||
              !(
                content.tagName === "span" &&
                content.properties.className?.includes("ql-ui")
              )
          );
          return true;
        });
      }
    }

    visit(tree);
  };
}

function rehypeSanitizeEditorStyles() {
  return (tree: Root) => {
    function visit(node: Root | Element) {
      if (node.type === "element" && typeof node.properties.style === "string") {
        const safeDeclarations = node.properties.style
          .split(";")
          .map((declaration) => declaration.split(":"))
          .filter(([property, value]) => {
            if (!property || !value) return false;
            const name = property.trim().toLowerCase();
            const content = value.trim();
            if (name === "color" || name === "background-color") {
              return safeColor.test(content);
            }
            if (name === "font-size") {
              const match = content.match(/^(\d+(?:\.\d+)?)(px|pt|em|rem|%)$/i);
              if (!match) return false;
              const size = Number(match[1]);
              const unit = match[2].toLowerCase();
              const minimumSize: Record<string, number> = {
                px: 14,
                pt: 10.5,
                em: 0.875,
                rem: 0.875,
                "%": 87.5,
              };
              return size >= (minimumSize[unit] ?? Number.POSITIVE_INFINITY);
            }
            return false;
          })
          .map(([property, value]) => `${property.trim()}: ${value.trim()}`);

        if (safeDeclarations.length > 0) {
          node.properties.style = safeDeclarations.join("; ");
        } else {
          delete node.properties.style;
        }
      }

      for (const child of node.children) {
        if (child.type === "element") visit(child);
      }
    }

    visit(tree);
  };
}

const sanitizeSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    span: [...(defaultSchema.attributes?.span ?? []), "style", editorFormatClass],
    blockquote: [...(defaultSchema.attributes?.blockquote ?? []), qlAlignmentClass],
    h1: [...(defaultSchema.attributes?.h1 ?? []), qlAlignmentClass],
    h2: [...(defaultSchema.attributes?.h2 ?? []), qlAlignmentClass],
    h3: [...(defaultSchema.attributes?.h3 ?? []), qlAlignmentClass],
    h4: [...(defaultSchema.attributes?.h4 ?? []), qlAlignmentClass],
    h5: [...(defaultSchema.attributes?.h5 ?? []), qlAlignmentClass],
    h6: [...(defaultSchema.attributes?.h6 ?? []), qlAlignmentClass],
    li: [
      ...(defaultSchema.attributes?.li ?? []),
      qlAlignmentClass,
      editorFormatClass,
    ],
    ol: [...(defaultSchema.attributes?.ol ?? []), qlAlignmentClass],
    p: [
      ...(defaultSchema.attributes?.p ?? []),
      qlAlignmentClass,
      editorFormatClass,
    ],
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
        rehypePlugins={[
          rehypeRaw,
          rehypeNormalizeQuillLists,
          rehypeSanitizeEditorStyles,
          [rehypeSanitize, sanitizeSchema],
        ]}
      >
        {normalizedContent}
      </ReactMarkdown>
    </div>
  );
}
