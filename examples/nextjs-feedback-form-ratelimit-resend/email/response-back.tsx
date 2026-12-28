import { Body, Head, Html, Preview } from "react-email";

type ResponseBackEmailProps = {
  name: string;
};

export default function ResponseBackEmail({ name }: ResponseBackEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Thank you for the feedback</Preview>
      <Body>
        Hey {name}!
        <br />
        <br />
        Thank you for your feedback.
        <br />
        <br />
        <br />
        Upstash Team
        <br />
      </Body>
    </Html>
  );
}
