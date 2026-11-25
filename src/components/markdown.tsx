import { articleHeadings } from "@/lib/reading";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
export function Markdown({ text }: { text: string }) {
  const headings = articleHeadings(text);
  let index = 0;
  return (
    <div className="markdown" dir="auto">
      <ReactMarkdown
        components={{
          h2: ({ children }) => <h2 id={headings[index++]?.id}>{children}</h2>,
          h3: ({ children }) => <h3 id={headings[index++]?.id}>{children}</h3>,
        }}
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
