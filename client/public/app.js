// --- 設定 ---
const COINGECKO_API = 'https://api.coingecko.com/api/v3';
const VS_CURRENCY = 'jpy';
const COINS = {
    bitcoin: { id: 'bitcoin', symbol: 'BTC', color: '#3b82f6' },
    ethereum: { id: 'ethereum', symbol: 'ETH', color: '#a855f7' }
};
const DAYS = 180; // 過去180日分のデータを取得

// --- ユーティリティ関数 ---
function formatPrice(price) {
    return `¥${Math.round(price).toLocaleString('ja-JP')}`;
}

function formatMarketCap(marketCap) {
    const trillion = marketCap / 1000000000000;
    return `¥${trillion.toFixed(2)}兆`;
}

function formatPercent(percent) {
    const sign = percent >= 0 ? '+' : '';
    const color = percent >= 0 ? 'text-green-400' : 'text-red-400';
    return `<span class="${color}">${sign}${percent.toFixed(2)}%</span>`;
}

// --- テクニカル分析関数 ---
function calculateSMA(data, window) {
    const sma = [];
    for (let i = 0; i < data.length; i++) {
        if (i < window - 1) {
            sma.push(null);
        } else {
            const sum = data.slice(i - window + 1, i + 1).reduce((a, b) => a + b, 0);
            sma.push(sum / window);
        }
    }
    return sma;
}

function calculateRSI(prices, period = 14) {
    const rsi = [];
    const changes = [];
    
    for (let i = 1; i < prices.length; i++) {
        changes.push(prices[i] - prices[i - 1]);
    }
    
    for (let i = 0; i < changes.length; i++) {
        if (i < period) {
            rsi.push(null);
        } else {
            const recentChanges = changes.slice(i - period + 1, i + 1);
            const gains = recentChanges.filter(c => c > 0).reduce((a, b) => a + b, 0) / period;
            const losses = Math.abs(recentChanges.filter(c => c < 0).reduce((a, b) => a + b, 0)) / period;
            const rs = gains / (losses || 1);
            rsi.push(100 - (100 / (1 + rs)));
        }
    }
    
    return [null, ...rsi]; // 最初の価格にはRSIがないため、nullを追加
}

function calculateMACD(prices) {
    const ema12 = calculateEMA(prices, 12);
    const ema26 = calculateEMA(prices, 26);
    const macd = ema12.map((val, i) => val !== null && ema26[i] !== null ? val - ema26[i] : null);
    const signal = calculateEMA(macd.filter(v => v !== null), 9);
    
    // signalの長さをmacdに合わせる
    const fullSignal = new Array(macd.length - signal.length).fill(null).concat(signal);
    const histogram = macd.map((val, i) => val !== null && fullSignal[i] !== null ? val - fullSignal[i] : null);
    
    return { macd, signal: fullSignal, histogram };
}

function calculateEMA(data, period) {
    const k = 2 / (period + 1);
    const ema = [];
    let emaValue = null;
    
    for (let i = 0; i < data.length; i++) {
        if (data[i] === null) {
            ema.push(null);
            continue;
        }
        
        if (emaValue === null) {
            emaValue = data[i];
        } else {
            emaValue = data[i] * k + emaValue * (1 - k);
        }
        ema.push(emaValue);
    }
    
    return ema;
}

function calculateVolatility(prices, window = 30) {
    const returns = [];
    for (let i = 1; i < prices.length; i++) {
        returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
    }
    
    if (returns.length < window) return 0;
    
    const recentReturns = returns.slice(-window);
    const mean = recentReturns.reduce((a, b) => a + b, 0) / recentReturns.length;
    const variance = recentReturns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / recentReturns.length;
    const stdDev = Math.sqrt(variance);
    
    return stdDev * Math.sqrt(365) * 100; // 年率換算（%）
}

