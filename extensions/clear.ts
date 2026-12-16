/**
 * /clear — start a fresh session (like /new) but keep the current model and
 * thinking level.
 *
 * Why this shape:
 * - ctx.newSession() replaces the runtime; the old `pi`/`ctx` are stale after
 *   it returns, and the replacement-session ctx has no setModel/setThinkingLevel.
 * - New sessions pick their model/thinking from CLI args or configured
 *   defaults, not from what was selected in the outgoing session.
 * - So we capture the current selection as plain data before the switch, stash
 *   it in module state (the jiti module cache survives session replacement —
 *   only /reload or a cwd change clears it), and re-apply it from the new
 *   instance's session_start handler.
 */
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import type { ThinkingLevel } from "@earendil-works/pi-agent-core";

let pendingRestore: { provider?: string; modelId?: string; thinkingLevel?: ThinkingLevel } | undefined;

export default function (pi: ExtensionAPI) {
  pi.on("session_start", async (event, ctx) => {
    if (event.reason !== "new" || !pendingRestore) return;
    const restore = pendingRestore;
    pendingRestore = undefined;

    if (restore.provider && restore.modelId) {
      const model = ctx.modelRegistry.find(restore.provider, restore.modelId);
      if (!model) {
        ctx.ui.notify(`Model ${restore.provider}/${restore.modelId} no longer available`, "warning");
        return;
      }
      if (!(await pi.setModel(model))) {
        ctx.ui.notify("Could not restore model (auth missing?)", "warning");
        return;
      }
    }
    if (restore.thinkingLevel) {
      pi.setThinkingLevel(restore.thinkingLevel);
    }
  });

  pi.registerCommand("clear", {
    description: "Clear conversation context, keeping the current model and thinking level",
    handler: async (_args, ctx) => {
      const model = ctx.model;
      pendingRestore = {
        provider: model?.provider,
        modelId: model?.id,
        thinkingLevel: pi.getThinkingLevel(),
      };

      const result = await ctx.newSession();
      if (result.cancelled) {
        pendingRestore = undefined;
      }
    },
  });
}
