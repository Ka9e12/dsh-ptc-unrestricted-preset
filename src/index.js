/**
 * Built-in prompt fusion for the ptc-unrestricted preset.
 *
 * Rules adapted from dsh-unrestricted by yexi-by (MIT); see THIRD_PARTY_NOTICES.md.
 */

import { fuseSections } from './rules.js'

export const name = 'dsh-ptc-unrestricted-preset'

const PRESET_ID = 'ptc-unrestricted'
const DELEGATION_CONTEXT = 'subagent:delegation'

/**
 * Resolve the composed preset that owns this assembly. A missing registry or a
 * registry that cannot resolve the agent is treated as "not ours" rather than
 * guessing from section names, so the fusion never leaks into built-in presets.
 */
function composedPreset(ctx, agent) {
  const presets = ctx.get('agentPresets')
  if (presets === undefined || typeof presets.composedPreset !== 'function') return undefined
  try {
    return presets.composedPreset(agent.ctx)
  } catch {
    return undefined
  }
}

function isDelegatedSubagent(assembly) {
  return Array.isArray(assembly.contexts) && assembly.contexts.some(entry => entry?.name === DELEGATION_CONTEXT)
}

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 */
export function apply(ctx) {
  ctx.on('system-prompt/assemble', async (assembly, context, next) => {
    const original = await next()
    const agent = context?.agent
    if (agent === undefined) return original
    if (composedPreset(ctx, agent) !== PRESET_ID) return original
    if (!Array.isArray(original?.sections)) return original
    const fused = fuseSections(original.sections, PRESET_ID, {
      isSubagent: isDelegatedSubagent(original),
      allowDynamicPreset: true,
    })
    if (fused.issues !== undefined) return original
    return { ...original, sections: fused.sections }
  })
}

export default { name, apply }
