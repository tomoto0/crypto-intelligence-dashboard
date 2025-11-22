# Crypto Intelligence Dashboard

A comprehensive full-stack cryptocurrency intelligence platform providing real-time market data visualization, technical analysis, AI-powered insights, and the latest cryptocurrency news. Built with React, TypeScript, Express, and tRPC for type-safe API communication.

## Live Demo

**Deployed Application:** [https://cryptodash-dwp8ygpe.manus.space](https://cryptodash-dwp8ygpe.manus.space)

## Features

### Core Functionality

- **Real-Time Price Tracking**: Live Bitcoin and Ethereum price data with 24-hour change percentages and market capitalization
- **Multi-Period Price Charts**: Interactive candlestick charts with selectable time periods (1 Day, 1 Week, 1 Month)
- **Moving Averages**: 7-period (MA7) and 25-period (MA25) moving averages overlaid on price charts
- **Technical Analysis Indicators**:
  - Relative Strength Index (RSI) for momentum analysis
  - Moving Average Convergence Divergence (MACD) for trend identification
  - Bollinger Bands for volatility assessment
  - Volatility metrics for market risk evaluation

### AI-Powered Analysis

- **Intelligent Trading Signals**: Automated BUY, SELL, and HOLD recommendations based on technical indicators
- **Market Analysis**: AI-generated insights on market conditions, trends, and momentum
- **Signal Confidence Scoring**: Strength indicators (0-100) for each trading signal
- **Contextual Recommendations**: Actionable trading advice based on current market conditions

### Market Intelligence

- **Latest Cryptocurrency News**: Real-time news feed from CoinGecko API with article images and timestamps
- **Market Conditions Dashboard**: Trend and momentum indicators for quick market assessment
- **Trading Activity Monitoring**: 24-hour trading volume tracking

### User Experience

- **Dark Mode / Light Mode**: Theme toggle for comfortable viewing in any lighting condition
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Intuitive Navigation**: Tab-based switching between Bitcoin and Ethereum analysis
- **Real-Time Updates**: Data refreshes every 5 minutes to maintain current market information

## Technology Stack

### Frontend

| Technology | Purpose |
|-----------|---------|
| React 19 | UI framework |
| TypeScript | Type-safe JavaScript |
| Vite | Build tool and dev server |
| Tailwind CSS 4 | Styling and responsive design |
| Recharts | Interactive candlestick charts and visualizations |
| shadcn/ui | Reusable UI components |
| Lucide React | Icon library |
| tRPC | Type-safe API client |
| React Query | Server state management |

### Backend

| Technology | Purpose |
|-----------|---------|
| Express.js | HTTP server framework |
| tRPC 11 | Type-safe RPC framework |
| TypeScript | Type-safe backend code |
| Drizzle ORM | Database abstraction layer |
| MySQL/TiDB | Database (via Manus platform) |

### External APIs

| API | Purpose |
|-----|---------|
| CoinGecko API | Real-time cryptocurrency data, OHLC charts, news |
| Manus Built-in APIs | LLM for AI analysis, authentication, notifications |

## Project Structure

```
crypto-intelligence-dashboard/
├── client/                      # Frontend React application
│   ├── src/
│   │   ├── pages/              # Page components
│   │   │   └── Home.tsx        # Main dashboard page
│   │   ├── components/         # Reusable UI components
│   │   │   ├── CandleChart.tsx # Candlestick chart component
│   │   │   ├── TechnicalAnalysisPanel.tsx
│   │   │   ├── AIAnalysisPanel.tsx
│   │   │   ├── NewsPanel.tsx
│   │   │   └── ThemeToggle.tsx
│   │   ├── services/           # Business logic
│   │   │   └── technicalIndicators.ts
│   │   ├── lib/
│   │   │   └── trpc.ts         # tRPC client setup
│   │   ├── contexts/           # React contexts
│   │   │   └── ThemeContext.tsx
│   │   ├── const.ts            # Application constants
│   │   └── index.css           # Global styles
│   ├── index.html              # HTML entry point
│   └── public/                 # Static assets
├── server/                      # Backend Express application
│   ├── routers.ts              # tRPC procedure definitions
│   ├── db.ts                   # Database query helpers
│   ├── storage.ts              # S3 storage helpers
│   └── _core/                  # Framework core
│       ├── index.ts            # Express server setup
│       ├── context.ts          # tRPC context
│       ├── trpc.ts             # tRPC setup
│       ├── auth.ts             # Authentication
│       ├── env.ts              # Environment variables
│       ├── llm.ts              # LLM integration
│       ├── notification.ts     # Notification system
│       └── voiceTranscription.ts
├── drizzle/                    # Database schema and migrations
│   └── schema.ts               # Drizzle ORM schema
├── shared/                     # Shared types and constants
├── package.json                # Dependencies
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite configuration
└── drizzle.config.ts           # Drizzle configuration
```

## Architecture

### System Design

The application follows a **type-safe full-stack architecture** with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React + Vite)                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Pages (Home.tsx)                                    │   │
│  │  ├─ Price Cards                                      │   │
│  │  ├─ CandleChart (Recharts)                          　　│   │
│  │  ├─ TechnicalAnalysisPanel                          　　│   │
│  │  ├─ AIAnalysisPanel                                 　　│   │
│  │  └─ NewsPanel                                        │   │
│  └──────────────────────────────────────────────────────┘   │
│                         │                                   │
│                    tRPC Client                              │
│                         │                                   │
└─────────────────────────┼───────────────────────────────────┘
                          │
         ┌────────────────┼────────────────┐
         │                │                │
    ┌────▼─────┐  ┌───────▼─────┐  ┌───────▼──┐
    │ Crypto   │  │ Technical   │  │ News     │
    │ Data     │  │ Indicators  │  │ Feed     │
    │ Router   │  │ Router      │  │ Router   │
    └────┬─────┘  └───────┬─────┘  └───────┬──┘
         │                │                │
