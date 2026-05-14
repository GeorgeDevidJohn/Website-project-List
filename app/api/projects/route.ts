import { NextResponse } from "next/server";

const TEAM_ID = "team_ZB1Y9OzXjMPAWqsHXA0xkCNf";

interface VercelProject {
  id: string;
  name: string;
  createdAt: number;
}

interface VercelDeployment {
  id: string;
  url: string;
  state: string;
  target: string;
  created: number;
  meta?: {
    githubCommitMessage?: string;
    githubRepo?: string;
  };
}

export async function GET() {
  const token = process.env.VERCEL_TOKEN;
  if (!token) return NextResponse.json({ error: "No token" }, { status: 500 });

  const headers = { Authorization: `Bearer ${token}` };

  const projRes = await fetch(
    `https://api.vercel.com/v9/projects?teamId=${TEAM_ID}&limit=50`,
    { headers, next: { revalidate: 300 } }
  );
  const projData = await projRes.json();
  const projects: VercelProject[] = projData.projects || [];

  const enriched = await Promise.all(
    projects.map(async (p: VercelProject) => {
      const deplRes = await fetch(
        `https://api.vercel.com/v6/deployments?projectId=${p.id}&teamId=${TEAM_ID}&limit=3&target=production`,
        { headers, next: { revalidate: 300 } }
      );
      const deplData = await deplRes.json();
      const deployments: VercelDeployment[] = deplData.deployments || [];
      const latest = deployments.find((d: VercelDeployment) => d.state === "READY");

      return {
        id: p.id,
        name: p.name,
        createdAt: p.createdAt,
        url: latest ? `https://${latest.url}` : null,
        state: latest?.state || "NO_DEPLOYMENT",
        commitMessage: latest?.meta?.githubCommitMessage || null,
        repo: latest?.meta?.githubRepo || null,
      };
    })
  );

  enriched.sort((a, b) => b.createdAt - a.createdAt);

  return NextResponse.json({ projects: enriched });
}
