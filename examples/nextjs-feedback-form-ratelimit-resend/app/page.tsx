import { FeedbackForm } from "@/components/feedback-form";
import { ModeToggle } from "@/components/mode-toggle";

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Feedback Form</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Sends the message with Resend. Upstash Redis limits how often each visitor can send one.
          </p>
        </div>
        <ModeToggle />
      </div>
      <FeedbackForm />
    </main>
  );
}
