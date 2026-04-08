type SaveOptions = {
  title: string;
  defaultPath: string;
  filters: { name: string; extensions: string[] }[];
};

type PickedFile = {
  name: string;
  path: string | null;
  buffer: ArrayBuffer;
};

function getBridge() {
  return typeof window !== 'undefined' && 'studioBridge' in window ? window.studioBridge : null;
}

function triggerDownload(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

async function pickBrowserFile(accept: string): Promise<PickedFile | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }
      resolve({
        name: file.name,
        path: null,
        buffer: await file.arrayBuffer(),
      });
    };
    input.click();
  });
}

export async function getAppVersion(): Promise<string> {
  const bridge = getBridge();
  return bridge ? bridge.getVersion() : 'browser-dev';
}

export async function openDemFile(): Promise<PickedFile | null> {
  const bridge = getBridge();
  if (bridge) {
    const filePath = await bridge.openFile([{ name: 'GeoTIFF', extensions: ['tif', 'tiff'] }]);
    if (!filePath) {
      return null;
    }
    const buffer = await bridge.readFile(filePath);
    return {
      name: filePath.split(/[\\/]/).at(-1) ?? filePath,
      path: filePath,
      buffer,
    };
  }

  return pickBrowserFile('.tif,.tiff');
}

export async function readDemFileFromPath(filePath: string): Promise<PickedFile | null> {
  const bridge = getBridge();
  if (!bridge) {
    return null;
  }
  const buffer = await bridge.readFile(filePath);
  return {
    name: filePath.split(/[\\/]/).at(-1) ?? filePath,
    path: filePath,
    buffer,
  };
}

export async function openJsonFile(): Promise<{ name: string; text: string } | null> {
  const bridge = getBridge();
  if (bridge) {
    const filePath = await bridge.openFile([{ name: 'JSON', extensions: ['json'] }]);
    if (!filePath) {
      return null;
    }
    const contents = await bridge.readFile(filePath);
    return {
      name: filePath.split(/[\\/]/).at(-1) ?? filePath,
      text: new TextDecoder().decode(contents),
    };
  }

  const picked = await pickBrowserFile('.json,application/json');
  if (!picked) {
    return null;
  }
  return {
    name: picked.name,
    text: new TextDecoder().decode(picked.buffer),
  };
}

export async function saveTextFile(options: SaveOptions, contents: string): Promise<void> {
  const bridge = getBridge();
  if (bridge) {
    const filePath = await bridge.saveFile(options);
    if (!filePath) {
      return;
    }
    await bridge.writeText(filePath, contents);
    return;
  }

  triggerDownload(options.defaultPath, new Blob([contents], { type: 'application/json;charset=utf-8' }));
}

export async function saveBytesFile(options: SaveOptions, contents: ArrayBuffer, mimeType: string): Promise<void> {
  const bridge = getBridge();
  if (bridge) {
    const filePath = await bridge.saveFile(options);
    if (!filePath) {
      return;
    }
    await bridge.writeBytes(filePath, contents);
    return;
  }

  triggerDownload(options.defaultPath, new Blob([contents], { type: mimeType }));
}