┌────────┴────────────────┴────────────────┴───────────┐
│              Backend (Express + tRPC)                │
│  ┌────────────────────────────────────────────────┐  │
│  │  tRPC Procedures (server/routers.ts)        　　  │  │
│  │  ├─ crypto.getCryptoData()                    　　│  │
│  │  ├─ crypto.getOHLCData()                    　　  │  │
│  │  ├─ news.getLatestNews()                     　　 │  │
│  │  └─ auth.* (authentication)                 　　　　 │  │
│  └────────────────────────────────────────────────┘  │
│                         │                            │
│  ┌────────────────────────────────────────────────┐  │
│  │  External API Integration                      │  │
│  │  ├─ CoinGecko API (crypto data, news)       　　  │  │
│  │  ├─ Manus LLM (AI analysis)                  　　 │  │
│  │  └─ 5-minute caching layer                  　　  │  │
│  └────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────┘
```

### Data Flow

1. **User Interface**: React components render real-time data and user interactions
2. **tRPC Client**: Type-safe API calls to backend procedures
3. **Backend Processing**: Express server processes requests, validates data, and integrates with external APIs
4. **API Integration**: CoinGecko API provides cryptocurrency data with 5-minute caching
5. **AI Analysis**: Manus LLM generates trading signals and market insights
6. **Response**: Data flows back to frontend with full type safety

## Getting Started

### Prerequisites

- Node.js 18+ and pnpm
- MySQL or TiDB database
- CoinGecko API access (free tier available)
- Manus platform account (for deployment)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/tomoto0/crypto-intelligence-dashboard.git
   cd crypto-intelligence-dashboard
   ```

2. **Install dependencies**:
   ```bash
   pnpm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```
   Configure the following variables:
   - `DATABASE_URL`: MySQL/TiDB connection string
   - `JWT_SECRET`: Session cookie signing secret
   - `VITE_APP_ID`: Manus OAuth application ID
   - `OAUTH_SERVER_URL`: Manus OAuth backend URL
   - `VITE_OAUTH_PORTAL_URL`: Manus login portal URL

4. **Initialize the database**:
   ```bash
   pnpm db:push
   ```

5. **Start the development server**:
   ```bash
   pnpm dev
   ```

The application will be available at `http://localhost:3000`

## Deployment to Manus Server

### Prerequisites

- Manus account with webdev project capabilities
- Git repository (this repository)
- Personal access token for GitHub

### Deployment Steps

