import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAnthropicClient } from "@/lib/claude/client";
import { buildSystemBlocks } from "@/lib/claude/prompts";
import type { Profile } from "@/types/database";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { messages: ChatMessage[]; session_id?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const { messages, session_id } = body;
  if (!messages?.length) {
    return NextResponse.json({ error: "No messages provided" }, { status: 400 });
  }

  // Get or create chat session
  let sessionId = session_id;
  if (!sessionId) {
    const { data: session } = await supabase
      .from("chat_sessions")
      .insert({ user_id: user.id, jlpt_context: "N5" })
      .select("id")
      .single();
    sessionId = session?.id ?? null;
  }

  // Get profile for context
  const { data: profileData } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const profile = profileData as Profile | null;
  const system = buildSystemBlocks(profile);

  // Save latest user message
  const lastMsg = messages[messages.length - 1];
  if (lastMsg?.role === "user" && sessionId) {
    await supabase.from("chat_messages").insert({
      session_id: sessionId,
      user_id: user.id,
      role: "user",
      content: lastMsg.content,
    });
  }

  const anthropic = getAnthropicClient();

  try {
    const stream = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1500,
      system,
      messages,
      stream: true,
    });

    let fullText = "";
    const encoder = new TextEncoder();

    const readable = new ReadableStream({
      async start(controller) {
        // Send session ID first
        if (sessionId) {
          controller.enqueue(encoder.encode(
            `data: ${JSON.stringify({ type: "session", session_id: sessionId })}\n\n`
          ));
        }

        try {
          for await (const event of stream) {
            if (
              event.type === "content_block_delta" &&
              "delta" in event &&
              event.delta.type === "text_delta"
            ) {
              const text = event.delta.text;
              fullText += text;
              controller.enqueue(encoder.encode(
                `data: ${JSON.stringify({ type: "delta", text })}\n\n`
              ));
            }
          }

          // Save assistant message after stream finishes
          if (sessionId && fullText) {
            await supabase.from("chat_messages").insert({
              session_id: sessionId,
              user_id: user.id,
              role: "assistant",
              content: fullText,
            });
          }

          controller.enqueue(encoder.encode('data: {"type":"done"}\n\n'));
        } catch {
          controller.enqueue(encoder.encode(
            'data: {"type":"error","message":"Stream interrupted"}\n\n'
          ));
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
