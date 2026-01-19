import { useState, useEffect } from 'react';
import { marked } from 'marked';
import { FileText, Copy, Download, Trash2, Edit3, Eye, Check } from 'lucide-react';
import './App.css';

const defaultMarkdown = `# Start typing markdown here...

## Features
- Live preview
- Export to HTML
- Clean interface

**Bold text** and *italic text*

[Links](https://example.com)

\`\`\`javascript
const code = 'syntax highlighting';
\`\`\`

> Blockquotes too!`;

marked.setOptions({
  breaks: true,
  gfm: true,
  headerIds: true,
  mangle: false
});

function App() {
  const [markdown, setMarkdown] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('markdownContent');
    setMarkdown(saved || defaultMarkdown);
  }, []);

  useEffect(() => {
    localStorage.setItem('markdownContent', markdown);
  }, [markdown]);

  const handleCopy = async () => {
    const html = marked.parse(markdown);
    await navigator.clipboard.writeText(html);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Markdown Export</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      max-width: 800px;
      margin: 40px auto;
      padding: 20px;
      line-height: 1.6;
      color: #333;
    }
    code {
      background: #f4f4f4;
      padding: 2px 6px;
      border-radius: 4px;
      font-family: 'Monaco', 'Menlo', monospace;
    }
    pre {
      background: #f4f4f4;
      padding: 15px;
      border-radius: 8px;
      overflow-x: auto;
    }
    pre code {
      background: none;
      padding: 0;
    }
    blockquote {
      border-left: 4px solid #ddd;
      padding-left: 15px;
      color: #666;
      font-style: italic;
    }
    img {
      max-width: 100%;
    }
    table {
      border-collapse: collapse;
      width: 100%;
    }
    th, td {
      border: 1px solid #ddd;
      padding: 10px;
      text-align: left;
    }
    th {
      background: #f4f4f4;
    }
  </style>
</head>
<body>
${marked.parse(markdown)}
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'markdown-export.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    if (confirm('Are you sure you want to clear the editor?')) {
      setMarkdown('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const newValue = markdown.substring(0, start) + '  ' + markdown.substring(end);
      setMarkdown(newValue);
      setTimeout(() => {
        e.target.selectionStart = e.target.selectionEnd = start + 2;
      }, 0);
    }
  };

  return (
    <div className="container">
      <header>
        <h1>
          <FileText size={28} />
          Markdown Previewer
        </h1>
        <div className="actions">
          <button onClick={handleCopy} title="Copy HTML">
            {copied ? <Check size={20} /> : <Copy size={20} />}
          </button>
          <button onClick={handleDownload} title="Download HTML">
            <Download size={20} />
          </button>
          <button onClick={handleClear} title="Clear">
            <Trash2 size={20} />
          </button>
        </div>
      </header>

      <div className="editor-container">
        <div className="panel">
          <div className="panel-header">
            <Edit3 size={18} />
            <span>Editor</span>
          </div>
          <textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Start typing markdown..."
          />
        </div>

        <div className="panel">
          <div className="panel-header">
            <Eye size={18} />
            <span>Preview</span>
          </div>
          <div
            className="preview"
            dangerouslySetInnerHTML={{ __html: marked.parse(markdown) }}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
