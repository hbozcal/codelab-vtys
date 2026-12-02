import type { MDXComponents } from "mdx/types";
import {
  Compare,
  Exercise,
  GreenBox,
  Note,
  Quiz,
  Warning,
} from "./callouts";
import { CodeBlock } from "./code-block";
import { MdxTryIt } from "./mdx-try-it";

export const mdxComponents: MDXComponents = {
  GreenBox,
  Note,
  Warning,
  Compare,
  Quiz,
  Exercise,
  CodeBlock,
  TryIt: MdxTryIt,
  h2: (props) => (
    <h2 className="mt-8 text-xl font-bold tracking-tight" {...props} />
  ),
  h3: (props) => (
    <h3 className="mt-6 text-lg font-semibold" {...props} />
  ),
  p: (props) => (
    <p className="mt-3 leading-relaxed text-[var(--md-sys-color-on-surface)]/90" {...props} />
  ),
  ul: (props) => (
    <ul className="mt-3 list-disc space-y-1 pl-5 text-[var(--md-sys-color-on-surface)]/90" {...props} />
  ),
  ol: (props) => (
    <ol className="mt-3 list-decimal space-y-1 pl-5 text-[var(--md-sys-color-on-surface)]/90" {...props} />
  ),
  a: (props) => (
    <a
      className="font-medium text-[var(--md-sys-color-primary)] underline-offset-2 hover:underline"
      {...props}
    />
  ),
  pre: (props) => {
    const child = props.children as { props?: { className?: string; children?: string } };
    const className = child?.props?.className ?? "";
    const lang = className.replace("language-", "") || "text";
    const code = String(child?.props?.children ?? "");
    return <CodeBlock lang={lang}>{code}</CodeBlock>;
  },
};
