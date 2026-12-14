import ReactMarkdown from "react-markdown"
import rehypeRaw from "rehype-raw"
import rehypeSanitize from "rehype-sanitize"
import remarkGfm from "remark-gfm"

function resolveSrc(src: string | undefined, rawBase: string) {
  if (!src || /^(https?:|data:)/i.test(src)) return src
  const path = src.replace(/^\.\//, "").replace(/^\//, "")
  return `${rawBase}/${path}`
}

export function MarkdownView({
  markdown,
  rawBase,
}: {
  markdown: string
  rawBase: string
}) {
  return (
    <article className="space-y-3 text-sm leading-6 [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_h1]:text-2xl [&_h1]:font-semibold [&_h2]:text-xl [&_h2]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:px-2 [&_th]:border [&_th]:px-2 [&_ul]:list-disc [&_ul]:pl-5">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeSanitize]}
        components={{
          img: ({ src, alt, className, ...props }) => (
            <img
              {...props}
              src={resolveSrc(src, rawBase)}
              alt={alt ?? ""}
              className={`inline-block max-w-full ${className ?? ""}`}
            />
          ),
        }}
      >
        {markdown}
      </ReactMarkdown>
    </article>
  )
}
