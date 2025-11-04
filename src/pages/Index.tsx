import { ChatInterface } from "@/components/ChatInterface";
import { Coffee } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/30">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
                <Coffee className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground">PV Coffee Technician</h1>
                <p className="text-sm text-muted-foreground">AI Service Assistant</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-foreground">Mon-Fri: 6am-5pm</p>
              <a
                href="https://www.pvcoffeetechnician.com.au/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-accent hover:underline"
              >
                pvcoffeetechnician.com.au
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="h-[calc(100vh-80px)]">
        <ChatInterface />
      </main>
    </div>
  );
};

export default Index;