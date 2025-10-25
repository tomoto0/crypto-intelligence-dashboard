import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE } from "@/const";

/**
 * Crypto Intelligence Dashboard - Main Page
 * Displays cryptocurrency market data and analysis
 */
export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {APP_LOGO && <img src={APP_LOGO} alt="Logo" className="w-8 h-8" />}
              <h1 className="text-2xl font-bold">{APP_TITLE}</h1>
            </div>
            <Button variant="outline">Sign In</Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* BTC Card */}
          <Card>
            <CardHeader>
              <CardTitle>Bitcoin (BTC)</CardTitle>
              <CardDescription>Price: $45,000</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground">
                <p>24h Change: +2.5%</p>
                <p>Market Cap: $900B</p>
              </div>
            </CardContent>
          </Card>

          {/* ETH Card */}
          <Card>
            <CardHeader>
              <CardTitle>Ethereum (ETH)</CardTitle>
              <CardDescription>Price: $2,500</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground">
                <p>24h Change: +1.8%</p>
                <p>Market Cap: $300B</p>
              </div>
            </CardContent>
          </Card>

          {/* Market Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Market Overview</CardTitle>
              <CardDescription>Global Metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground">
                <p>Total Market Cap: $1.2T</p>
                <p>24h Volume: $50B</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Technical Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Real-time technical indicators including RSI, Moving Averages, and Volatility analysis.
              </p>
              <Button variant="default" className="w-full">View Analysis</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Latest News</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Stay updated with the latest cryptocurrency news and market insights.
              </p>
              <Button variant="default" className="w-full">Read News</Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