// --- データ取得関数 ---
async function fetchCoinData(coinId) {
    try {
        // 現在の価格と24h変動を取得
        const currentResponse = await fetch(`${COINGECKO_API}/simple/price?ids=${coinId}&vs_currencies=jpy&include_market_cap=true&include_24hr_change=true`);
        const currentData = await currentResponse.json();
        
        // OHLCデータを取得 (日足: days=maxの代わりに365日分のデータ)
        // CoinGeckoの無料APIではintervalパラメータが使えないため、days=365で日次粒度を期待
        const ohlcResponse = await fetch(`${COINGECKO_API}/coins/${coinId}/ohlc?vs_currency=${VS_CURRENCY}&days=365`);
        const ohlcData = await ohlcResponse.json();
        
        return {
            current: currentData[coinId],
            ohlc: ohlcData
        };
    } catch (error) {
        console.error(`Error fetching data for ${coinId}:`, error);
        return null;
    }
}

async function fetchNews() {
    try {
        // CORS Proxyを使用してRSSフィードを取得
        const proxyUrl = 'https://api.allorigins.win/get?url=';
        const rssUrl = encodeURIComponent('https://jp.cointelegraph.com/rss');
        const response = await fetch(proxyUrl + rssUrl);
        const data = await response.json();
        
        const parser = new DOMParser();
        const xml = parser.parseFromString(data.contents, 'text/xml');
        const items = xml.querySelectorAll('item');
        
        const news = [];
        items.forEach((item, index) => {
            if (index < 10) { // 最新10件
                news.push({
                    title: item.querySelector('title')?.textContent || '',
                    link: item.querySelector('link')?.textContent || '',
                    pubDate: item.querySelector('pubDate')?.textContent || '',
                    description: item.querySelector('description')?.textContent || ''
                });
            }
        });
        
        return news;
    } catch (error) {
        console.error('Error fetching news:', error);
        return [];
    }
}

// --- UI更新関数 ---
function updateCoinUI(coinId, data, analysis) {
    const prefix = COINS[coinId].symbol.toLowerCase();
    
    document.getElementById(`${prefix}-price`).textContent = formatPrice(data.current.jpy);
    document.getElementById(`${prefix}-24h-change`).innerHTML = formatPercent(data.current.jpy_24h_change);
    document.getElementById(`${prefix}-market-cap`).textContent = formatMarketCap(data.current.jpy_market_cap);
    document.getElementById(`${prefix}-rsi`).textContent = analysis.rsi.toFixed(2);
    document.getElementById(`${prefix}-volatility`).textContent = `${analysis.volatility.toFixed(2)}%`;
}

function updateNewsUI(news) {
    const container = document.getElementById('news-container');
    
    if (news.length === 0) {
        container.innerHTML = '<p class="text-gray-400">ニュースの取得に失敗しました。</p>';
        return;
    }
    
    container.innerHTML = news.map(item => `
        <div class="border-b border-gray-700 pb-4">
            <p class="text-xs text-gray-500 mb-1">${new Date(item.pubDate).toLocaleString('ja-JP')}</p>
            <a href="${item.link}" target="_blank" class="text-lg font-medium text-blue-400 hover:text-blue-300 transition duration-150">
                ${item.title}
            </a>
            <p class="text-gray-400 text-sm mt-1">${item.description.replace(/<[^>]*>/g, '').substring(0, 150)}...</p>
        </div>
    `).join('');
}

