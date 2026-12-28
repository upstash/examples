import { Status, allDeployments, deploymentsByAuthor, deploymentsByProject, deploymentsByStatus } from "@/lib/db"
import { removeDeployment } from "./action"
import { CreateDeployment } from "./create-deployment"
import { FilterByStatus, FilterByText } from "./filters"
import { smallButton } from "./styles"

type Props = {
  searchParams: Promise<{
    project?: string
    author?: string
    status?: Status
  }>
}

async function getDeployments({ project, author, status }: Awaited<Props["searchParams"]>) {
  if (status) return deploymentsByStatus.match({ status })
  if (project) return deploymentsByProject.match({ project })
  if (author) return deploymentsByAuthor.match({ author })
  return allDeployments.list()
}

export default async function Page(props: Props) {
  const searchParams = await props.searchParams
  const deployments = await getDeployments(searchParams)

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-12">
      <header>
        <h1 className="text-2xl font-semibold">Deployments</h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Data in Upstash Redis, filtered with the secondary indexes of @upstash/query.
        </p>
      </header>

      <CreateDeployment />

      <div className="grid gap-3 sm:grid-cols-3">
        <FilterByText name="project" defaultValue={searchParams.project} />
        <FilterByText name="author" defaultValue={searchParams.author} />
        <FilterByStatus status={searchParams.status} />
      </div>

      <div className="overflow-x-auto rounded-md border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
        <table className="w-full text-left text-sm">
          <thead className="text-neutral-600 dark:text-neutral-400">
            <tr>
              {["ID", "Project", "Author", "Status", "Commit", ""].map((title) => (
                <th key={title} className="px-4 py-2 font-medium">{title}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {deployments.map(({ data }) => (
              <tr key={data.id} className="border-t border-neutral-200 dark:border-neutral-800">
                <td className="px-4 py-2 font-mono text-xs">{data.id}</td>
                <td className="px-4 py-2">{data.project}</td>
                <td className="px-4 py-2">{data.author}</td>
                <td className="px-4 py-2">{data.status}</td>
                <td className="px-4 py-2 font-mono text-xs">{data.gitCommit}</td>
                <td className="px-4 py-2 text-right">
                  <form action={removeDeployment}>
                    <input type="hidden" name="deploymentId" value={data.id} />
                    <button className={smallButton}>Delete</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {deployments.length === 0 && (
          <p className="border-t border-neutral-200 px-4 py-6 text-center text-sm text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
            No deployments found.
          </p>
        )}
      </div>
    </main>
  )
}
