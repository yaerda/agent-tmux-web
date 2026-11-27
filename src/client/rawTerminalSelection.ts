export type RawTerminalSelectionOptions = {
  onCopied?: () => void;
  onError?: (message: string) => void;
  readSelection: () => string;
  writeClipboard: (text: string) => Promise<void>;
};

export function decodeRawTerminalClipboardWrite(payload: string): string | null {
  const separator = payload.indexOf(";");
  if (separator < 0 || !["", "c"].includes(payload.slice(0, separator))) {
    return null;
  }
  const encoded = payload.slice(separator + 1);
  if (!encoded || encoded.length > 1024 * 1024 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
    return null;
  }
  try {
    const bytes = Uint8Array.from(atob(encoded), (character) => character.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

export function createRawTerminalSelectionHandler(options: RawTerminalSelectionOptions): () => void {
  let previousSelection = "";
  let writeQueue = Promise.resolve();
  return () => {
    const selection = options.readSelection();
    if (!selection) {
      previousSelection = "";
      return;
    }
    if (selection === previousSelection) {
      return;
    }
    previousSelection = selection;
    writeQueue = writeQueue
      .then(() => options.writeClipboard(selection))
      .then(() => options.onCopied?.())
      .catch(() => options.onError?.("Clipboard copy failed"));
  };
}
