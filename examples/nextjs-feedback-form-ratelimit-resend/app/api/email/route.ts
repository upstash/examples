import ResponseBackEmail from "@/email/response-back";
import { rateLimit } from "@/lib/rate-limit";
import { NextRequest, NextResponse } from "next/server";
import React from "react";
import { Resend } from "resend";

export async function POST(req: NextRequest) {
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const body = await req.json();
    const { email, message, name, number } = body;

    if (!email) {
      return new NextResponse("Email is required", { status: 400 });
    }
    if (!message) {
      return new NextResponse("Message is required", { status: 400 });
    }
    if (!name) {
      return new NextResponse("Name is required", { status: 400 });
    }
    if (!number) {
      return new NextResponse("Number is required", { status: 400 });
    }
    // Vercel overwrites this header. If you host the app elsewhere, a client can send any value, unless your reverse proxy sets it.
    const id = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "anonymous";
    const { success } = await rateLimit(id);
    if (!success) {
      return new NextResponse("Rate limit exceeded", { status: 429 });
    }

    // Uncomment this to send the form content to your own email
    // (import FeedbackFormEmail from "@/email/create-email-from-form")
    // Because this is a public demo, we don't want to receive a lot of spam :D
    //
    // await resend.emails.send({
    //   from: "Contact Form <onboarding@resend.dev>",
    //   to: "YOUR_EMAIL_WITH_WHICH_YOU_HAVE_CREATED_THE_ACCOUNT_IN_RESEND[If you are using the free plan and do not have verified domain]",
    //   subject: `${name} send you this message.`,
    //   replyTo: email,
    //   react: React.createElement(FeedbackFormEmail, {
    //     message: message,
    //     email: email,
    //     name: name,
    //     number: number,
    //   }),
    // });

    // Without a verified domain, Resend only delivers mail from onboarding@resend.dev to your own address
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM || "Upstash Team <onboarding@resend.dev>",
      to: `${email}`,
      subject: "Submission Confirmation From Upstash Team",
      react: React.createElement(ResponseBackEmail, {
        name: name,
      }),
    });
    if (error) {
      console.error(error);
      return new NextResponse("Failed to send the email", { status: 502 });
    }
    return NextResponse.json("SUBMITTED");
  } catch (error) {
    console.error(error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
