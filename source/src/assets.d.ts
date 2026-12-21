// Style sheets are imported for their side effect only. esbuild handles them;
// TypeScript needs to be told they exist.
declare module '*.css';
