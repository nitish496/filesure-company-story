declare module "*.css";
declare module "@fontsource/ibm-plex-mono/*";
declare module "@fontsource-variable/bricolage-grotesque";
declare module "@fontsource-variable/public-sans";
declare module "*?raw" {
  const text: string;
  export default text;
}
interface JSON {
  /** Not in every browser yet. */
  rawJSON?(text: string): unknown;
}
