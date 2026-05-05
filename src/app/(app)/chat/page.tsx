import { ChatInterface } from "@/components/chat/ChatInterface";

export default function ChatPage() {
  return (
    <div
      className="-m-4 lg:-m-6 flex flex-col"
      style={{ height: "calc(100vh - 4rem)" }}
    >
      <div className="px-4 lg:px-6 py-4 shrink-0 border-b border-border/30">
        <h1 className="text-2xl font-bold tracking-tight">AI Tutor</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Chat with your personal Japanese sensei — powered by Claude
        </p>
      </div>
      <div className="flex-1 min-h-0">
        <ChatInterface />
      </div>
    </div>
  );
}
