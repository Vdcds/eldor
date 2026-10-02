export type BookWebViewProps = {
  source: { html: string; uri?: never } | { uri: string; html?: never };
  css: string;
  night: boolean;
  lookup: boolean;
  onMessage: (message: string) => void;
};
