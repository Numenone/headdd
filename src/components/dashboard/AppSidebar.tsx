import { Bot } from "lucide-react";
import { agents } from "@/data/agents";
import { useAgent } from "@/contexts/AgentContext";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarHeader,
  SidebarFooter,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

export function AppSidebar() {
  const { selectedAgent, setSelectedAgent } = useAgent();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground font-bold text-sm">
            LZ
          </div>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="font-bold text-sm text-sidebar-primary-foreground">Limpeza com Zelo</span>
            <span className="text-xs text-sidebar-foreground/60">CRM de IAgentes</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent>
        <ScrollArea className="flex-1">
          <SidebarGroup>
            <SidebarGroupLabel>IAGentes</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {agents.map((agent) => (
                  <SidebarMenuItem key={agent.id}>
                    <SidebarMenuButton
                      isActive={selectedAgent.id === agent.id}
                      onClick={() => setSelectedAgent(agent)}
                      tooltip={agent.name}
                      className="h-auto py-2"
                    >
                      <Avatar className="h-8 w-8 shrink-0 border-2 border-transparent" style={selectedAgent.id === agent.id ? { borderColor: agent.color } : {}}>
                        <AvatarImage src={agent.photo} alt={agent.name} className="object-cover" />
                        <AvatarFallback
                          className="text-[10px] font-bold text-white"
                          style={{ backgroundColor: agent.color }}
                        >
                          {agent.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-medium truncate">{agent.name}</span>
                        <span className="text-[11px] text-sidebar-foreground/50 truncate">{agent.role}</span>
                      </div>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </ScrollArea>
      </SidebarContent>

      <SidebarFooter className="p-4 group-data-[collapsible=icon]:p-2">
        <div className="flex items-center gap-2 text-xs text-sidebar-foreground/40 group-data-[collapsible=icon]:justify-center">
          <Bot className="h-4 w-4 shrink-0" />
          <span className="group-data-[collapsible=icon]:hidden">v1.0 — API HeadOffice</span>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
