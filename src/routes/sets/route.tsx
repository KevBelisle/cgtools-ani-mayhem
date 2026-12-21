import { DisplayOptionProvider } from "@/components/ui/display-provider";
import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/sets")({
  component: RouteComponent,
});

// Set pages remember their display option separately from the card search
function RouteComponent() {
  return (
    <DisplayOptionProvider persistedStateKey="sets-display-option">
      <Outlet />
    </DisplayOptionProvider>
  );
}
