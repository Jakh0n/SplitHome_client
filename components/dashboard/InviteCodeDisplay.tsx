'use client';

import { Copy, Check, RefreshCw, Share2, Mail } from 'lucide-react';
import { useState } from 'react';

interface InviteCodeDisplayProps {
  code: string;
  onRegenerate?: () => void;
  isAdmin?: boolean;
}

export function InviteCodeDisplay(props: InviteCodeDisplayProps) {
  const { code, onRegenerate, isAdmin = false } = props;
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join my SplitHome',
          text: `Join my home on SplitHome! Use code: ${code}`,
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      handleCopy();
    }
  };

  const formatCode = (code: string) => {
    if (code.length <= 3) return code;
    if (code.length <= 6) return `${code.slice(0, 3)}-${code.slice(3)}`;
    return `${code.slice(0, 3)}-${code.slice(3, 6)}-${code.slice(6, 9)}`;
  };

  return (
    <div className="rounded-2xl border-2 border-gradient-to-r from-indigo-500 to-purple-600 bg-gradient-to-br from-indigo-50 to-purple-50 p-6">
      <div className="mb-4 text-center">
        <h3 className="mb-2 text-lg font-semibold text-gray-900">Invite Code</h3>
        <p className="text-sm text-gray-600">
          Share this code with your roommates to invite them
        </p>
      </div>

      <div className="mb-4 flex items-center justify-center">
        <div className="rounded-xl bg-white px-8 py-4 shadow-lg">
          <code className="text-3xl font-mono font-bold tracking-widest text-gray-900">
            {formatCode(code)}
          </code>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-50 hover:shadow"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-green-600" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Copy
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-50 hover:shadow"
        >
          <Share2 className="h-4 w-4" />
          Share
        </button>

        {isAdmin && onRegenerate && (
          <button
            type="button"
            onClick={onRegenerate}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 font-medium text-gray-700 transition-all hover:bg-gray-50"
          >
            <RefreshCw className="h-4 w-4" />
            Regenerate
          </button>
        )}
      </div>
    </div>
  );
}