function createChart(coinId, analysis) {
    const coin = COINS[coinId];
    const chartId = `${coin.symbol.toLowerCase()}-chart`;
    const ohlc = analysis.ohlcData;

    const traces = [
        // ローソク足チャート
        {
            x: ohlc.dates,
            open: ohlc.opens,
            high: ohlc.highs,
            low: ohlc.lows,
            close: ohlc.closes,
            type: 'candlestick',
            name: `${coin.symbol} ローソク足`,
            xaxis: 'x',
            yaxis: 'y1',
            increasing: { line: { color: 'green' } },
            decreasing: { line: { color: 'red' } }
        },
        // 移動平均線 7
        {
            x: ohlc.dates,
            y: analysis.ma7,
            name: 'MA 7',
            type: 'scatter',
            mode: 'lines',
            line: { color: '#fbbf24', dash: 'dash', width: 1 },
            yaxis: 'y1'
        },
        // 移動平均線 25
        {
            x: ohlc.dates,
            y: analysis.ma25,
            name: 'MA 25',
            type: 'scatter',
            mode: 'lines',
            line: { color: '#f87171', dash: 'dash', width: 1 },
            yaxis: 'y1'
        },
        // RSI (サブプロット)
        {
            x: ohlc.dates,
            y: analysis.rsiArray,
            name: 'RSI (14)',
            type: 'scatter',
            mode: 'lines',
            line: { color: '#f97316', width: 1 },
            yaxis: 'y2'
        }
    ];
    
    const layout = {
        title: {
            text: `${coin.symbol} 価格推移とテクニカル指標`,
            font: { color: '#fff', size: 18 }
        },
        xaxis: {
            title: '日付',
            color: '#9ca3af',
            gridcolor: '#374151',
            rangeslider: { visible: false } // ローソク足で不要なレンジスライダーを非表示
        },
        yaxis: {
            title: '価格 (JPY)',
            domain: [0.3, 1.0],
            color: '#9ca3af',
            gridcolor: '#374151',
            tickformat: ',.0f'
        },
        yaxis2: {
            title: 'RSI',
            domain: [0.0, 0.25],
            color: '#9ca3af',
            gridcolor: '#374151',
            range: [0, 100]
        },
        plot_bgcolor: '#1f2937',
        paper_bgcolor: 'rgba(0,0,0,0)',
        font: { family: 'Noto Sans JP, sans-serif', color: '#fff' },
        hovermode: 'x unified',
        showlegend: true,
        legend: { x: 0, y: 1.1, orientation: 'h', font: { color: '#9ca3af' } }
    };
    
    const config = { responsive: true, displayModeBar: false };
    
    Plotly.newPlot(chartId, traces, layout, config);
}

// --- メイン処理 ---
async function init() {
    try {
        // データ取得
        const [btcData, ethData, news] = await Promise.all([
            fetchCoinData('bitcoin'),
            fetchCoinData('ethereum'),
            fetchNews()
        ]);
        
        if (!btcData || !ethData) {
            throw new Error('Failed to fetch coin data');
        }
        
        // OHLCデータから日付と終値の配列を作成
        const processOhlcData = (data) => {
            const dates = data.map(d => new Date(d[0]));
            // OHLCデータ配列のインデックス: [Timestamp, Open, High, Low, Close]
            const prices = data.map(d => d[4]); // 終値 (Close) を価格データとして使用 (テクニカル分析用)
            const opens = data.map(d => d[1]);
            const highs = data.map(d => d[2]);
            const lows = data.map(d => d[3]);
            const closes = data.map(d => d[4]);

            // テクニカル分析
            const analysis = {
                ma7: calculateSMA(prices, 7),
                ma25: calculateSMA(prices, 25),
                rsiArray: calculateRSI(prices, 14),
                rsi: calculateRSI(prices, 14).filter(v => v !== null).slice(-1)[0] || 0,
                volatility: calculateVolatility(prices, 30),
                ohlcData: { dates, opens, highs, lows, closes }
            };
            return analysis;
        };

        const btcAnalysis = processOhlcData(btcData.ohlc);
        const ethAnalysis = processOhlcData(ethData.ohlc);
        
        // UI更新
        updateCoinUI('bitcoin', btcData, btcAnalysis);
        updateCoinUI('ethereum', ethData, ethAnalysis);
        updateNewsUI(news);
        
        // グラフ描画
        createChart('bitcoin', btcAnalysis);
        createChart('ethereum', ethAnalysis);
        
        // 最終更新時刻を表示
        document.getElementById('last-updated').textContent = `最終更新: ${new Date().toLocaleString('ja-JP')}`;
        
        // ローディングを非表示、メインコンテンツを表示
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('main-content').classList.remove('hidden');
        
    } catch (error) {
        console.error('Initialization error:', error);
        document.getElementById('loading').innerHTML = `
            <p class="text-red-400">データの取得に失敗しました。</p>
            <p class="text-gray-400 text-sm mt-2">ページを再読み込みしてください。</p>
        `;
    }
}

// ページ読み込み時に実行
document.addEventListener('DOMContentLoaded', init);
