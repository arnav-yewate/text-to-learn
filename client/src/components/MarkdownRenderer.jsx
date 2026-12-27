import ReactMarkdown from 'react-markdown';

import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';

import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';

import 'katex/dist/katex.min.css';
import 'highlight.js/styles/github-dark.css';


function MarkdownRenderer({ content })
{
    return (
        <div className="lesson-markdown">

            <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[rehypeKatex, rehypeHighlight]}
                skipHtml
                components={{

                    a: ({ href, children }) => (
                        <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-pink-300 underline
                                       hover:text-pink-200"
                        >
                            {children}
                        </a>
                    ),

                    table: ({ children }) => (
                        <div className="overflow-x-auto my-6">
                            <table className="w-full border-collapse">
                                {children}
                            </table>
                        </div>
                    )

                }}
            >
                {content}
            </ReactMarkdown>

        </div>
    );
}

export default MarkdownRenderer;