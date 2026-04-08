import { PNG } from 'pngjs/browser';
import { saveBytesFile, saveTextFile } from '@/platform/desktop';
import type { DemDataset, ViewshedResult } from '@/types';

export async function exportScreenshot(dataUrl: string): Promise<void> {
  const blob = await (await fetch(dataUrl)).arrayBuffer();
  await saveBytesFile({
    title: 'Export Screenshot',
    defaultPath: 'sightline-screenshot.png',
    filters: [{ name: 'PNG Image', extensions: ['png'] }],
  }, blob, 'image/png');
}

export async function exportViewshedMask(dem: DemDataset, result: ViewshedResult): Promise<void> {
  await saveTextFile({
    title: 'Export Visible Mask',
    defaultPath: `viewshed-${result.observerId}.json`,
    filters: [{ name: 'JSON', extensions: ['json'] }],
  }, JSON.stringify(
    {
      observerId: result.observerId,
      width: result.width,
      height: result.height,
      boundsLonLat: dem.metadata.boundsLonLat,
      resolution: {
        x: dem.metadata.resolutionX,
        y: dem.metadata.resolutionY,
      },
      visibleMask: Array.from(result.visibleMask),
      hiddenMask: Array.from(result.hiddenMask),
      stats: result.stats,
    },
    null,
    2,
  ));
}

export async function exportViewshedMaskAsPng(result: ViewshedResult): Promise<void> {
  const png = new PNG({ width: result.width, height: result.height });
  for (let i = 0; i < result.visibleMask.length; i += 1) {
    const offset = i * 4;
    if (result.visibleMask[i]) {
      png.data[offset] = 42;
      png.data[offset + 1] = 181;
      png.data[offset + 2] = 80;
      png.data[offset + 3] = 255;
    } else if (result.hiddenMask[i]) {
      png.data[offset] = 204;
      png.data[offset + 1] = 59;
      png.data[offset + 2] = 59;
      png.data[offset + 3] = 255;
    }
  }

  const bytes = PNG.sync.write(png);
  const output = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(output).set(bytes);
  await saveBytesFile({
    title: 'Export Viewshed Overlay',
    defaultPath: `viewshed-${result.observerId}.png`,
    filters: [{ name: 'PNG Image', extensions: ['png'] }],
  }, output, 'image/png');
}
