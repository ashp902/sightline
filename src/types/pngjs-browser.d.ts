declare module 'pngjs/browser' {
  export interface BrowserPng {
    width: number;
    height: number;
    data: Uint8Array;
  }

  export const PNG: {
    sync: {
      write: (png: BrowserPng) => Uint8Array;
    };
    new (options: { width: number; height: number }): BrowserPng;
  };
}
