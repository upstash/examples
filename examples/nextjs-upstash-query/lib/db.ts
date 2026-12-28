import { Redis } from "@upstash/redis";
import { Query } from "@upstash/query";

const query = new Query({
    redis: Redis.fromEnv({ automaticDeserialization: false })
})

export const status = ["queued", "building", "success", "failed"] as const
export type Status = typeof status[number]
export type Deployment = {
    id: string;
    project: string;
    status: Status
    author: string;
    gitCommit: string;
}
export const allDeployments = query.createCollection<Deployment>("deployments")

export const deploymentsByProject = allDeployments.createIndex({ name: "by_project", terms: ["project"] })
export const deploymentsByAuthor = allDeployments.createIndex({ name: "by_author", terms: ["author"] })
export const deploymentsByStatus = allDeployments.createIndex({ name: "by_status", terms: ["status"] })

// An index can also cover several terms
export const deploymentsByGitCommitAndProject = allDeployments.createIndex({ name: "by_commit_and_project", terms: ["gitCommit", "project"] })
