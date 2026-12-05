// rebuild-and-serve loop, restarted by `node --watch-path` on source changes
import { buildSite } from "./build.mjs";
import { serve } from "./serve.mjs";

const [siteDir] = process.argv.slice(2);
const outDir = await buildSite(siteDir);
await serve(outDir, Number(process.env.PORT || 3000));
