declare global {
  interface Window {
    studioBridge: {
      openFile: (filters?: Electron.FileFilter[]) => Promise<string | null>;
      saveFile: (options: Electron.SaveDialogOptions) => Promise<string | null>;
      readFile: (filePath: string) => Promise<ArrayBuffer>;
      writeText: (filePath: string, contents: string) => Promise<void>;
      writeBytes: (filePath: string, contents: ArrayBuffer) => Promise<void>;
      getVersion: () => Promise<string>;
    };
  }
}

export {};
