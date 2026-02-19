import { Badge, Input, Card, Empty } from "@/components";
import { useHistory } from "@/hooks";
import { MessageCircleIcon, Search } from "lucide-react";
import moment from "moment";

export const ChatsPanel = () => {
  const conversations = useHistory();

  // Group conversations by date
  const groupedConversations = conversations.conversations.reduce(
    (acc, doc) => {
      const dateKey = moment(doc.updatedAt).format("YYYY-MM-DD");
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(doc);
      return acc;
    },
    {} as Record<string, typeof conversations.conversations>
  );

  // Sort dates in descending order (most recent first)
  const sortedDates = Object.keys(groupedConversations).sort((a, b) =>
    moment(b).diff(moment(a))
  );

  return (
    <div className="space-y-4">
      {conversations.conversations.length === 0 ? (
        <Empty
          isLoading={conversations.isLoading}
          icon={MessageCircleIcon}
          title="No conversations found"
          description="Start a new conversation to get started"
        />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search conversations..."
              className="pl-9 focus-visible:ring-0 focus-visible:ring-offset-0"
              value={conversations.search}
              onChange={(e) => conversations.setSearch(e.target.value)}
            />
          </div>
          {sortedDates
            .filter((dateKey) =>
              conversations?.search?.length === 0
                ? true
                : groupedConversations?.[dateKey]?.some((doc) =>
                    doc?.title
                      .toLowerCase()
                      .includes(conversations?.search?.toLowerCase() || "")
                  )
            )
            .map((dateKey) => (
              <div key={dateKey} className="flex flex-col gap-3">
                <p className="text-xs text-muted-foreground select-none font-medium">
                  {moment(dateKey).format("ddd, MMM D")}
                </p>
                <div className="grid grid-cols-1 gap-3">
                  {groupedConversations[dateKey]
                    .filter((doc) =>
                      conversations?.search?.length === 0
                        ? true
                        : doc?.title
                            .toLowerCase()
                            .includes(conversations?.search?.toLowerCase() || "")
                    )
                    .map((doc) => (
                      <Card
                        key={doc.id}
                        className="shadow-none select-none p-4 gap-0 group relative transition-all !bg-black/5 dark:!bg-white/5 hover:!border-primary/50"
                      >
                        <div className="flex items-center justify-between">
                          <p className="line-clamp-1 text-sm mr-8">
                            {doc.title}
                          </p>
                          <div className="flex items-center gap-1">
                            <Badge variant="outline" className="text-xs">
                              {doc.messages.length} messages
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {moment(doc.updatedAt).format("hh:mm A")}
                            </Badge>
                          </div>
                        </div>
                      </Card>
                    ))}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
};

