import { Glyph } from "./Glyph";
export function PwaGuide({ status }: { status: { online: boolean; cacheState: string; updateReady: boolean; standalone: boolean } }) {
  return <details className="pwa-guide">
    <summary><Glyph name="install" />{status.standalone ? "Your pocket guide" : "Add to Home Screen"}<Glyph name="down" /></summary>
    <div className="pwa-instructions">
      {!status.standalone && <><p>On iPhone, open this guide in Safari:</p><ol><li>Open the Share menu <Glyph name="share" />.</li><li>Choose <strong>Add to Home Screen</strong>.</li><li>Keep <strong>Open as Web App</strong> on if shown, then tap <strong>Add</strong>.</li></ol><p>On other devices, use your browser’s Install app or Add to Home Screen menu.</p></>}
      <p>{status.cacheState === "development" ? "Local development preview. Offline caching is enabled in the production build." : status.cacheState === "ready" ? "The interface is saved on this device. Maps and illustrations are saved as you explore; unvisited areas may need a connection." : status.cacheState === "preparing" ? "Saving the interface for your next visit…" : "Offline saving is unavailable. You can still browse while connected."}</p>
      <p>Favourites and trips stay on this device. A Home Screen app may use separate storage from your browser. Amap and Baidu need a connection.</p>
      {!status.online && <p role="status">You’re offline. Previously saved resources remain available; some map details may be missing.</p>}
      {status.updateReady && <p role="status">An update is ready. Close all AlaDouDou tabs and the Home Screen app, then reopen to update.</p>}
    </div>
  </details>;
}
