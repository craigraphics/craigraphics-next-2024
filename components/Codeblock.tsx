// AlternativeCodeBlock.tsx
import React from 'react';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import { nightOwl } from 'react-syntax-highlighter/dist/cjs/styles/prism';
import javascript from 'react-syntax-highlighter/dist/cjs/languages/prism/javascript';
import typescript from 'react-syntax-highlighter/dist/cjs/languages/prism/typescript';
import css from 'react-syntax-highlighter/dist/cjs/languages/prism/css';
import markup from 'react-syntax-highlighter/dist/cjs/languages/prism/markup';
import bash from 'react-syntax-highlighter/dist/cjs/languages/prism/bash';
import json from 'react-syntax-highlighter/dist/cjs/languages/prism/json';

SyntaxHighlighter.registerLanguage('javascript', javascript);
SyntaxHighlighter.registerLanguage('js', javascript);
SyntaxHighlighter.registerLanguage('typescript', typescript);
SyntaxHighlighter.registerLanguage('ts', typescript);
SyntaxHighlighter.registerLanguage('css', css);
SyntaxHighlighter.registerLanguage('html', markup);
SyntaxHighlighter.registerLanguage('markup', markup);
SyntaxHighlighter.registerLanguage('bash', bash);
SyntaxHighlighter.registerLanguage('sh', bash);
SyntaxHighlighter.registerLanguage('json', json);

interface AlternativeCodeBlockProps {
  children: React.ReactNode;
  className?: string;
}

const AlternativeCodeBlock: React.FC<AlternativeCodeBlockProps> = ({ children, className }) => {
  const language = className ? className.replace(/language-/, '') : 'javascript';
  const code = typeof children === 'string' ? children.trim() : String(children ?? '').trim();

  return (
    <SyntaxHighlighter
      language={language}
      style={nightOwl}
      customStyle={{
        padding: '2rem',
        borderRadius: '0.375rem',
        overflow: 'auto',
        fontSize: '0.875rem',
      }}
      wrapLines={true}
      wrapLongLines={true}
    >
      {code}
    </SyntaxHighlighter>
  );
};

export default AlternativeCodeBlock;
