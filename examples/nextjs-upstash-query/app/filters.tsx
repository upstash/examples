"use client"

import { useRouter } from "next/navigation"
import { input } from "./styles"

function useFilter(name: "project" | "author" | "status") {
    const router = useRouter()
    return (value: string) => router.push(value ? `/?${new URLSearchParams({ [name]: value })}` : "/")
}

export function FilterByStatus({ status }: { status?: string }) {
    const filter = useFilter("status")
    return (
        <select aria-label="Filter by status" value={status ?? ""} onChange={(e) => filter(e.target.value)} className={input}>
            <option value="">Any status</option>
            <option value="queued">Queued</option>
            <option value="building">Building</option>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
        </select>
    )
}

export function FilterByText({ name, defaultValue }: { name: "project" | "author"; defaultValue?: string }) {
    const filter = useFilter(name)
    return (
        <input
            aria-label={`Filter by ${name}`}
            placeholder={`Filter by ${name}`}
            defaultValue={defaultValue}
            onChange={(e) => filter(e.target.value)}
            className={input}
        />
    )
}
