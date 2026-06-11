import { dag, Directory, object, func } from "@dagger.io/dagger"

@object()
// eslint-disable-next-line @typescript-eslint/no-unused-vars
class Ci {
  @func()
  async build(source: Directory): Promise<string> {
    const base = dag
      .container()
      .from("node:20-alpine")
      .withExec(["corepack", "enable"])
      .withExec(["corepack", "prepare", "pnpm@latest", "--activate"])
      .withDirectory("/app", source)
      .withWorkdir("/app")

    await base
      .withExec(["pnpm", "install"])
      .withExec(["pnpm", "prisma", "generate"])
      .withExec(["pnpm", "build"])
      .sync()

    return "Build completed"
  }

  @func()
  async lint(source: Directory): Promise<string> {
    await dag
      .container()
      .from("node:20-alpine")
      .withExec(["corepack", "enable"])
      .withExec(["corepack", "prepare", "pnpm@latest", "--activate"])
      .withDirectory("/app", source)
      .withWorkdir("/app")
      .withExec(["pnpm", "install"])
      .withExec(["pnpm", "lint"])
      .sync()

    return "Lint passed"
  }

  @func()
  async publish(source: Directory): Promise<string> {
    const base = dag
      .container()
      .from("node:20-alpine")
      .withExec(["corepack", "enable"])
      .withExec(["corepack", "prepare", "pnpm@latest", "--activate"])
      .withDirectory("/app", source)
      .withWorkdir("/app")

    await base
      .withExec(["pnpm", "install"])
      .withExec(["pnpm", "prisma", "generate"])
      .withExec(["pnpm", "build"])
      .sync()

    return "Docker image built"
  }
}
