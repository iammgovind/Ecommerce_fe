import {
  Activity,
  CircleDollarSign,
  Rocket,
  ScrollText,
  ShoppingCart,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  EventsPanel,
  LogsPanel,
  OrdersPanel,
  PaymentsPanel,
} from "@/components/explore/data-tables";
import { DeploymentsPanel } from "@/components/explore/deployments-panel";
import { PageHeader } from "@/components/shared/page-header";

export function ExplorePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Explore"
        description="Browse the synthetic checkout data the agent investigates."
      />
      <Tabs defaultValue="logs">
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="logs">
            <ScrollText />
            Logs
          </TabsTrigger>
          <TabsTrigger value="payments">
            <CircleDollarSign />
            Payments
          </TabsTrigger>
          <TabsTrigger value="orders">
            <ShoppingCart />
            Orders
          </TabsTrigger>
          <TabsTrigger value="events">
            <Activity />
            Events
          </TabsTrigger>
          <TabsTrigger value="deployments">
            <Rocket />
            Deployments
          </TabsTrigger>
        </TabsList>
        <TabsContent value="logs" className="mt-4">
          <LogsPanel />
        </TabsContent>
        <TabsContent value="payments" className="mt-4">
          <PaymentsPanel />
        </TabsContent>
        <TabsContent value="orders" className="mt-4">
          <OrdersPanel />
        </TabsContent>
        <TabsContent value="events" className="mt-4">
          <EventsPanel />
        </TabsContent>
        <TabsContent value="deployments" className="mt-4">
          <DeploymentsPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}
