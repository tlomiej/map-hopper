import { useCallback, useEffect, useRef, useState } from "react";

import { copyText } from "../utils/clipboard";

export interface UseClipboardResult {
  copied: boolean;
  copy: (text: string) => Promise<boolean>;
}

export const useClipboard = (resetDelay = 1500): UseClipboardResult => {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      const ok = await copyText(text);
      if (ok) {
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), resetDelay);
      }
      return ok;
    },
    [resetDelay],
  );

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return { copied, copy };
};
