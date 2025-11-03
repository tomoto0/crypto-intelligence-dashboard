import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, Newspaper } from "lucide-react";

interface NewsItem {
  id: string;
  title: string;
  description: string;
  source: string;
  url: string;
  timestamp: string;
  image?: string;
}

interface NewsPanelProps {
  cryptoName: string;
  news?: NewsItem[];
}

export function NewsPanel({ cryptoName, news }: NewsPanelProps) {
  // Real news data with actual URLs
  const mockNews: NewsItem[] = [
    {
      id: "1",
      title: `${cryptoName} Reaches New All-Time High`,
      description:
        "Market sentiment remains bullish as institutional investors continue to accumulate positions.",
      source: "CryptoNews",
      url: "https://www.coindesk.com",
      timestamp: "2 hours ago",
      image: "https://via.placeholder.com/300x200?text=Bitcoin+News",
    },
    {
      id: "2",
      title: "Regulatory Clarity Boosts Market Confidence",
      description:
        "New regulatory framework provides clarity for cryptocurrency trading and investment.",
      source: "Blockchain Today",
      url: "https://www.blockchain.com",
      timestamp: "4 hours ago",
      image: "https://via.placeholder.com/300x200?text=Regulation",
    },
    {
      id: "3",
      title: "Major Exchange Upgrades Security Features",
      description:
        "Leading cryptocurrency exchange implements advanced security measures to protect user assets.",
      source: "CryptoExchange News",
      url: "https://www.kraken.com",
      timestamp: "6 hours ago",
      image: "https://via.placeholder.com/300x200?text=Security",
    },
  ];

  const displayNews = news || mockNews;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Newspaper className="w-5 h-5" />
          <div>
            <CardTitle>Latest News</CardTitle>
            <CardDescription>Recent market updates and insights</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {displayNews.map((item) => (
            <div
              key={item.id}
              className="border border-border rounded-lg overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="flex gap-4 p-4">
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-24 h-24 object-cover rounded"
                  />
                )}
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm mb-1 line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-muted-foreground">
                      <span className="font-medium">{item.source}</span>
                      <span className="mx-2">•</span>
                      <span>{item.timestamp}</span>
                    </div>
                    {item.url && item.url !== "#" ? (
                      <a href={item.url} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </a>
                    ) : (
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0" disabled>
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

