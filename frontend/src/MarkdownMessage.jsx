import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";

const styles = `
    prose prose-invert prose-sm sm:prose-base max-w-none break-words
    prose-headings:font-semibold prose-headings:tracking-tight
    prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg
    prose-p:leading-7 prose-li:leading-7 prose-li:my-1
    prose-a:text-sigma prose-a:no-underline hover:prose-a:underline
    prose-code:before:content-none prose-code:after:content-none
    [&_:not(pre)>code]:rounded-md [&_:not(pre)>code]:bg-white/10
    [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5
`;

// AI models often write <br> inside table cells. Turn only that tag into a
// real line break, without allowing any other raw HTML. Code is not affected.
function remarkBr() {
    const walk = (node) => {
        if (node.type === "html" && /^<br\s*\/?>$/i.test(node.value)) node.type = "break";
        node.children?.forEach(walk);
    };
    return walk;
}

function CodeBlock({ node, children, ...props }) {
    const preRef = useRef(null);
    const [copied, setCopied] = useState(false);
    const classes = node?.children?.[0]?.properties?.className ?? [];
    const language = classes.find((c) => c.startsWith?.("language-"))?.slice(9) ?? "code";

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(preRef.current.textContent);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <div className="not-prose my-5 overflow-hidden rounded-xl border border-line bg-[#0d1117]">
            <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-2 text-xs text-muted">
                <span>{language}</span>
                <button type="button" onClick={copy} className="hover:text-ink">
                    {copied ? "Copied" : "Copy code"}
                </button>
            </div>
            <pre ref={preRef} {...props} className="overflow-x-auto text-sm leading-6 [&>code]:block [&>code]:p-4">
                {children}
            </pre>
        </div>
    );
}

// Adds Tailwind classes to an HTML tag (and drops react-markdown's "node" prop)
const styled = (Tag, className) =>
    function Styled(props) {
        const rest = { ...props };
        delete rest.node;
        return <Tag {...rest} className={className} />;
    };

const Table = styled("table", "w-full border-collapse text-left text-sm leading-6");

const components = {
    pre: CodeBlock,
    table: (props) => (
        <div className="not-prose my-6 overflow-x-auto rounded-xl border border-line">
            <Table {...props} />
        </div>
    ),
    thead: styled("thead", "bg-surface"),
    th: styled("th", "border-b border-line px-4 py-3 font-semibold"),
    tr: styled("tr", "border-b border-line last:border-0 even:bg-white/[0.03]"),
    // Minimum widths stop columns from being squeezed; the table scrolls instead
    td: styled("td", "min-w-52 px-4 py-3 align-top first:min-w-32 first:font-medium"),
};

function MarkdownMessage({ content }) {
    return (
        <div className={styles}>
            <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkBr]}
                rehypePlugins={[rehypeHighlight]}
                components={components}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
}

export default MarkdownMessage;