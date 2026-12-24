import { useEffect, useState } from 'react';
import { Button, useToast } from '../components';
import { CheckIcon, CopyIcon } from '../components/lib/icons';
import { highlight } from './lib/highlight';

export function CopyButton({ text, label = 'コピー' }: { text: string; label?: string }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      toast({
        variant: 'danger',
        title: 'コピーできませんでした',
        description: 'ブラウザがクリップボードの利用を許可していません。コードを選択してコピーしてください。',
      });
    }
  };
  return (
    <Button size="sm" variant="outline" leadingIcon={copied ? <CheckIcon /> : <CopyIcon />} onClick={copy}>
      <span aria-live="polite">{copied ? 'コピーしました' : label}</span>
    </Button>
  );
}

export function CodeBlock({ code, label, tall = false }: { code: string; label: string; tall?: boolean }) {
  return (
    <div className="dx-code">
      <div className="dx-code-bar">
        <span>{label}</span>
        <CopyButton text={code} />
      </div>
      <pre className="dx-code-body" data-tall={tall || undefined} tabIndex={0} role="region" aria-label={label}>
        <code>{highlight(code)}</code>
      </pre>
    </div>
  );
}
