// === 1. 설정 및 초기 상태 ===
const INITIAL_CASH = 5000000;
const PRICE_UPDATE_INTERVAL = 1500;
const MAX_HISTORY = 50;
const FEE_RATE = 0.03;
const DEPOSIT_LOCK_TIME = 180000; // 3분
const DEPOSIT_INTEREST_RATE = 0.03; // 3%
const DEPOSIT_EARLY_FEE_RATE = 0.01; // 1%
const LOAN_INTEREST_RATE = 0.20; // 20%
const LOAN_LIMIT_MULTIPLIER = 10; // 10배
const FEE = 0.015

const defaultState = {
    cash: INITIAL_CASH,
    bankBalance: 0,
    depositAmount: 0,
    depositTimestamp: null,
    loanAmount: 0,
    loanRepayAmount: 0,
    isTimeAttackActive: false,
    timeAttackEndTime: null,
    activeStockTicker: 'TECH',
    stocks: {
        'TECH': { name: '테크놀로지 ETF', shares: 0, price: 50000, prevPrice: 50000, averagePrice: 0, history: Array(MAX_HISTORY).fill(50000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.04, bigEventChance: 0.05, baseRiseProbability: 0.53, isDelisted: false }, // [수정] 0.52 -> 0.53
        'BIO': { name: '바이오 헬스케어', shares: 0, price: 20000, prevPrice: 20000, averagePrice: 0, history: Array(MAX_HISTORY).fill(20000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.08, bigEventChance: 0.1, baseRiseProbability: 0.52, isDelisted: false }, // [수정] 0.51 -> 0.52
        'SAFE': { name: '안전 채권 펀드', shares: 0, price: 100000, prevPrice: 100000, averagePrice: 0, history: Array(MAX_HISTORY).fill(100000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.01, bigEventChance: 0.01, baseRiseProbability: 0.56, isDelisted: false }, // [수정] 0.55 -> 0.56 (안정 자산)
        'FOOD': { name: '푸드 F&B', shares: 0, price: 15000, prevPrice: 15000, averagePrice: 0, history: Array(MAX_HISTORY).fill(15000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.05, bigEventChance: 0.03, baseRiseProbability: 0.52, isDelisted: false }, // [수정] 0.51 -> 0.52
        'HEAVY': { name: '중공업 테마', shares: 0, price: 75000, prevPrice: 75000, averagePrice: 0, history: Array(MAX_HISTORY).fill(75000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.10, bigEventChance: 0.12, baseRiseProbability: 0.52, isDelisted: false }, // [수정] 0.51 -> 0.52
        'AUTO': { name: '전기차/자율주행', shares: 0, price: 120000, prevPrice: 120000, averagePrice: 0, history: Array(MAX_HISTORY).fill(120000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.09, bigEventChance: 0.11, baseRiseProbability: 0.52, isDelisted: false }, // [수정] 0.51 -> 0.52
        'ENT': { name: '엔터/미디어', shares: 0, price: 35000, prevPrice: 35000, averagePrice: 0, history: Array(MAX_HISTORY).fill(35000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.07, bigEventChance: 0.08, baseRiseProbability: 0.52, isDelisted: false }, // [수정] 0.51 -> 0.52
        'BANK': { name: '은행/금융', shares: 0, price: 42000, prevPrice: 42000, averagePrice: 0, history: Array(MAX_HISTORY).fill(42000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.02, bigEventChance: 0.02, baseRiseProbability: 0.54, isDelisted: false }, // [수정] 0.53 -> 0.54 (안정 자산)
        'RETAIL': { name: '유통/이커머스', shares: 0, price: 28000, prevPrice: 28000, averagePrice: 0, history: Array(MAX_HISTORY).fill(28000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.05, bigEventChance: 0.04, baseRiseProbability: 0.52, isDelisted: false }, // [수정] 0.51 -> 0.52
        'PHARMA': { name: '신약 개발 (고위험)', shares: 0, price: 8000, prevPrice: 8000, averagePrice: 0, history: Array(MAX_HISTORY).fill(8000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.15, bigEventChance: 0.20, baseRiseProbability: 0.51, isDelisted: false } // [수정] 0.50 -> 0.51
    },
    logs: [],
    isRunning: true
};

// === 2. DOM 요소 ===
const els = {
    // 뷰(View)
    stockView: document.getElementById('stockView'),
    bankView: document.getElementById('bankView'),
    // 주식
    stockSelector: document.getElementById('stock-selector'),
    stockName: document.getElementById('stock-name'),
    price: document.getElementById('price'),
    change: document.getElementById('change'),
    chart: document.getElementById('chart'),
    qty: document.getElementById('qty'),
    buyBtn: document.getElementById('buyBtn'),
    sellBtn: document.getElementById('sellBtn'),
    // 포트폴리오
    cash: document.getElementById('cash'),
    totalStockValue: document.getElementById('totalStockValue'),
    networth: document.getElementById('networth'),
    portfolioList: document.getElementById('portfolioList'),
    adminResetBtn: document.getElementById('adminResetBtn'),
    sellAllBtn: document.getElementById('sellAllBtn'),
    log: document.getElementById('log'),
    // 은행
    bankBtn: document.getElementById('bankBtn'),
    closeBankBtn: document.getElementById('closeBankBtn'),
    bankruptcyBtn: document.getElementById('bankruptcyBtn'),
    bankModal_cash: document.getElementById('bankModal_cash'),
    bankModal_balance: document.getElementById('bankModal_balance'),
    bankModal_deposit: document.getElementById('bankModal_deposit'),
    checkingQty: document.getElementById('checkingQty'),
    checkingDepositBtn: document.getElementById('checkingDepositBtn'),
    checkingWithdrawBtn: document.getElementById('checkingWithdrawBtn'),
    savingsQty: document.getElementById('savingsQty'),
    savingsDepositBtn: document.getElementById('savingsDepositBtn'),
    savingsWithdrawBtn: document.getElementById('savingsWithdrawBtn'),
    savingsStatus: document.getElementById('savingsStatus'),
    loanQty: document.getElementById('loanQty'),
    loanBorrowBtn: document.getElementById('loanBorrowBtn'),
    loanRepayBtn: document.getElementById('loanRepayBtn'),
    loanStatus: document.getElementById('loanStatus'),
    maxLoanInfo: document.getElementById('maxLoanInfo'),

    // 커스텀 모달 (컨테이너/텍스트만)
    alertModal: document.getElementById('alertModal'),
    alertTitle: document.getElementById('alertTitle'),
    alertMessage: document.getElementById('alertMessage'),
    
    confirmModal: document.getElementById('confirmModal'),
    confirmTitle: document.getElementById('confirmTitle'),
    confirmMessage: document.getElementById('confirmMessage'),

    promptModal: document.getElementById('promptModal'),
    promptTitle: document.getElementById('promptTitle'),
    promptMessage: document.getElementById('promptMessage'),
    promptInput: document.getElementById('promptInput'),

    // 타임 어택
    timeAttackBtn: document.getElementById('timeAttackBtn'),
    timeAttackTimerDisplay: document.getElementById('timeAttackTimerDisplay'),
    scoreModal: document.getElementById('scoreModal'),
    scoreMessage: document.getElementById('scoreMessage'),
    scoreOkBtn: document.getElementById('scoreOkBtn'),
};

// === 3. 메인 변수 ===
let state = loadGame();
let depositTimerId = null;
let gameLoopIntervalId = null;

// === 4. 유틸리티 함수 ===
const formatCurrency = (val) => new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW' }).format(val);
const formatNumber = (val) => new Intl.NumberFormat('ko-KR').format(val);
const getTimestamp = () => new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

function formatTime(ms) {
    const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function showCustomAlert(message, title = "알림") {
    els.alertTitle.textContent = title;
    els.alertMessage.textContent = message;
    els.alertModal.classList.remove('hidden');
    els.alertModal.classList.add('flex');
}

function showCustomConfirm(message, title = "확인 필요") {
    return new Promise((resolve) => {
        els.confirmTitle.textContent = title;
        els.confirmMessage.textContent = message;
        els.confirmModal.classList.remove('hidden');
        els.confirmModal.classList.add('flex');

        const okBtn = document.getElementById('confirmOkBtn');
        const cancelBtn = document.getElementById('confirmCancelBtn');

        const newOkBtn = okBtn.cloneNode(true);
        okBtn.parentNode.replaceChild(newOkBtn, okBtn);

        const newCancelBtn = cancelBtn.cloneNode(true);
        cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
        
        newOkBtn.addEventListener('click', () => {
            els.confirmModal.classList.add('hidden');
            els.confirmModal.classList.remove('flex');
            resolve(true);
        });

        newCancelBtn.addEventListener('click', () => {
            els.confirmModal.classList.add('hidden');
            els.confirmModal.classList.remove('flex');
            resolve(false);
        });
    });
}

function showCustomPrompt(message, title = "입력 필요") {
    return new Promise((resolve) => {
        els.promptTitle.textContent = title;
        els.promptMessage.textContent = message;
        els.promptInput.value = "";
        els.promptModal.classList.remove('hidden');
        els.promptModal.classList.add('flex');
        els.promptInput.focus();

        const okBtn = document.getElementById('promptOkBtn');
        const cancelBtn = document.getElementById('promptCancelBtn');

        const newOkBtn = okBtn.cloneNode(true);
        okBtn.parentNode.replaceChild(newOkBtn, okBtn);

        const newCancelBtn = cancelBtn.cloneNode(true);
        cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);

        const onOkClick = () => {
            els.promptModal.classList.add('hidden');
            els.promptModal.classList.remove('flex');
            els.promptInput.onkeyup = null;
            resolve(els.promptInput.value);
        };
        
        const onCancelClick = () => {
            els.promptModal.classList.add('hidden');
            els.promptModal.classList.remove('flex');
            els.promptInput.onkeyup = null;
            resolve(null);
        };

        newOkBtn.addEventListener('click', onOkClick);
        newCancelBtn.addEventListener('click', onCancelClick);

        els.promptInput.onkeyup = (e) => {
            if (e.key === 'Enter') {
                onOkClick();
            }
        };
    });
}

// === 5. 게임 저장/불러오기 함수 ===

function deepMerge(target, source) {
    const output = Object.assign({}, target);
    if (source && typeof source === 'object') {
        Object.keys(output).forEach(key => {
            if (source[key] !== undefined) {
                if (key === 'stocks' && typeof source[key] === 'object') {
                    output[key] = deepMerge(target[key], source[key]);
                } else if (typeof source[key] === 'object' && source[key] !== null && !Array.isArray(source[key])) {
                    output[key] = deepMerge(target[key], source[key]);
                } else {
                    output[key] = source[key];
                }
            }
        });
    }
    return output;
}

function loadGame() {
    const savedData = localStorage.getItem('multiStockSim_saveData');
    if (!savedData) {
        return JSON.parse(JSON.stringify(defaultState));
    }
    let loadedState;
    try {
        loadedState = JSON.parse(savedData);
    } catch (e) {
        console.error("세이브 파일 로드 실패. 초기값을 사용합니다.", e);
        return JSON.parse(JSON.stringify(defaultState));
    }
    return deepMerge(JSON.parse(JSON.stringify(defaultState)), loadedState);
}

function saveGame() {
    try {
        const stateToSave = { ...state, depositTimerId: null };
        localStorage.setItem('multiStockSim_saveData', JSON.stringify(stateToSave));
    } catch (e) {
        console.error("게임 저장 실패:", e);
    }
}

// === 6. 주식 관련 함수 ===
function updateAllPrices() {

    // [추가] 타임 어택 타이머 확인
    if (state.isTimeAttackActive) {
        const now = Date.now();
        if (now > state.timeAttackEndTime) {
            // 시간이 다 되면 게임 종료
            endTimewAttack();
            return; // 현재 업데이트 중지
        } else {
            // 타이머 UI 업데이트
            const timeLeft = state.timeAttackEndTime - now;
            els.timeAttackTimerDisplay.textContent = `남은 시간: ${formatTime(timeLeft)}`;
        }
    }

    if (!state.isRunning) return;

    for (const ticker in state.stocks) {
        const stock = state.stocks[ticker];
        if (stock.isDelisted) {
            continue;
        }
        stock.prevPrice = stock.price;
        let changePercent = 0;
        const isBigEvent = Math.random() < stock.bigEventChance;
        if (isBigEvent) {
            const volatility = 0.07 + (Math.random() * 0.05);
            const direction = Math.random() < 0.5 ? 1 : -1;
            changePercent = volatility * direction;
        } else {
            let riseProbability = stock.baseRiseProbability;
            if (stock.consecutiveRises >= 3) riseProbability = 0.2;
            else if (stock.consecutiveFalls >= 3) riseProbability = 0.8;
            const direction = Math.random() < riseProbability ? 1 : -1;
            changePercent = Math.random() * stock.baseVolatility * direction;
        }
        const changeAmount = stock.price * changePercent;
        stock.price = Math.max(100, Math.floor(stock.price + changeAmount));
        
        // [추가] 상장 폐지 확인
        const originalPrice = defaultState.stocks[ticker].price; // 기준가
        const delistThreshold = originalPrice * FEE; 

        if (stock.price < delistThreshold) {
            handleDelisting(ticker, stock); // 상장 폐지 처리
            continue; // 상장 폐지되었으므로 다음 주식으로 넘어감
        }

        if (stock.price > stock.prevPrice) {
            stock.consecutiveRises++;
            stock.consecutiveFalls = 0;
        } else if (stock.price < stock.prevPrice) {
            stock.consecutiveFalls++;
            stock.consecutiveRises = 0;
        } else {
            stock.consecutiveRises = 0;
            stock.consecutiveFalls = 0;
        }
        stock.history.push(stock.price);
        if (stock.history.length > MAX_HISTORY) {
            stock.history.shift();
        }
    }

    
    updateUI();
    saveGame();
}

function updateUI() {
    const ticker = state.activeStockTicker;
    const stock = state.stocks[ticker];
    if (!stock) return;

    // A. [차트 영역]
    // [추가] 상장 폐지된 종목 UI 처리
    if (stock.isDelisted) {
        els.stockName.textContent = `${stock.name} (상장 폐지)`;
        els.price.textContent = "₩-";
        els.change.textContent = "거래 불가";
        els.change.className = "text-sm font-medium mt-1 text-gray-500";
        
        els.qty.value = 1;
        els.qty.disabled = true;
        els.buyBtn.disabled = true;
        els.sellBtn.disabled = true;

        drawChart(); // 0으로 된 차트를 그림

    } else {
        // [기존] 상장 폐지되지 않은 종목 UI
        els.stockName.textContent = stock.name;
        els.price.textContent = formatCurrency(stock.price);
        const priceChange = stock.price - stock.prevPrice;
        const priceChangePercent = (stock.prevPrice === 0) ? 0 : ((stock.price - stock.prevPrice) / stock.prevPrice) * 100;
        els.change.textContent = `${priceChange > 0 ? '▲' : priceChange < 0 ? '▼' : '-'} ${formatNumber(Math.abs(priceChange))} (${(priceChangePercent || 0).toFixed(2)}%)`;
        els.change.className = `text-sm font-medium mt-1 ${priceChange > 0 ? 'text-red-500' : priceChange < 0 ? 'text-blue-500' : 'text-slate-500'}`;
        
        els.qty.disabled = false;
        els.buyBtn.disabled = false;
        els.sellBtn.disabled = false;
        
        drawChart();
    }

    let totalStockValue = 0;
    let ownedStockCount = 0;
    els.portfolioList.innerHTML = '';
    for (const t in state.stocks) {
        const s = state.stocks[t];
        totalStockValue += s.shares * s.price;
        if (s.shares > 0) {
            ownedStockCount++;
            let returnRate = 0;
            if (s.averagePrice > 0) {
                returnRate = ((s.price - s.averagePrice) / s.averagePrice) * 100;
            }
            let rateClass = 'text-slate-500', rateSign = '';
            if (returnRate > 0) { rateClass = 'text-red-500'; rateSign = '+'; }
            else if (returnRate < 0) { rateClass = 'text-blue-500'; }
            const li = document.createElement('div');
            li.className = "text-sm border-b border-slate-100 pb-2 last:border-b-0";
            li.innerHTML = `
                <div class="flex justify-between font-bold">
                    <span>${s.name}</span>
                    <span>${formatNumber(s.shares)}주</span>
                </div>
                <div class="flex justify-between text-xs text-slate-500 mt-1 items-center">
                    <span>평단 ${formatCurrency(s.averagePrice)}</span>
                    <div class="text-right">
                        <span>현재가 ${formatCurrency(s.price)}</span>
                        <span class="${rateClass} font-bold ml-2">(${rateSign}${returnRate.toFixed(2)}%)</span>
                    </div>
                </div>`;
            els.portfolioList.appendChild(li);
        }
    }

    if (ownedStockCount === 0) {
        els.portfolioList.innerHTML = '<p class="text-slate-400 text-sm text-center italic">보유한 주식이 없습니다.</p>';
    }
    const netWorth = state.cash + totalStockValue + state.bankBalance + state.depositAmount;
    els.cash.textContent = formatCurrency(state.cash);
    els.totalStockValue.textContent = formatCurrency(totalStockValue);
    els.networth.textContent = formatCurrency(netWorth);

    document.querySelectorAll('.tab-btn').forEach(btn => {
        const btnTicker = btn.dataset.ticker;
        if (!btnTicker) return;

        const btnStock = state.stocks[btnTicker];
        
        btn.classList.toggle('active', btnTicker === ticker);
        
        // [수정] 상장 폐지된 탭은 비활성화/표시
        if (btnStock && btnStock.isDelisted) {
            btn.disabled = true;
            // [수정] 텍스트에 이미 line-through가 있는지 확인
            if (!btn.querySelector('span.line-through')) {
                btn.innerHTML = `<span class="line-through">${btn.textContent}</span>`;
            }
            btn.classList.add('bg-red-50', 'text-red-400', 'opacity-70');
        }
    });

    els.timeAttackTimerDisplay.classList.toggle('hidden', !state.isTimeAttackActive);
}

function drawChart() {
    const stock = state.stocks[state.activeStockTicker];
    if (!stock || !stock.history) return;
    const history = stock.history;
    const ctx = els.chart.getContext('2d');
    const width = els.chart.clientWidth;
    const height = els.chart.clientHeight;
    const dpr = window.devicePixelRatio || 1;
    els.chart.width = width * dpr;
    els.chart.height = height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);
    if (history.length < 2) return;
    let minVal = Math.min(...history), maxVal = Math.max(...history);
    if (maxVal === minVal) { maxVal += 100; minVal -= 100; }
    const range = maxVal - minVal;
    const paddingY = height * 0.1, chartHeight = height - (paddingY * 2), chartAreaWidth = width * (2 / 3);
    const getY = (price) => height - (paddingY + ((price - minVal) / range) * chartHeight);
    const getX = (index) => (index / (MAX_HISTORY - 1)) * chartAreaWidth;
    const gridLines = 5;
    ctx.textAlign = 'right', ctx.font = '11px sans-serif', ctx.lineWidth = 1;
    for (let i = 0; i < gridLines; i++) {
        const price = minVal + (range * (i / (gridLines - 1)));
        const y = getY(price);
        ctx.strokeStyle = '#f1f5f9';
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(Math.floor(price).toLocaleString(), width - 6, y - 4);
    }
    const isRising = stock.price >= history[0];
    const color = isRising ? '#ef4444' : '#3b82f6';
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, isRising ? 'rgba(239, 68, 68, 0.15)' : 'rgba(59, 130, 246, 0.15)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.beginPath();
    ctx.moveTo(getX(0), getY(history[0]));
    for (let i = 1; i < history.length; i++) ctx.lineTo(getX(i), getY(history[i]));
    ctx.lineTo(getX(history.length - 1), height);
    ctx.lineTo(getX(0), height);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(getX(0), getY(history[0]));
    for (let i = 1; i < history.length; i++) ctx.lineTo(getX(i), getY(history[i]));
    ctx.strokeStyle = color, ctx.lineWidth = 2, ctx.lineJoin = 'round'; ctx.stroke();
    const lastX = getX(history.length - 1), lastY = getY(history[history.length - 1]);
    ctx.beginPath(); ctx.arc(lastX, lastY, 4, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
    ctx.beginPath(); ctx.arc(lastX, lastY, 12, 0, Math.PI * 2); ctx.fillStyle = isRising ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)'; ctx.fill();
}

function addLog(type, ticker, qty, price) {
    const time = getTimestamp();
    state.logs.push({ type, ticker, qty, price, time });
    if (state.logs.length > 100) state.logs.shift();
    renderLogItem(type, ticker, qty, price, time);
}

function renderLogItem(type, ticker, qty, price, time) {
    const li = document.createElement('li');
    li.className = "py-2 border-b border-slate-50 text-sm";
    const isBuy = type === 'buy';
    const typeClass = isBuy ? 'text-red-500' : 'text-blue-500';
    const typeText = isBuy ? '매수' : '매도';
    const stockName = state.stocks[ticker]?.name || ticker;
    li.innerHTML = `
        <span class="text-slate-400 text-xs mr-1">[${time}]</span>
        <span class="font-bold text-slate-700 mr-1">${stockName}</span>
        <span class="font-bold ${typeClass} mr-1">${typeText}</span>
        <span class="mr-1">${formatNumber(qty)}주</span>
        <span class="font-mono text-slate-600">(@${formatCurrency(price)})</span>`;
    if (els.log.children[0]?.classList.contains('italic')) {
        els.log.innerHTML = '';
    }
    els.log.prepend(li);
}

// === 7. 주식 이벤트 핸들러 ===
function handleBuy() {
    const qty = parseInt(els.qty.value);
    if (isNaN(qty) || qty <= 0) { 
        showCustomAlert("올바른 수량을 입력해주세요.", "입력 오류");
        return; 
    }
    const ticker = state.activeStockTicker, stock = state.stocks[ticker];
    const stockCost = qty * stock.price;
    if (state.cash < stockCost) { 
        showCustomAlert(`현금이 부족합니다! (필요: ${formatCurrency(stockCost)})`, "현금 부족");
        return; 
    }
    const currentTotalValue = stock.averagePrice * stock.shares;
    const newTotalValue = currentTotalValue + stockCost;
    stock.averagePrice = Math.floor(newTotalValue / (stock.shares + qty));
    state.cash -= stockCost;
    stock.shares += qty;
    addLog('buy', ticker, qty, stock.price);
    updateUI(); saveGame();
}

function handleSell() {
    const qty = parseInt(els.qty.value);
    if (isNaN(qty) || qty <= 0) { 
        showCustomAlert("올바른 수량을 입력해주세요.", "입력 오류");
        return; 
    }
    const ticker = state.activeStockTicker, stock = state.stocks[ticker];
    if (stock.shares < qty) { 
        showCustomAlert("보유 주식이 부족합니다!", "보유량 부족");
        return; 
    }
    const stockRevenue = qty * stock.price;
    const fee = Math.floor(stockRevenue * FEE_RATE);
    const totalRevenue = stockRevenue - fee;
    state.cash += totalRevenue;
    stock.shares -= qty;
    if (stock.shares === 0) stock.averagePrice = 0;
    addLog('sell', ticker, qty, stock.price);
    updateUI(); saveGame();
}

async function handleSellAll() {
    const totalShares = Object.values(state.stocks).reduce((sum, s) => sum + s.shares, 0);
    if (totalShares === 0) { 
        showCustomAlert("매도할 보유 주식이 없습니다.");
        return; 
    }
    
    const confirmed = await showCustomConfirm("정말로 모든 보유 주식을 전량 매도하시겠습니까?\n(각 주식별 매도 수수료 1.5%가 적용됩니다)", "전량 매도 확인");
    
    if (!confirmed) return;

    let totalRevenueGained = 0;
    for (const ticker in state.stocks) {
        const stock = state.stocks[ticker];
        if (stock.shares > 0) {
            const qty = stock.shares, price = stock.price;
            const stockRevenue = qty * price, fee = Math.floor(stockRevenue * FEE_RATE);
            const totalRevenue = stockRevenue - fee;
            state.cash += totalRevenue;
            stock.shares = 0;
            stock.averagePrice = 0;
            addLog('sell', ticker, qty, price);
            totalRevenueGained += totalRevenue;
        }
    }
    updateUI(); saveGame();
    showCustomAlert(`전량 매도가 완료되었습니다.\n총 ${formatCurrency(totalRevenueGained)} (수수료 제외)가 현금으로 입금되었습니다.`, "매도 완료");
}

async function handleAdminReset() {
    const password = await showCustomPrompt("테스트용 초기화 비밀번호를 입력하세요:", "관리자 인증");
    const SECRET_PASSWORD = "1234";

    if (password === null) {
        return; // '취소'
    }

    if (password === SECRET_PASSWORD) {
        const confirmed = await showCustomConfirm("[관리자] 정말로 모든 데이터를 초기화하고 기본값으로 되돌리시겠습니까?\n(세이브 파일이 삭제되고 페이지가 새로고침됩니다.)", "관리자 초기화");
        
        if (confirmed) {
            if (gameLoopIntervalId) {
                clearInterval(gameLoopIntervalId);
            }

            // [추가] 새로고침 전에 탭 버튼을 미리 복구
            document.querySelectorAll('.tab-btn').forEach(btn => {
                const ticker = btn.dataset.ticker;
                if (ticker && defaultState.stocks[ticker]) {
                    btn.disabled = false;
                    btn.textContent = defaultState.stocks[ticker].name; // 이름 복구
                    btn.classList.remove('bg-red-50', 'text-red-400', 'opacity-70');
                }
            });

            localStorage.removeItem('multiStockSim_saveData');
            window.location.reload();
        }
    } else {
        showCustomAlert("비밀번호가 틀렸습니다.", "인증 실패");
    }
}

// [신규] 주식 상장 폐지 처리
function handleDelisting(_ticker, stock) {
    stock.isDelisted = true;
    stock.price = 0; // 가격 0
    stock.prevPrice = 0;
    stock.shares = 0; // 보유 주식 소멸
    stock.averagePrice = 0; // 평단 0
    stock.history = Array(MAX_HISTORY).fill(0); // 차트 초기화

    // 사용자에게 알림
    showCustomAlert(`[${stock.name}]이(가) 기준가 5% 미만으로 하락하여 상장 폐지되었습니다.\n보유 중인 주식이 모두 소멸됩니다.`, "상장 폐지 알림");
}

function handleStockSelect(e) {
    const ticker = e.currentTarget.dataset.ticker;
    if (ticker && state.stocks[ticker]) {
        state.activeStockTicker = ticker;
        updateUI();
        saveGame();
    }
}

// === 8. 은행 관련 함수 ===
function stopDepositTimer() {
    if (depositTimerId) {
        clearInterval(depositTimerId);
        depositTimerId = null;
    }
}

function startDepositTimer() {
    stopDepositTimer();
    if (state.depositAmount > 0) {
        depositTimerId = setInterval(() => {
            updateBankViewUI(true);
        }, 1000);
    }
}

function updateBankViewUI(isTimerTick = false) {
    if (!isTimerTick) {
        els.bankModal_cash.textContent = formatCurrency(state.cash);
        els.bankModal_balance.textContent = formatCurrency(state.bankBalance);
        els.bankModal_deposit.textContent = formatCurrency(state.depositAmount);
    }
    if (state.depositAmount > 0) {
        const timePassed = Date.now() - state.depositTimestamp;
        els.savingsQty.disabled = true;
        els.savingsDepositBtn.disabled = true;
        els.savingsWithdrawBtn.disabled = false;
        if (timePassed < DEPOSIT_LOCK_TIME) {
            const timeLeft = DEPOSIT_LOCK_TIME - timePassed;
            const minutes = Math.floor(timeLeft / 60000);
            const seconds = Math.ceil((timeLeft % 60000) / 1000);
            els.savingsStatus.textContent = `만기까지 ${minutes}분 ${seconds}초 남음`;
            els.savingsWithdrawBtn.textContent = "중도 인출";
            els.savingsWithdrawBtn.classList.remove('bg-green-600', 'hover:bg-green-700', 'bg-gray-400');
            els.savingsWithdrawBtn.classList.add('bg-orange-500', 'hover:bg-orange-600');
        } else {
            const interest = Math.floor(state.depositAmount * DEPOSIT_INTEREST_RATE);
            els.savingsStatus.textContent = `만기! 3% 이자(${formatCurrency(interest)})와 함께 인출 가능!`;
            els.savingsWithdrawBtn.textContent = "만기 인출";
            els.savingsWithdrawBtn.classList.remove('bg-orange-500', 'hover:bg-orange-600', 'bg-gray-400');
            els.savingsWithdrawBtn.classList.add('bg-green-600', 'hover:bg-green-700');
            stopDepositTimer();
        }
    } else {
        els.savingsStatus.textContent = `자유 입출금 잔고에서 3분간 예금 시 3% 이자`;
        els.savingsQty.disabled = false;
        els.savingsDepositBtn.disabled = false;
        els.savingsWithdrawBtn.disabled = true;
        els.savingsWithdrawBtn.textContent = "인출";
        els.savingsWithdrawBtn.classList.remove('bg-green-600', 'hover:bg-green-700', 'bg-orange-500', 'hover:bg-orange-600');
        els.savingsWithdrawBtn.classList.add('bg-gray-400');
    }
    if (!isTimerTick) {
        const maxLoan = state.cash * LOAN_LIMIT_MULTIPLIER;
        els.maxLoanInfo.textContent = `(최대 ${formatCurrency(maxLoan)})`;
        if (state.loanAmount > 0) {
            els.loanStatus.textContent = `상환할 총액: ${formatCurrency(state.loanRepayAmount)}`;
            els.loanQty.disabled = true;
            els.loanBorrowBtn.disabled = true;
            els.loanBorrowBtn.classList.add('bg-gray-400');
            els.loanBorrowBtn.classList.remove('bg-red-600', 'hover:bg-red-700');
            els.loanRepayBtn.disabled = false;
            els.loanRepayBtn.classList.remove('bg-gray-400');
            els.loanRepayBtn.classList.add('bg-blue-600', 'hover:bg-blue-700');
        } else {
            els.loanStatus.textContent = `대출 내역이 없습니다. (이자 ${LOAN_INTEREST_RATE * 100}%)`;
            els.loanQty.disabled = false;
            els.loanBorrowBtn.disabled = false;
            els.loanBorrowBtn.classList.remove('bg-gray-400');
            els.loanBorrowBtn.classList.add('bg-red-600', 'hover:bg-red-700');
            els.loanRepayBtn.disabled = true;
            els.loanRepayBtn.classList.add('bg-gray-400');
            els.loanRepayBtn.classList.remove('bg-blue-600', 'hover:bg-blue-700');
        }
    }
}

function showBankView() {
    els.stockView.classList.add('hidden');
    els.bankView.classList.remove('hidden');
    updateBankViewUI(false);
    startDepositTimer();
}

function showStockView() {
    els.bankView.classList.add('hidden');
    els.stockView.classList.remove('hidden');
    stopDepositTimer();
    updateUI();
}

function handleCheckingDeposit() {
    const qty = parseInt(els.checkingQty.value);
    if (isNaN(qty) || qty <= 0) { showCustomAlert("올바른 금액을 입력해주세요."); return; }
    if (state.cash < qty) { showCustomAlert("보유 현금이 부족합니다."); return; }
    state.cash -= qty;
    state.bankBalance += qty;
    updateBankViewUI(false);
    saveGame();
}

function handleCheckingWithdraw() {
    const qty = parseInt(els.checkingQty.value);
    if (isNaN(qty) || qty <= 0) { showCustomAlert("올바른 금액을 입력해주세요."); return; }
    if (state.bankBalance < qty) { showCustomAlert("은행 잔고가 부족합니다."); return; }
    state.bankBalance -= qty;
    state.cash += qty;
    updateBankViewUI(false);
    saveGame();
}

function handleSavingsDeposit() {
    const qty = parseInt(els.savingsQty.value);
    if (isNaN(qty) || qty <= 0) { showCustomAlert("올바른 금액을 입력해주세요."); return; }
    if (state.depositAmount > 0) { showCustomAlert("이미 진행 중인 예금이 있습니다."); return; }
    if (state.bankBalance < qty) { showCustomAlert("은행 잔고가 부족합니다."); return; }
    state.bankBalance -= qty;
    state.depositAmount = qty;
    state.depositTimestamp = Date.now();
    showCustomAlert(`'${formatCurrency(qty)}' 예금을 시작합니다.\n3분 뒤에 3% 이자와 함께 인출할 수 있습니다.`, "예금 시작");
    startDepositTimer();
    updateBankViewUI(false);
    saveGame();
}

// [수정] formatM -> formatCurrency 오타 수정
async function handleSavingsWithdraw() {
    if (state.depositAmount === 0) { 
        showCustomAlert("예금 내역이 없습니다.");
        return; 
    }
    stopDepositTimer();
    const timePassed = Date.now() - state.depositTimestamp;
    let totalReturn = 0, originalAmount = state.depositAmount;
    if (timePassed < DEPOSIT_LOCK_TIME) {
        const penalty = Math.floor(originalAmount * DEPOSIT_EARLY_FEE_RATE);
        totalReturn = originalAmount - penalty;
        
        const confirmed = await showCustomConfirm(`예금 만기 전입니다.\n중도 인출 시 1% 수수료(${formatCurrency(penalty)})가 부과됩니다.\n\n예상 수령액: ${formatCurrency(totalReturn)}\n\n정말로 인출하시겠습니까?`, "중도 인출 확인");

        if (!confirmed) {
            startDepositTimer();
            return;
        }
        showCustomAlert(`중도 인출 완료!\n원금 ${formatCurrency(originalAmount)}\n수수료 ${formatCurrency(penalty)}\n총 ${formatCurrency(totalReturn)}이 자유 입출금 잔고로 입금되었습니다.`, "인출 완료");
    } else {
        const interest = Math.floor(originalAmount * DEPOSIT_INTEREST_RATE);
        totalReturn = originalAmount + interest;
        
        // [수정 완료!] formatM -> formatCurrency
        showCustomAlert(`만기 인출 완료!\n원금 ${formatCurrency(originalAmount)}\n이자 ${formatCurrency(interest)}\n총 ${formatCurrency(totalReturn)}이 자유 입출금 잔고로 입금되었습니다.`, "만기 인출 완료");
    }
    state.bankBalance += totalReturn;
    state.depositAmount = 0;
    state.depositTimestamp = null;
    updateBankViewUI(false);
    saveGame();
}

function handleLoanBorrow() {
    const qty = parseInt(els.loanQty.value);
    if (isNaN(qty) || qty <= 0) { showCustomAlert("올바른 금액을 입력해주세요."); return; }
    if (state.loanAmount > 0) { showCustomAlert("이미 대출이 있습니다. 기존 대출을 상환하세요."); return; }
    const maxLoan = state.cash * LOAN_LIMIT_MULTIPLIER;
    if (qty > maxLoan) {
        showCustomAlert(`대출 한도를 초과했습니다. (최대 ${formatCurrency(maxLoan)})`);
        return;
    }
    state.loanAmount = qty;
    state.loanRepayAmount = Math.floor(qty * (1 + LOAN_INTEREST_RATE));
    state.cash += qty;
    showCustomAlert(`'${formatCurrency(qty)}' 대출 완료!\n나중에 이자 ${LOAN_INTEREST_RATE * 100}% 포함 총 ${formatCurrency(state.loanRepayAmount)}을 상환해야 합니다.`, "대출 완료");
    updateBankViewUI(false);
    saveGame();
}

function handleLoanRepay() {
    if (state.loanAmount === 0) { showCustomAlert("상환할 대출이 없습니다."); return; }
    const repayAmount = state.loanRepayAmount;
    if (state.cash < repayAmount) {
        showCustomAlert(`현금이 부족하여 상환할 수 없습니다.\n필요 현금: ${formatCurrency(repayAmount)}\n(은행 잔고가 아닌 보유 현금에서 차감됩니다)`);
        return;
    }
    state.cash -= repayAmount;
    state.loanAmount = 0;
    state.loanRepayAmount = 0;
    showCustomAlert(`'${formatCurrency(repayAmount)}' 대출 상환 완료!`, "상환 완료");
    updateBankViewUI(false);
    saveGame();
}

async function handleBankruptcy() {
    const confirmed = await showCustomConfirm("정말로 파산 신청을 하시겠습니까?\n\n• 모든 주식, 은행 잔고, 예금이 0이 됩니다.\n• 100만원의 현금이 새로 지급됩니다.\n• 150만원의 빚(이자 20%)이 새로 생깁니다.", "파산 신청");

    if (!confirmed) return;

    state.cash = 1000000;
    state.bankBalance = 0;
    state.depositAmount = 0;
    state.depositTimestamp = null;
    stopDepositTimer();
    for (const ticker in state.stocks) {
        state.stocks[ticker].shares = 0;
        state.stocks[ticker].averagePrice = 0;
    }
    const newLoanPrincipal = 1500000;
    const newLoanRepay = Math.floor(newLoanPrincipal * (1 + LOAN_INTEREST_RATE));
    state.loanAmount += newLoanPrincipal;
    state.loanRepayAmount += newLoanRepay;
    
    showCustomAlert("파산 신청이 완료되었습니다. 현금 100만원과 빚 150만원이 추가되었습니다.", "파산 완료");
    updateBankViewUI(false);
    saveGame();
}

function disableAllButtons() {
    // 주식
    els.buyBtn.disabled = true;
    els.sellBtn.disabled = true;
    els.adminResetBtn.disabled = true;
    els.sellAllBtn.disabled = true;
    
    // 뷰 전환
    els.bankBtn.disabled = true;
    els.closeBankBtn.disabled = true;
    
    // 은행
    els.checkingDepositBtn.disabled = true;
    els.checkingWithdrawBtn.disabled = true;
    els.savingsDepositBtn.disabled = true;
    els.savingsWithdrawBtn.disabled = true;
    els.loanBorrowBtn.disabled = true;
    els.loanRepayBtn.disabled = true;
    els.bankruptcyBtn.disabled = true;
    els.timeAttackBtn.disabled = true;
}

// [신규] 타임 어택 종료
function endTimewAttack() {
    // 1. 게임 루프 중지
    state.isRunning = false;
    if (gameLoopIntervalId) {
        clearInterval(gameLoopIntervalId);
    }
    stopDepositTimer();
    state.isTimeAttackActive = false;
    els.timeAttackTimerDisplay.textContent = "⌛ 타임 오버!";
    
    // 2. 모든 버튼 비활성화
    disableAllButtons();

    // 3. 점수 계산 (요청하신 기준)
    let totalStockValue = 0;
    for (const t in state.stocks) {
        totalStockValue += state.stocks[t].shares * state.stocks[t].price;
    }
    
    const totalAssets = state.cash + totalStockValue + state.bankBalance + state.depositAmount;
    const debt = state.loanRepayAmount;
    const finalScore = totalAssets - debt;

    // 4. 점수판 모달 표시
    els.scoreMessage.innerHTML = `
        <div class="flex justify-between text-base"><span>💰 보유 현금:</span> <span>${formatCurrency(state.cash)}</span></div>
        <div class="flex justify-between text-base"><span>📈 주식 가치:</span> <span>${formatCurrency(totalStockValue)}</span></div>
        <div class="flex justify-between text-base"><span>🏦 은행 잔고:</span> <span>${formatCurrency(state.bankBalance + state.depositAmount)}</span></div>
        <div class="flex justify-between text-lg font-bold pt-2 border-t mt-2"><span>(+) 총 자산:</span> <span>${formatCurrency(totalAssets)}</span></div>
        <div class="flex justify-between text-lg font-bold text-red-600"><span>(-) 총 부채:</span> <span>-${formatCurrency(debt)}</span></div>
        <hr class="my-3"/>
        <div class="flex justify-between text-2xl font-extrabold text-indigo-600"><span>🏆 최종 점수:</span> <span>${formatCurrency(finalScore)}</span></div>
    `;
    els.scoreModal.classList.remove('hidden');
    els.scoreModal.classList.add('flex');

    saveGame();
}

// [신규] 타임 어택 시작
async function handleStartTimeAttack() {
    const confirmed = await showCustomConfirm(
        "타임 어택 모드를 시작하시겠습니까?\n\n• 현재 게임은 초기화됩니다.\n• 1시간(실제 시간) 동안 진행됩니다.\n• 1시간 뒤 게임이 중지되고 점수가 계산됩니다.",
        "🔥 타임 어택 시작"
    );

    if (!confirmed) return;

    // 1. 게임 루프가 돌고 있었다면 중지 (Dev Reset 로직 참고)
    if (gameLoopIntervalId) {
        clearInterval(gameLoopIntervalId);
    }
    localStorage.removeItem('multiStockSim_saveData');
    
    // 2. 상태를 강제로 초기화
    state = JSON.parse(JSON.stringify(defaultState));
    
    // 3. 타임 어택 모드 활성화 (1시간 = 3600000ms)
    state.isTimeAttackActive = true;
    state.timeAttackEndTime = Date.now() + 3600000;
    
    // 4. 로그/UI 초기화 및 게임 루프 다시 시작
    els.log.innerHTML = '<li class="text-slate-400 text-center italic py-4">아직 거래 내역이 없습니다.</li>';
    showStockView();
    updateUI();
    saveGame();
    
    // 5. 새 게임 루프 시작
    gameLoopIntervalId = setInterval(updateAllPrices, PRICE_UPDATE_INTERVAL);
    
    showCustomAlert("1시간 타임 어택을 시작합니다. 행운을 빕니다!", "게임 시작");
}

// === 9. 초기화 함수 ===
function initialize() {
    // 1. 로그 복원
    els.log.innerHTML = '';
    if (state.logs.length === 0) {
        els.log.innerHTML = '<li class="text-slate-400 text-center italic py-4">아직 거래 내역이 없습니다.</li>';
    } else {
        [...state.logs].reverse().forEach(log => {
            renderLogItem(log.type, log.ticker, log.qty, log.price, log.time);
        });
    }

    // 2. 주식 선택 버튼 동적 생성
    for (const ticker in state.stocks) {
        const stock = state.stocks[ticker];
        const btn = document.createElement('button');
        btn.className = 'tab-btn w-full px-3 py-2 border border-slate-200 text-sm font-medium text-slate-500 hover:bg-slate-100 transition-colors rounded-md text-center';
        btn.dataset.ticker = ticker;
        
        // [추가] 로드 시 상장 폐지된 종목 처리
        if (stock.isDelisted) {
            btn.disabled = true;
            btn.innerHTML = `<span class="line-through">${stock.name}</span>`;
            btn.classList.add('bg-red-50', 'text-red-400', 'opacity-70');
        } else {
            btn.textContent = stock.name;
        }

        btn.addEventListener('click', handleStockSelect);
        els.stockSelector.appendChild(btn);
    }

    // 타임 어댁
    if (state.isTimeAttackActive && Date.now() > state.timeAttackEndTime) {
        // 게임을 로드했는데 이미 시간이 지났으면, 즉시 종료
        endTimewAttack();
    } else if (state.isTimeAttackActive) {
        // 타임 어택이 진행 중이면, 타이머 UI 즉시 업데이트
        els.timeAttackTimerDisplay.textContent = `남은 시간: ${formatTime(state.timeAttackEndTime - Date.now())}`;
    }

    // 3. 버튼 이벤트 리스너 연결
    // 주식
    els.buyBtn.addEventListener('click', handleBuy);
    els.sellBtn.addEventListener('click', handleSell);
    els.adminResetBtn.addEventListener('click', handleAdminReset);
    els.sellAllBtn.addEventListener('click', handleSellAll);
    
    // 뷰 전환
    els.bankBtn.addEventListener('click', showBankView);
    els.closeBankBtn.addEventListener('click', showStockView);
    
    // 은행
    els.checkingDepositBtn.addEventListener('click', handleCheckingDeposit);
    els.checkingWithdrawBtn.addEventListener('click', handleCheckingWithdraw);
    els.savingsDepositBtn.addEventListener('click', handleSavingsDeposit);
    els.savingsWithdrawBtn.addEventListener('click', handleSavingsWithdraw);
    els.loanBorrowBtn.addEventListener('click', handleLoanBorrow);
    els.loanRepayBtn.addEventListener('click', handleLoanRepay);
    els.bankruptcyBtn.addEventListener('click', handleBankruptcy);

    //// [추가] 타임 어택 리스너
    els.timeAttackBtn.addEventListener('click', handleStartTimeAttack);
    els.scoreOkBtn.addEventListener('click', () => {
        els.scoreModal.classList.add('hidden');
        els.scoreModal.classList.remove('flex');
        // 참고: 게임 오버 상태이므로 버튼은 계속 비활성화 상태로 둡니다.
        // 새로 시작하려면 'Dev Reset'을 사용해야 합니다.
    });

    // [수정] 'alertOkBtn'을 ID로 직접 찾아 리스너를 연결합니다.
    document.getElementById('alertOkBtn').addEventListener('click', () => {
        els.alertModal.classList.add('hidden');
        els.alertModal.classList.remove('flex');
    });

    // 4. 최초 UI 업데이트
    updateUI();
    
    // 6. 가격 변동 루프 시작
    // [수정] 게임 오버 상태가 아닐 때만 루프를 시작합니다.
    if (state.isRunning) {
        gameLoopIntervalId = setInterval(updateAllPrices, PRICE_UPDATE_INTERVAL);
    }
}

// === 10. 스크립트 실행 ===
initialize();