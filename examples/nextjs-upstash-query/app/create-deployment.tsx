"use client"
import { useFormStatus } from "react-dom"
import { createDeployment } from "./action"
import { button, input } from "./styles"

function SubmitButton() {
    const { pending } = useFormStatus()
    return <button type="submit" disabled={pending} className={button}>{pending ? "Creating..." : "Create"}</button>
}

export function CreateDeployment() {
    return (
        <form action={createDeployment} className="flex flex-col gap-3 sm:flex-row">
            <input name="project" aria-label="Project" placeholder="Project" required className={input} />
            <input name="author" aria-label="Author" placeholder="Author" required className={input} />
            <SubmitButton />
        </form>
    )
}
