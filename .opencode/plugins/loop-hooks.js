const pretool = "loop/hooks/pretool.sh"
const posttool = "loop/hooks/posttool.sh"

const writeTools = new Set(["apply_patch", "edit", "write"])
const guardedTools = new Set(["bash", ...writeTools])

const hookPayload = (tool, args, cwd) => ({
  cwd,
  tool_name: tool,
  tool_input: {
    command: args.command ?? args.patchText ?? "",
    file_path: args.filePath ?? args.file_path ?? "",
    patchText: args.patchText ?? "",
  },
})

const runHook = async (script, payload, cwd) => {
  const child = Bun.spawn({
    cmd: [script],
    cwd,
    stdin: new TextEncoder().encode(JSON.stringify(payload)),
    stdout: "pipe",
    stderr: "pipe",
  })
  const [exitCode, stdout, stderr] = await Promise.all([
    child.exited,
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
  ])
  return { exitCode, stdout: stdout.trim(), stderr: stderr.trim() }
}

const logWarning = async (client, message, extra) => {
  if (!message) return
  await client.app.log({
    body: { service: "loop-hooks", level: "warn", message, extra },
  })
}

export const LoopHooks = async ({ client, directory, worktree }) => {
  const cwd = worktree || directory

  return {
    "tool.execute.before": async (input, output) => {
      if (!guardedTools.has(input.tool)) return

      const result = await runHook(
        `${cwd}/${pretool}`,
        hookPayload(input.tool, output.args ?? {}, cwd),
        cwd,
      )
      if (result.exitCode !== 0) {
        throw new Error(result.stderr || result.stdout || "Loop pretool blocked the operation")
      }
    },
    "tool.execute.after": async (input, output) => {
      if (!writeTools.has(input.tool)) return

      const result = await runHook(
        `${cwd}/${posttool}`,
        hookPayload(input.tool, output.args ?? {}, cwd),
        cwd,
      )
      await logWarning(
        client,
        result.stdout || result.stderr,
        { phase: "posttool", tool: input.tool, exitCode: result.exitCode },
      )
    },
  }
}
