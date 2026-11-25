export type DeployInput = {
  slug: string;
  repo?: string;
  image?: string;
  branch: string;
  port: number;
  dockerfile: string;
};
export interface DeployProvider {
  deploy(
    input: DeployInput,
  ): Promise<{ status: string; uuid?: string; url?: string }>;
  status(uuid: string): Promise<string>;
}
export class ManualProvider implements DeployProvider {
  async deploy() {
    return { status: "pending_manual" };
  }
  async status() {
    return "pending_manual";
  }
}
export class CoolifyProvider implements DeployProvider {
  async request(path: string, body?: unknown) {
    const r = await fetch(`${process.env.COOLIFY_API_URL}/api/v1${path}`, {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: `Bearer ${process.env.COOLIFY_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) throw new Error("Coolify request failed");
    return r.json();
  }
  async deploy(i: DeployInput) {
    const domain = new URL(
      `https://${i.slug}.${process.env.HOSTED_APPS_DOMAIN}`,
    ).origin;
    const data = await this.request(
      i.image ? "/applications/dockerimage" : "/applications/public",
      {
        server_uuid: process.env.COOLIFY_SERVER_UUID,
        project_uuid: process.env.COOLIFY_PROJECT_UUID,
        environment_name: process.env.COOLIFY_ENVIRONMENT_NAME || "production",
        name: i.slug,
        instant_deploy: true,
        domains: domain,
        ports_exposes: String(i.port),
        ...(i.image
          ? { docker_registry_image_name: i.image }
          : {
              git_repository: i.repo,
              git_branch: i.branch,
              build_pack: "dockerfile",
              dockerfile_location: i.dockerfile,
            }),
      },
    );
    return { status: "queued", uuid: data.uuid, url: domain };
  }
  async status(id: string) {
    const d = await this.request(`/applications/${encodeURIComponent(id)}`);
    return String(d.status).includes("running")
      ? "running"
      : String(d.status).includes("failed")
        ? "failed"
        : "building";
  }
}
export function deployProvider(): DeployProvider {
  return [
    "COOLIFY_API_URL",
    "COOLIFY_API_TOKEN",
    "COOLIFY_SERVER_UUID",
    "COOLIFY_PROJECT_UUID",
    "HOSTED_APPS_DOMAIN",
  ].every((k) => process.env[k])
    ? new CoolifyProvider()
    : new ManualProvider();
}
