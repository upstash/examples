import redis, { databaseName } from "@/lib/redis";
import { NextResponse } from "next/server";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await req.json();
    const { todo, status } = body;
    if (!todo) {
      return new NextResponse("Todo content is required", { status: 400 });
    }
    const { id: key } = await params;
    const newValue = JSON.stringify({ todo, status });
    await redis.hset(databaseName, { [key]: newValue });
    return NextResponse.json({ message: "Updated" });
  } catch (error) {
    console.error(error);
    return new NextResponse("Internal error", { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await redis.hdel(databaseName, id);

    return NextResponse.json({ message: "Deleted" });
  } catch (error) {
    console.error(error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
