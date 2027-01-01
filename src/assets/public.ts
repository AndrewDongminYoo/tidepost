declare global {
  interface Window {
    __TIDE_ARCHIVE__?: Record<string, string>
  }
}
export function asset(path: string) {
  return window.__TIDE_ARCHIVE__?.[path] ?? new URL('./' + path, document.baseURI).href
}