1. **Create a new Manus webdev project**:
   - Log in to [Manus Dashboard](https://manus.im/dashboard)
   - Create a new webdev project with "Server + Database + User Auth" features

2. **Connect GitHub repository**:
   - In the project settings, connect this GitHub repository
   - Manus will automatically detect the project structure

3. **Configure environment variables**:
   - Set the required environment variables in the Manus project settings:
     - `DATABASE_URL` (auto-configured by Manus)
     - `JWT_SECRET` (auto-configured by Manus)
     - `VITE_APP_ID` (auto-configured by Manus)
     - `OAUTH_SERVER_URL` (auto-configured by Manus)
     - `VITE_OAUTH_PORTAL_URL` (auto-configured by Manus)

4. **Deploy**:
   - Push changes to the main branch
   - Manus will automatically build and deploy the application
   - Access your deployed application at the provided Manus domain

5. **Custom domain** (optional):
   - Configure a custom domain in the Manus project settings
   - Update DNS records to point to the Manus server

### Deployment Configuration

The project includes the following configuration files for Manus deployment:

- **`vite.config.ts`**: Vite build configuration
- **`tsconfig.json`**: TypeScript configuration
- **`package.json`**: Dependencies and build scripts
- **`drizzle.config.ts`**: Database migration configuration

Manus automatically handles:
- SSL/TLS certificates
- Database provisioning
- Environment variable injection
- Continuous deployment from Git

## API Reference

### tRPC Procedures

#### Crypto Data

**`crypto.getCryptoData`** - Fetch real-time cryptocurrency data

```typescript
// Input
{ ids: string[] } // e.g., ["bitcoin", "ethereum"]

// Output
{
  id: string;
  symbol: string;
  name: string;
  currentPrice: number;
  priceChange24h: number;
  priceChangePercent24h: number;
  marketCap: number;
  marketCapRank: number;
  totalVolume: number;
  high24h: number;
  low24h: number;
  circulatingSupply: number;
  totalSupply: number;
}[]
```

**`crypto.getOHLCData`** - Fetch OHLC candlestick data

```typescript
// Input
{ cryptoId: string; days: 1 | 7 | 30 }

// Output
{
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}[]
```

#### News

**`news.getLatestNews`** - Fetch latest cryptocurrency news

```typescript
// Output
{
  id: string;
  title: string;
  description: string;
  url: string;
  imageUrl?: string;
  source: string;
  timestamp: Date;
}[]
```

#### Authentication

**`auth.me`** - Get current user information

**`auth.logout`** - Logout current user

## Technical Indicators

### RSI (Relative Strength Index)
- **Period**: 14
- **Range**: 0-100
- **Interpretation**: >70 (overbought), <30 (oversold)

### MACD (Moving Average Convergence Divergence)
- **Fast EMA**: 12-period
- **Slow EMA**: 26-period
- **Signal Line**: 9-period
- **Interpretation**: Crossovers indicate trend changes

### Bollinger Bands
- **Period**: 20
- **Standard Deviations**: 2
- **Interpretation**: Price touches bands indicate volatility extremes

### Moving Averages
- **MA7**: 7-period simple moving average (short-term trend)
- **MA25**: 25-period simple moving average (medium-term trend)

## Performance Optimization

### Caching Strategy

- **API Response Caching**: 5-minute cache for CoinGecko API calls to avoid rate limits
- **Chart Data Caching**: Candlestick data cached per period (1D, 1W, 1M)
- **News Feed Caching**: Latest news cached for 10 minutes

### Frontend Optimization

- **Code Splitting**: Lazy loading of components
- **Image Optimization**: Responsive image serving
- **Bundle Size**: Optimized with tree-shaking and minification

### Backend Optimization

- **Database Indexing**: Optimized queries for fast data retrieval
- **Connection Pooling**: Efficient database connection management
- **Response Compression**: Gzip compression for API responses

## Troubleshooting

### Common Issues

**Issue**: "Failed to fetch crypto data"
- **Solution**: Check CoinGecko API availability and rate limits. The application falls back to mock data if the API is unavailable.

**Issue**: Chart not displaying
- **Solution**: Ensure JavaScript is enabled. Check browser console for errors. Verify OHLC data is being fetched correctly.

**Issue**: Authentication errors
- **Solution**: Clear browser cookies and cache. Ensure Manus OAuth configuration is correct.

### Debug Mode

Enable debug logging by setting `DEBUG=crypto-dashboard:*` in your environment:

```bash
DEBUG=crypto-dashboard:* pnpm dev
```

## Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues, questions, or suggestions:

- **GitHub Issues**: [Report an issue](https://github.com/tomoto0/crypto-intelligence-dashboard/issues)
- **Manus Support**: [Submit feedback](https://help.manus.im)

## Acknowledgments

- **CoinGecko**: Real-time cryptocurrency data and market information
- **Manus Platform**: Full-stack development and deployment infrastructure
- **React Community**: React 19 and ecosystem tools
- **Recharts**: Interactive charting library

## Changelog

### Version 1.0.0 (2025-11-22)

**Features**:
- Real-time Bitcoin and Ethereum price tracking
- 7-day candlestick charts with moving averages
- Technical analysis indicators (RSI, MACD, Bollinger Bands)
- AI-powered trading signals and market analysis
- Latest cryptocurrency news feed
- Multi-period chart viewing (1D, 1W, 1M)
- Dark mode and light mode themes
- Responsive design for all devices

**Technical**:
- Full-stack TypeScript implementation
- tRPC for type-safe API communication
- Recharts for interactive visualizations
- Tailwind CSS for styling
- Manus platform integration

## Contact

**Project Author**: tomoto0

**GitHub**: [@tomoto0](https://github.com/tomoto0)

**Deployed Application**: [https://cryptodash-dwp8ygpe.manus.space](https://cryptodash-dwp8ygpe.manus.space)

---

**Last Updated**: November 22, 2025

**Status**: ✅ Production Ready

For the latest updates and features, visit the [GitHub repository](https://github.com/tomoto0/crypto-intelligence-dashboard).
