(() => {
  'use strict';

  const STORAGE_KEY = 'business_profit_sheet_v1';

  const DEFAULT_STATE = {
    products: [
      { name: 'Low', buy: 80, sale: '', stock: 0 },
      { name: 'High', buy: 85, sale: '', stock: 0 },
    ],
    customers: ['Manohar', 'Rahul', 'Jatin'],
    entries: [],
  };

  let state = loadState();
  let activePage = 'sheet';
  let sheetViewMode = 'grouped';
  let selectedCustomer = null;
  let db = null;
  let businessRef = null;
  let entriesColRef = null;

  const el = {
    syncStatus: document.getElementById('syncStatus'),
    btnExportCsv: document.getElementById('btnExportCsv'),
    btnMenuOpen: document.getElementById('btnMenuOpen'),
    btnMenuClose: document.getElementById('btnMenuClose'),
    sideDrawerBackdrop: document.getElementById('sideDrawerBackdrop'),
    pageSheet: document.getElementById('pageSheet'),
    pageCustomers: document.getElementById('pageCustomers'),
    pageProducts: document.getElementById('pageProducts'),
    pageSettings: document.getElementById('pageSettings'),

    qpName: document.getElementById('qpName'),
    qpBuy: document.getElementById('qpBuy'),
    qpSale: document.getElementById('qpSale'),
    qpStock: document.getElementById('qpStock'),
    qpPerPcs: document.getElementById('qpPerPcs'),
    qpTotalCost: document.getElementById('qpTotalCost'),
    btnSaveQuickProd: document.getElementById('btnSaveQuickProd'),
    settingsProductList: document.getElementById('settingsProductList'),
    newCustomerInput: document.getElementById('newCustomerInput'),
    btnAddCustomer: document.getElementById('btnAddCustomer'),
    settingsCustomerList: document.getElementById('settingsCustomerList'),

    kpiTotalProfit: document.getElementById('kpiTotalProfit'),
    kpiMargin: document.getElementById('kpiMargin'),
    kpiTotalSale: document.getElementById('kpiTotalSale'),
    kpiEntryCount: document.getElementById('kpiEntryCount'),
    kpiTotalCost: document.getElementById('kpiTotalCost'),
    kpiReceivedTotal: document.getElementById('kpiReceivedTotal'),
    kpiTotalBalance: document.getElementById('kpiTotalBalance'),
    kpiQtySplit: document.getElementById('kpiQtySplit'),

    formTitle: document.getElementById('formTitle'),
    entryForm: document.getElementById('entryForm'),
    editingId: document.getElementById('editingId'),
    stockAlertBanner: document.getElementById('stockAlertBanner'),
    entryDate: document.getElementById('entryDate'),
    entryCustomer: document.getElementById('entryCustomer'),
    customerDatalist: document.getElementById('customerDatalist'),
    quickCustomerChips: document.getElementById('quickCustomerChips'),
    entryProduct: document.getElementById('entryProduct'),
    productDatalist: document.getElementById('productDatalist'),
    quickProductChips: document.getElementById('quickProductChips'),
    btnQuickNewProd: document.getElementById('btnQuickNewProd'),
    entryQty: document.getElementById('entryQty'),
    entryBuyRate: document.getElementById('entryBuyRate'),
    entrySaleRate: document.getElementById('entrySaleRate'),
    entryStatus: document.getElementById('entryStatus'),
    entryPaidAmount: document.getElementById('entryPaidAmount'),
    entryNote: document.getElementById('entryNote'),
    btnSubmitEntry: document.getElementById('btnSubmitEntry'),
    btnCancelEdit: document.getElementById('btnCancelEdit'),

    prevCost: document.getElementById('prevCost'),
    prevSale: document.getElementById('prevSale'),
    prevProfit: document.getElementById('prevProfit'),
    prevBalance: document.getElementById('prevBalance'),

    filterSearch: document.getElementById('filterSearch'),
    filterCustomer: document.getElementById('filterCustomer'),
    filterProduct: document.getElementById('filterProduct'),
    filterStatus: document.getElementById('filterStatus'),
    btnViewGrouped: document.getElementById('btnViewGrouped'),
    btnViewAll: document.getElementById('btnViewAll'),

    sheetBody: document.getElementById('sheetBody'),
    mobileCards: document.getElementById('mobileCards'),
    emptyState: document.getElementById('emptyState'),
    sheetTotalsRow: document.getElementById('sheetTotalsRow'),
    footQty: document.getElementById('footQty'),
    footCost: document.getElementById('footCost'),
    footSale: document.getElementById('footSale'),
    footProfit: document.getElementById('footProfit'),
    footPaid: document.getElementById('footPaid'),
    footBalance: document.getElementById('footBalance'),

    customerListView: document.getElementById('customerListView'),
    custMenuSearch: document.getElementById('custMenuSearch'),
    customerNameCards: document.getElementById('customerNameCards'),
    customerDetailView: document.getElementById('customerDetailView'),
    btnBackToCustomers: document.getElementById('btnBackToCustomers'),
    custDetailName: document.getElementById('custDetailName'),
    btnCustAddUdhar: document.getElementById('btnCustAddUdhar'),
    btnCustReceivePay: document.getElementById('btnCustReceivePay'),
    btnListAddUdhar: document.getElementById('btnListAddUdhar'),

    udharModal: document.getElementById('udharModal'),
    btnCloseUdharModal: document.getElementById('btnCloseUdharModal'),
    btnCancelUdharModal: document.getElementById('btnCancelUdharModal'),
    udharModalForm: document.getElementById('udharModalForm'),
    umCustomer: document.getElementById('umCustomer'),
    umDate: document.getElementById('umDate'),
    umAmount: document.getElementById('umAmount'),
    umNote: document.getElementById('umNote'),
    cdTotalBill: document.getElementById('cdTotalBill'),
    cdTotalPaid: document.getElementById('cdTotalPaid'),
    cdTotalBalance: document.getElementById('cdTotalBalance'),
    cdSalesBody: document.getElementById('cdSalesBody'),
    cdPaymentsBody: document.getElementById('cdPaymentsBody'),

    payModal: document.getElementById('payModal'),
    btnClosePayModal: document.getElementById('btnClosePayModal'),
    btnCancelPayModal: document.getElementById('btnCancelPayModal'),
    payModalForm: document.getElementById('payModalForm'),
    pmCustomer: document.getElementById('pmCustomer'),
    pmOldBalance: document.getElementById('pmOldBalance'),
    pmNewBalance: document.getElementById('pmNewBalance'),
    pmTargetCustomer: document.getElementById('pmTargetCustomer'),
    pmTargetEntryId: document.getElementById('pmTargetEntryId'),
    pmDate: document.getElementById('pmDate'),
    pmAmount: document.getElementById('pmAmount'),
    pmNote: document.getElementById('pmNote'),

    productSummaryGrid: document.getElementById('productSummaryGrid'),
    btnClearAll: document.getElementById('btnClearAll'),
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);

      let products;
      if (Array.isArray(parsed?.products) && parsed.products.length) {
        products = parsed.products;
      } else if (parsed?.rates) {
        // Migrate v1 rates object to products array
        products = [
          { name: 'Low', buy: parsed.rates.Low?.buy ?? 80, sale: parsed.rates.Low?.sale ?? '' },
          { name: 'High', buy: parsed.rates.High?.buy ?? 85, sale: parsed.rates.High?.sale ?? '' },
        ];
      } else {
        products = structuredClone(DEFAULT_STATE.products);
      }

      return {
        products,
        customers: Array.isArray(parsed?.customers) && parsed.customers.length
          ? parsed.customers
          : [...DEFAULT_STATE.customers],
        entries: Array.isArray(parsed?.entries) ? parsed.entries : [],
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function setSyncBadge(text, cls) {
    if (!el.syncStatus) return;
    el.syncStatus.textContent = text;
    el.syncStatus.className = `sync-badge ${cls}`;
  }

  function syncSettingsToCloud() {
    if (!businessRef) return;
    businessRef.set(
      { products: state.products, customers: state.customers },
      { merge: true }
    ).catch((err) => {
      console.error('Firestore settings sync error:', err);
      setSyncBadge('Sync Error', 'sync-err');
    });
  }

  function syncEntryToCloud(entry) {
    if (!entriesColRef) return;
    entriesColRef.doc(entry.id).set(entry).catch((err) => {
      console.error('Firestore entry sync error:', err);
      setSyncBadge('Sync Error', 'sync-err');
    });
  }

  function deleteEntryFromCloud(id) {
    if (!entriesColRef) return;
    entriesColRef.doc(id).delete().catch((err) => {
      console.error('Firestore delete error:', err);
      setSyncBadge('Sync Error', 'sync-err');
    });
  }

  function clearAllFromCloud() {
    if (!entriesColRef || !businessRef) return;
    const batch = db.batch();
    for (const e of state.entries) {
      batch.delete(entriesColRef.doc(e.id));
    }
    batch.set(businessRef, {
      products: DEFAULT_STATE.products,
      customers: DEFAULT_STATE.customers,
    });
    batch.commit().catch((err) => console.error('Firestore clear error:', err));
  }

  function initFirebase() {
    const cfg = window.FIREBASE_CONFIG;
    if (!window.firebase || !cfg || !cfg.apiKey || cfg.apiKey === 'YOUR_API_KEY') {
      setSyncBadge('Local Only (Add Firebase)', 'sync-local');
      return;
    }

    try {
      if (!firebase.apps.length) {
        firebase.initializeApp(cfg);
      }
      db = firebase.firestore();
      db.enablePersistence({ synchronizeTabs: true }).catch(() => {});

      businessRef = db.collection('businesses').doc('main');
      entriesColRef = businessRef.collection('entries');

      setSyncBadge('Connecting...', 'sync-local');

      let seededEntries = false;

      businessRef.onSnapshot(
        (doc) => {
          if (doc.exists) {
            const data = doc.data();
            if (Array.isArray(data.products) && data.products.length) {
              state.products = data.products;
            }
            if (Array.isArray(data.customers) && data.customers.length) {
              state.customers = data.customers;
            }
            saveState();
            renderAll();
          } else {
            // First-time cloud setup: upload local products & customers
            syncSettingsToCloud();
          }
          setSyncBadge('Live Synced', 'sync-live');
        },
        (err) => {
          console.error('Firestore settings listener error:', err);
          setSyncBadge('Sync Error', 'sync-err');
        }
      );

      entriesColRef.onSnapshot(
        (snap) => {
          if (snap.empty && !seededEntries && state.entries.length > 0) {
            seededEntries = true;
            const batch = db.batch();
            for (const entry of state.entries) {
              batch.set(entriesColRef.doc(entry.id), entry);
            }
            batch.commit().catch((err) => console.error('Initial upload error:', err));
            return;
          }
          seededEntries = true;
          state.entries = snap.docs.map((d) => d.data());
          saveState();
          renderAll();
          setSyncBadge('Live Synced', 'sync-live');
        },
        (err) => {
          console.error('Firestore entries listener error:', err);
          setSyncBadge('Sync Error', 'sync-err');
        }
      );
    } catch (err) {
      console.error('Firebase init failed:', err);
      setSyncBadge('Sync Error', 'sync-err');
    }
  }

  function todayISO() {
    const d = new Date();
    const off = d.getTimezoneOffset();
    const local = new Date(d.getTime() - off * 60000);
    return local.toISOString().slice(0, 10);
  }

  function formatMoney(num) {
    const n = Number(num) || 0;
    const sign = n < 0 ? '-' : '';
    const abs = Math.abs(n);
    const formatted = Number.isInteger(abs)
      ? abs.toLocaleString('en-IN')
      : abs.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `${sign}₹${formatted}`;
  }

  function canonicalCustomerName(raw) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return '';
    const match = state.customers.find((c) => c.trim().toLowerCase() === trimmed.toLowerCase());
    return match || trimmed;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function productBadgeClass(name, type = 'sale') {
    if (type === 'udhar') return 'badge-udhar';
    const lower = String(name).toLowerCase();
    if (lower === 'low') return 'badge-low';
    if (lower === 'high') return 'badge-high';
    return 'badge-custom';
  }

  function statusBadgeClass(status) {
    if (status === 'Paid') return 'badge-paid';
    if (status === 'Balance') return 'badge-balance';
    return 'badge-pending';
  }

  function calcEntry(entry) {
    if (entry.type === 'udhar') {
      const totalSale = Number(entry.amount ?? entry.saleRate) || 0;
      const paidAmount = Math.max(0, Number(entry.paidAmount) || 0);
      const balance = Math.max(0, totalSale - paidAmount);
      return { totalCost: 0, totalSale, profit: 0, paidAmount, balance };
    }

    const qty = Number(entry.qty) || 0;
    const buyRate = Number(entry.buyRate) || 0;
    const saleRate = Number(entry.saleRate) || 0;
    const totalCost = qty * buyRate;
    const totalSale = qty * saleRate;
    const profit = totalSale - totalCost;

    let paidAmount;
    if (entry.paidAmount !== undefined && entry.paidAmount !== null && entry.paidAmount !== '') {
      paidAmount = Math.max(0, Number(entry.paidAmount) || 0);
    } else {
      paidAmount = entry.status === 'Paid' ? totalSale : 0;
    }

    const balance = Math.max(0, totalSale - paidAmount);
    return { totalCost, totalSale, profit, paidAmount, balance };
  }

  function getEntryPayments(entry) {
    if (Array.isArray(entry.payments)) return entry.payments;
    const { paidAmount } = calcEntry(entry);
    if (paidAmount > 0) {
      return [{ id: 'init', date: entry.date, amount: paidAmount, note: 'Initial' }];
    }
    return [];
  }

  function getFilteredEntries() {
    const search = el.filterSearch.value.trim().toLowerCase();
    const cust = el.filterCustomer.value;
    const prod = el.filterProduct.value;
    const status = el.filterStatus.value;

    return state.entries
      .filter((item) => {
        if (cust !== 'ALL' && String(item.customer || '').trim().toLowerCase() !== cust.toLowerCase()) return false;
        if (prod !== 'ALL' && item.product !== prod) return false;
        if (status !== 'ALL' && item.status !== status) return false;
        if (search) {
          const hay = `${item.customer} ${item.product} ${item.note || ''} ${item.date}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.date + b.createdAt).localeCompare(a.date + a.createdAt));
  }

  function syncPaidAmountWithStatus() {
    const qty = Number(el.entryQty.value) || 0;
    const sale = Number(el.entrySaleRate.value) || 0;
    const totalSale = qty * sale;
    const status = el.entryStatus.value;

    if (status === 'Paid') {
      el.entryPaidAmount.value = totalSale;
      el.entryPaidAmount.readOnly = true;
    } else if (status === 'Pending') {
      el.entryPaidAmount.value = 0;
      el.entryPaidAmount.readOnly = true;
    } else {
      el.entryPaidAmount.readOnly = false;
    }
    updateLivePreview();
  }

  function selectProduct(productName, applyDefaultRates = true) {
    el.entryProduct.value = productName;
    if (applyDefaultRates) {
      const found = state.products.find((p) => p.name.toLowerCase() === productName.toLowerCase());
      if (found) {
        el.entryBuyRate.value = found.buy;
        el.entrySaleRate.value = found.sale !== '' && found.sale !== null && found.sale !== undefined ? found.sale : '';
      }
    }
    renderProductControls();
    syncPaidAmountWithStatus();
  }

  function getStockStatus(productName, extraQty = 0) {
    const prod = state.products.find((p) => p.name.toLowerCase() === productName.toLowerCase());
    const purchased = prod ? Number(prod.stock) || 0 : 0;
    const editId = el.editingId.value;
    let sold = 0;
    for (const e of state.entries) {
      if (e.type === 'udhar' || e.id === editId) continue;
      if (e.product.toLowerCase() === productName.toLowerCase()) {
        sold += Number(e.qty) || 0;
      }
    }
    const remaining = purchased - sold;
    const isOver = purchased > 0 && extraQty > remaining;
    return { purchased, sold, remaining, isOver };
  }

  function updateStockAlertBanner() {
    const prodName = el.entryProduct.value.trim();
    const qty = Math.max(0, parseInt(el.entryQty.value, 10) || 0);
    if (!prodName) {
      el.stockAlertBanner.classList.add('hidden');
      return;
    }
    const { purchased, sold, remaining, isOver } = getStockStatus(prodName, qty);
    if (isOver) {
      el.stockAlertBanner.textContent =
        `⚠ Stock Alert: "${prodName}" sirf ${Math.max(0, remaining)} pcs bacha hai (Liya: ${purchased}, Becha: ${sold}). Aap ${qty} pcs bech rahe ho!`;
      el.stockAlertBanner.classList.remove('hidden');
    } else {
      el.stockAlertBanner.classList.add('hidden');
    }
  }

  function updateLivePreview() {
    const qty = Number(el.entryQty.value) || 0;
    const buy = Number(el.entryBuyRate.value) || 0;
    const sale = Number(el.entrySaleRate.value) || 0;
    const cost = qty * buy;
    const totalSale = qty * sale;
    const profit = totalSale - cost;
    const paid = Number(el.entryPaidAmount.value) || 0;
    const balance = Math.max(0, totalSale - paid);

    el.prevCost.textContent = formatMoney(cost);
    el.prevSale.textContent = formatMoney(totalSale);
    el.prevProfit.textContent = formatMoney(profit);
    el.prevProfit.className = profit >= 0 ? 'profit-pos' : 'profit-neg';
    el.prevBalance.textContent = formatMoney(balance);
    el.prevBalance.className = balance > 0 ? 'balance-due' : 'profit-pos';
    updateStockAlertBanner();
  }

  function renderSettings() {
    el.settingsProductList.innerHTML = state.products
      .map(
        (p, idx) => {
          const stock = Number(p.stock) || 0;
          const totalPurchase = stock * (Number(p.buy) || 0);
          return `
        <div class="prod-setting-item" data-prod-index="${idx}">
          <span class="badge ${productBadgeClass(p.name)}">${escapeHtml(p.name)}</span>
          <label>
            Buy ₹
            <input type="number" class="set-prod-buy" value="${escapeHtml(p.buy)}" min="0" step="0.01" />
          </label>
          <label>
            Sale ₹
            <input type="number" class="set-prod-sale" value="${escapeHtml(p.sale)}" min="0" step="0.01" placeholder="Sale" />
          </label>
          <label>
            Qty Liya
            <input type="number" class="set-prod-stock" value="${stock}" min="0" step="1" />
          </label>
          <span class="prod-cost-tag">Cost: <strong>${formatMoney(totalPurchase)}</strong></span>
          <button type="button" class="btn-icon del" data-remove-product="${idx}" title="Remove product">&times;</button>
        </div>`;
        }
      )
      .join('');

    el.settingsCustomerList.innerHTML = state.customers
      .map(
        (name) => `
        <span class="chip">
          ${escapeHtml(name)}
          <button type="button" data-remove-customer="${escapeHtml(name)}" title="Remove">&times;</button>
        </span>`
      )
      .join('');
  }

  function getSoldQtyMap() {
    const map = new Map();
    for (const e of state.entries) {
      if (e.type === 'udhar') continue;
      map.set(e.product, (map.get(e.product) || 0) + (Number(e.qty) || 0));
    }
    return map;
  }

  function renderProductControls() {
    const currentProd = el.entryProduct.value.trim();
    const soldMap = getSoldQtyMap();

    el.productDatalist.innerHTML = state.products
      .map((p) => `<option value="${escapeHtml(p.name)}"></option>`)
      .join('');

    el.quickProductChips.innerHTML = state.products
      .map((p) => {
        const active = p.name.toLowerCase() === currentProd.toLowerCase() ? 'active' : '';
        const stock = Number(p.stock) || 0;
        const sold = soldMap.get(p.name) || 0;
        const rem = stock - sold;
        const stockText = stock > 0 ? ` • Stock: ${rem}` : '';
        const lowCls = stock > 0 && rem <= 0 ? 'chip-low-stock' : '';
        return `<button type="button" class="quick-chip ${active} ${lowCls}" data-pick-product="${escapeHtml(p.name)}">${escapeHtml(p.name)} (₹${p.buy}${stockText})</button>`;
      })
      .join('');

    const prevFilter = el.filterProduct.value;
    const allProds = Array.from(
      new Set([...state.products.map((p) => p.name), ...state.entries.map((e) => e.product)])
    );
    el.filterProduct.innerHTML =
      '<option value="ALL">All Products</option>' +
      allProds.map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join('');
    if (allProds.includes(prevFilter)) {
      el.filterProduct.value = prevFilter;
    }
  }

  function renderCustomerControls() {
    const currentCustomerVal = el.entryCustomer.value.trim();

    el.customerDatalist.innerHTML = state.customers
      .map((c) => `<option value="${escapeHtml(c)}"></option>`)
      .join('');

    el.quickCustomerChips.innerHTML = state.customers
      .map((c) => {
        const active = c.toLowerCase() === currentCustomerVal.toLowerCase() ? 'active' : '';
        return `<button type="button" class="quick-chip ${active}" data-pick-customer="${escapeHtml(c)}">${escapeHtml(c)}</button>`;
      })
      .join('');

    const prevFilter = el.filterCustomer.value;
    const custMap = new Map();
    for (const c of [...state.customers, ...state.entries.map((e) => e.customer)]) {
      const trimmed = String(c || '').trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (!custMap.has(key)) custMap.set(key, trimmed);
    }
    const allNames = Array.from(custMap.values()).sort((a, b) => a.localeCompare(b));

    el.filterCustomer.innerHTML =
      '<option value="ALL">All Customers</option>' +
      allNames.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');

    if (allNames.includes(prevFilter)) {
      el.filterCustomer.value = prevFilter;
    }
  }

  function renderKPIs() {
    let totalCost = 0;
    let totalSale = 0;
    let totalPaid = 0;
    let totalBalance = 0;
    let totalQty = 0;
    const prodQtyMap = new Map();

    for (const item of state.entries) {
      const { totalCost: c, totalSale: s, paidAmount, balance } = calcEntry(item);
      if (item.type !== 'udhar') {
        const q = Number(item.qty) || 0;
        totalCost += c;
        totalSale += s;
        totalQty += q;
        prodQtyMap.set(item.product, (prodQtyMap.get(item.product) || 0) + q);
      }
      totalPaid += paidAmount;
      totalBalance += balance;
    }

    const totalProfit = totalSale - totalCost;
    const margin = totalSale > 0 ? ((totalProfit / totalSale) * 100).toFixed(1) : '0.0';

    el.kpiTotalProfit.textContent = formatMoney(totalProfit);
    el.kpiTotalProfit.className = `kpi-value ${totalProfit >= 0 ? 'profit-pos' : 'profit-neg'}`;
    el.kpiMargin.textContent = `${margin}% profit margin`;
    el.kpiTotalSale.textContent = formatMoney(totalSale);
    el.kpiEntryCount.textContent = `${state.entries.length} ${state.entries.length === 1 ? 'entry' : 'entries'}`;
    el.kpiTotalCost.textContent = formatMoney(totalCost);
    el.kpiReceivedTotal.textContent = `${formatMoney(totalPaid)} received`;
    el.kpiTotalBalance.textContent = formatMoney(totalBalance);
    el.kpiTotalBalance.className = `kpi-value ${totalBalance > 0 ? 'balance-due' : 'profit-pos'}`;

    const splitParts = Array.from(prodQtyMap.entries()).map(([name, q]) => `${name}: ${q}`);
    el.kpiQtySplit.textContent = splitParts.length ? `Qty (${totalQty}): ${splitParts.join(' • ')}` : 'Total Qty: 0';
  }

  function groupEntriesByCustomer(rows) {
    const groups = new Map();
    for (const item of rows) {
      const rawName = String(item.customer || '').trim();
      const key = rawName.toLowerCase();
      if (!groups.has(key)) {
        groups.set(key, {
          customer: rawName,
          latestDate: item.date,
          items: [],
          qty: 0,
          totalCost: 0,
          totalSale: 0,
          profit: 0,
          paidAmount: 0,
          balance: 0,
          udharCount: 0,
          saleLabels: [],
        });
      }
      const g = groups.get(key);
      if (item.date > g.latestDate) g.latestDate = item.date;
      g.items.push(item);

      const { totalCost, totalSale, profit, paidAmount, balance } = calcEntry(item);
      g.totalCost += totalCost;
      g.totalSale += totalSale;
      g.profit += profit;
      g.paidAmount += paidAmount;
      g.balance += balance;

      if (item.type === 'udhar') {
        g.udharCount += 1;
      } else {
        const q = Number(item.qty) || 0;
        g.qty += q;
        g.saleLabels.push(`${item.product} (${q})`);
      }
    }

    return Array.from(groups.values()).map((g) => {
      g.status = g.balance <= 0 ? 'Paid' : g.paidAmount > 0 ? 'Balance' : 'Pending';
      return g;
    });
  }

  function renderSheet() {
    const rows = getFilteredEntries();
    el.emptyState.classList.toggle('hidden', rows.length > 0);
    el.sheetTotalsRow.classList.toggle('hidden', rows.length === 0);

    let sumQty = 0;
    let sumCost = 0;
    let sumSale = 0;
    let sumProfit = 0;
    let sumPaid = 0;
    let sumBalance = 0;

    if (sheetViewMode === 'grouped') {
      const groups = groupEntriesByCustomer(rows);

      el.sheetBody.innerHTML = groups
        .map((g, idx) => {
          sumQty += g.qty;
          sumCost += g.totalCost;
          sumSale += g.totalSale;
          sumProfit += g.profit;
          sumPaid += g.paidAmount;
          sumBalance += g.balance;

          const profitCls = g.profit >= 0 ? 'profit-pos' : 'profit-neg';
          const statusBadge = statusBadgeClass(g.status);
          const descParts = [];
          if (g.udharCount > 0) descParts.push('Purana Udhar');
          if (g.saleLabels.length) descParts.push(g.saleLabels.join(', '));

          return `
            <tr>
              <td>${idx + 1}</td>
              <td>${escapeHtml(g.latestDate)}</td>
              <td><strong>${escapeHtml(g.customer)}</strong></td>
              <td><span class="note-line" style="max-width:220px;" title="${escapeHtml(descParts.join(' + '))}">${escapeHtml(descParts.join(' + '))}</span></td>
              <td class="num">${g.qty || '—'}</td>
              <td class="num">—</td>
              <td class="num">—</td>
              <td class="num">${formatMoney(g.totalCost)}</td>
              <td class="num">${formatMoney(g.totalSale)}</td>
              <td class="num ${profitCls}">${formatMoney(g.profit)}</td>
              <td class="num">${formatMoney(g.paidAmount)}</td>
              <td class="num ${g.balance > 0 ? 'balance-due' : ''}">${formatMoney(g.balance)}</td>
              <td><span class="badge ${statusBadge}">${escapeHtml(g.status)}</span></td>
              <td class="actions-col">
                ${g.balance > 0 ? `<button type="button" class="btn-icon pay" data-receive-customer="${escapeHtml(g.customer)}" title="Paisa Jama (Minus Balance)">+₹</button>` : ''}
                <button type="button" class="btn-icon" data-inspect-customer="${escapeHtml(g.customer)}" title="See all ${g.items.length} entries">(${g.items.length})</button>
              </td>
            </tr>`;
        })
        .join('');

      el.mobileCards.innerHTML = groups
        .map((g, idx) => {
          const profitCls = g.profit >= 0 ? 'profit-pos' : 'profit-neg';
          const statusBadge = statusBadgeClass(g.status);
          const descParts = [];
          if (g.udharCount > 0) descParts.push('Purana Udhar');
          if (g.saleLabels.length) descParts.push(g.saleLabels.join(', '));

          const subHtml = g.items
            .map((item) => {
              const c = calcEntry(item);
              const isU = item.type === 'udhar';
              return `
                <div class="m-sub-item">
                  <div>
                    <strong>${isU ? 'Purana Udhar' : `${escapeHtml(item.product)} (${item.qty} pcs)`}</strong>
                    <span class="m-card-date">${escapeHtml(item.date)} &bull; Bal: ${formatMoney(c.balance)}</span>
                  </div>
                  <div style="display:flex;gap:4px;">
                    ${isU ? '' : `<button type="button" class="btn-icon" data-edit="${item.id}">Edit</button>`}
                    <button type="button" class="btn-icon del" data-delete="${item.id}">Del</button>
                  </div>
                </div>`;
            })
            .join('');

          return `
            <article class="m-card">
              <div class="m-card-top">
                <div class="m-card-title">
                  <span>${escapeHtml(g.customer)}</span>
                  <span class="badge badge-custom">${g.items.length} ${g.items.length === 1 ? 'bill' : 'bills'}</span>
                </div>
                <span class="m-card-date">${escapeHtml(g.latestDate)}</span>
              </div>
              <div class="m-card-date" style="margin-bottom:6px;">${escapeHtml(descParts.join(' + '))}</div>
              <div class="m-card-grid">
                <div><span>Total Qty</span><strong>${g.qty} pcs</strong></div>
                <div><span>Total Bill</span><strong>${formatMoney(g.totalSale)}</strong></div>
                <div><span>Profit</span><strong class="${profitCls}">${formatMoney(g.profit)}</strong></div>
                <div><span>Paid (Jama)</span><strong>${formatMoney(g.paidAmount)}</strong></div>
                <div><span>Balance</span><strong class="${g.balance > 0 ? 'balance-due' : ''}">${formatMoney(g.balance)}</strong></div>
                <div><span>Status</span><strong class="${g.balance > 0 ? 'balance-due' : 'profit-pos'}">${escapeHtml(g.status)}</strong></div>
              </div>
              <div class="m-card-bottom">
                <button type="button" class="btn-icon" data-toggle-sub="sub_${idx}">Details (${g.items.length})</button>
                <div class="m-card-actions">
                  ${g.balance > 0 ? `<button type="button" class="btn-icon pay" data-receive-customer="${escapeHtml(g.customer)}">+₹ Jama</button>` : ''}
                </div>
              </div>
              <div id="sub_${idx}" class="m-sub-list hidden">${subHtml}</div>
            </article>`;
        })
        .join('');

      el.footQty.textContent = sumQty.toLocaleString('en-IN');
      el.footCost.textContent = formatMoney(sumCost);
      el.footSale.textContent = formatMoney(sumSale);
      el.footProfit.textContent = formatMoney(sumProfit);
      el.footProfit.className = `num ${sumProfit >= 0 ? 'profit-pos' : 'profit-neg'}`;
      el.footPaid.textContent = formatMoney(sumPaid);
      el.footBalance.textContent = formatMoney(sumBalance);
      el.footBalance.className = `num ${sumBalance > 0 ? 'balance-due' : ''}`;
      return;
    }

    el.sheetBody.innerHTML = rows
      .map((item, idx) => {
        const { totalCost, totalSale, profit, paidAmount, balance } = calcEntry(item);
        const isUdhar = item.type === 'udhar';
        const qty = isUdhar ? 0 : (Number(item.qty) || 0);
        sumQty += qty;
        sumCost += totalCost;
        sumSale += totalSale;
        sumProfit += profit;
        sumPaid += paidAmount;
        sumBalance += balance;

        const prodBadge = productBadgeClass(item.product, item.type);
        const statusBadge = statusBadgeClass(item.status);
        const profitCls = profit >= 0 ? 'profit-pos' : 'profit-neg';

        return `
          <tr>
            <td>${idx + 1}</td>
            <td>${escapeHtml(item.date)}</td>
            <td>
              <strong>${escapeHtml(item.customer)}</strong>
              ${item.note ? `<span class="note-line" title="${escapeHtml(item.note)}">${escapeHtml(item.note)}</span>` : ''}
            </td>
            <td><span class="badge ${prodBadge}">${isUdhar ? 'Purana Udhar' : escapeHtml(item.product)}</span></td>
            <td class="num">${isUdhar ? '—' : qty}</td>
            <td class="num">${isUdhar ? '—' : formatMoney(item.buyRate)}</td>
            <td class="num">${isUdhar ? '—' : formatMoney(item.saleRate)}</td>
            <td class="num">${formatMoney(totalCost)}</td>
            <td class="num">${formatMoney(totalSale)}</td>
            <td class="num ${profitCls}">${formatMoney(profit)}</td>
            <td class="num">${formatMoney(paidAmount)}</td>
            <td class="num ${balance > 0 ? 'balance-due' : ''}">${formatMoney(balance)}</td>
            <td>
              <button type="button" class="badge ${statusBadge}" data-toggle-status="${item.id}" title="Click to mark Paid / Pending">
                ${escapeHtml(item.status)}
              </button>
            </td>
            <td class="actions-col">
              ${balance > 0 ? `<button type="button" class="btn-icon pay" data-receive-entry="${item.id}" title="Paisa Jama (Minus Balance)">+₹</button>` : ''}
              ${isUdhar ? '' : `<button type="button" class="btn-icon" data-edit="${item.id}" title="Edit">&#9998;</button>`}
              <button type="button" class="btn-icon del" data-delete="${item.id}" title="Delete">&#128465;</button>
            </td>
          </tr>`;
      })
      .join('');

    el.footQty.textContent = sumQty.toLocaleString('en-IN');
    el.footCost.textContent = formatMoney(sumCost);
    el.footSale.textContent = formatMoney(sumSale);
    el.footProfit.textContent = formatMoney(sumProfit);
    el.footProfit.className = `num ${sumProfit >= 0 ? 'profit-pos' : 'profit-neg'}`;
    el.footPaid.textContent = formatMoney(sumPaid);
    el.footBalance.textContent = formatMoney(sumBalance);
    el.footBalance.className = `num ${sumBalance > 0 ? 'balance-due' : ''}`;

    // Mobile cards
    el.mobileCards.innerHTML = rows
      .map((item) => {
        const { totalCost, totalSale, profit, paidAmount, balance } = calcEntry(item);
        const isUdhar = item.type === 'udhar';
        const prodBadge = productBadgeClass(item.product, item.type);
        const statusBadge = statusBadgeClass(item.status);
        const profitCls = profit >= 0 ? 'profit-pos' : 'profit-neg';

        return `
          <article class="m-card">
            <div class="m-card-top">
              <div class="m-card-title">
                <span>${escapeHtml(item.customer)}</span>
                <span class="badge ${prodBadge}">${isUdhar ? 'Purana Udhar' : escapeHtml(item.product)}</span>
              </div>
              <span class="m-card-date">${escapeHtml(item.date)}</span>
            </div>
            <div class="m-card-grid">
              <div><span>Qty</span><strong>${isUdhar ? '—' : `${item.qty} pcs`}</strong></div>
              <div><span>Buy / Sale</span><strong>${isUdhar ? 'Old Udhar' : `${formatMoney(item.buyRate)} / ${formatMoney(item.saleRate)}`}</strong></div>
              <div><span>Profit</span><strong class="${profitCls}">${formatMoney(profit)}</strong></div>
              <div><span>Total Sale</span><strong>${formatMoney(totalSale)}</strong></div>
              <div><span>Paid (Jama)</span><strong>${formatMoney(paidAmount)}</strong></div>
              <div><span>Balance</span><strong class="${balance > 0 ? 'balance-due' : ''}">${formatMoney(balance)}</strong></div>
            </div>
            ${item.note ? `<div class="m-card-date" style="margin-bottom:8px;">Note: ${escapeHtml(item.note)}</div>` : ''}
            <div class="m-card-bottom">
              <button type="button" class="badge ${statusBadge}" data-toggle-status="${item.id}">
                ${escapeHtml(item.status)} (tap to settle)
              </button>
              <div class="m-card-actions">
                ${balance > 0 ? `<button type="button" class="btn-icon pay" data-receive-entry="${item.id}">+₹ Jama</button>` : ''}
                ${isUdhar ? '' : `<button type="button" class="btn-icon" data-edit="${item.id}">Edit</button>`}
                <button type="button" class="btn-icon del" data-delete="${item.id}">Delete</button>
              </div>
            </div>
          </article>`;
      })
      .join('');
  }

  function renderCustomerSummary() {
    if (selectedCustomer) {
      renderCustomerDetail(selectedCustomer);
      return;
    }

    el.customerListView.classList.remove('hidden');
    el.customerDetailView.classList.add('hidden');

    const map = new Map();
    for (const c of state.customers) {
      const key = c.trim().toLowerCase();
      if (!map.has(key)) {
        map.set(key, { name: c.trim(), count: 0, sale: 0, paid: 0, balance: 0 });
      }
    }
    for (const item of state.entries) {
      const rawName = String(item.customer || '').trim();
      const key = rawName.toLowerCase();
      if (!map.has(key)) {
        map.set(key, { name: rawName, count: 0, sale: 0, paid: 0, balance: 0 });
      }
      const rec = map.get(key);
      const { totalSale, paidAmount, balance } = calcEntry(item);
      rec.count += 1;
      rec.sale += totalSale;
      rec.paid += paidAmount;
      rec.balance += balance;
    }

    const q = (el.custMenuSearch?.value || '').trim().toLowerCase();
    const list = Array.from(map.values())
      .filter((r) => !q || r.name.toLowerCase().includes(q))
      .sort((a, b) => b.balance - a.balance || a.name.localeCompare(b.name));

    if (!list.length) {
      el.customerNameCards.innerHTML = '<p class="hint">No customers found.</p>';
      return;
    }

    el.customerNameCards.innerHTML = list
      .map(
        (r) => `
        <button type="button" class="cust-name-card" data-open-customer="${escapeHtml(r.name)}">
          <div>
            <div class="cust-card-name">${escapeHtml(r.name)}</div>
            <div class="cust-card-meta">${r.count} ${r.count === 1 ? 'bill' : 'bills'} &bull; Total: ${formatMoney(r.sale)}</div>
          </div>
          <div class="cust-card-bal">
            <strong class="${r.balance > 0 ? 'balance-due' : 'profit-pos'}">${formatMoney(r.balance)}</strong>
            <small>${r.balance > 0 ? 'Baki Hai' : 'Clear'}</small>
          </div>
        </button>`
      )
      .join('');
  }

  function renderCustomerDetail(name) {
    el.customerListView.classList.add('hidden');
    el.customerDetailView.classList.remove('hidden');
    el.custDetailName.textContent = name;

    const custEntries = state.entries
      .filter((e) => e.customer.toLowerCase() === name.toLowerCase())
      .sort((a, b) => (b.date + b.createdAt).localeCompare(a.date + a.createdAt));

    let totalBill = 0;
    let totalPaid = 0;
    let totalBalance = 0;
    const allPayments = [];

    el.cdSalesBody.innerHTML = custEntries.length
      ? custEntries
          .map((item) => {
            const { totalSale, paidAmount, balance } = calcEntry(item);
            const isUdhar = item.type === 'udhar';
            totalBill += totalSale;
            totalPaid += paidAmount;
            totalBalance += balance;

            for (const p of getEntryPayments(item)) {
              allPayments.push({
                date: p.date,
                ref: isUdhar ? 'Purana Udhar' : `${item.product} (${item.qty} pcs)`,
                amount: Number(p.amount) || 0,
                note: p.note || '',
              });
            }

            return `
              <tr>
                <td>${escapeHtml(item.date)}</td>
                <td>
                  <span class="badge ${productBadgeClass(item.product, item.type)}">${isUdhar ? 'Purana Udhar' : escapeHtml(item.product)}</span>
                  ${item.note ? `<span class="note-line">${escapeHtml(item.note)}</span>` : ''}
                </td>
                <td class="num">${isUdhar ? '—' : item.qty}</td>
                <td class="num">${isUdhar ? '—' : formatMoney(item.saleRate)}</td>
                <td class="num">${formatMoney(totalSale)}</td>
                <td class="num">${formatMoney(paidAmount)}</td>
                <td class="num ${balance > 0 ? 'balance-due' : ''}">${formatMoney(balance)}</td>
                <td><span class="badge ${statusBadgeClass(item.status)}">${escapeHtml(item.status)}</span></td>
              </tr>`;
          })
          .join('')
      : '<tr><td colspan="8" style="text-align:center;color:#64748b;padding:18px;">Abhi koi maal nahi diya hai.</td></tr>';

    allPayments.sort((a, b) => b.date.localeCompare(a.date));
    el.cdPaymentsBody.innerHTML = allPayments.length
      ? allPayments
          .map(
            (p) => `
            <tr>
              <td>${escapeHtml(p.date)}</td>
              <td>${escapeHtml(p.ref)}</td>
              <td class="num profit-pos">${formatMoney(p.amount)}</td>
              <td>${p.note ? escapeHtml(p.note) : '—'}</td>
            </tr>`
          )
          .join('')
      : '<tr><td colspan="4" style="text-align:center;color:#64748b;padding:18px;">Abhi koi payment history nahi hai.</td></tr>';

    el.cdTotalBill.textContent = formatMoney(totalBill);
    el.cdTotalPaid.textContent = formatMoney(totalPaid);
    el.cdTotalBalance.textContent = formatMoney(totalBalance);
    el.cdTotalBalance.className = totalBalance > 0 ? 'balance-due' : 'profit-pos';
    el.btnCustReceivePay.disabled = totalBalance <= 0;
  }

  function renderProductSummary() {
    const stats = new Map();
    for (const p of state.products) {
      stats.set(p.name, {
        name: p.name,
        defaultBuy: Number(p.buy) || 0,
        defaultSale: p.sale,
        purchasedQty: Number(p.stock) || 0,
        qty: 0,
        cost: 0,
        sale: 0,
        profit: 0,
        count: 0,
      });
    }

    for (const item of state.entries) {
      if (item.type === 'udhar') continue;
      if (!stats.has(item.product)) {
        stats.set(item.product, {
          name: item.product,
          defaultBuy: Number(item.buyRate) || 0,
          defaultSale: item.saleRate,
          purchasedQty: 0,
          qty: 0,
          cost: 0,
          sale: 0,
          profit: 0,
          count: 0,
        });
      }
      const target = stats.get(item.product);
      const { totalCost, totalSale, profit } = calcEntry(item);
      target.count += 1;
      target.qty += Number(item.qty) || 0;
      target.cost += totalCost;
      target.sale += totalSale;
      target.profit += profit;
    }

    el.productSummaryGrid.innerHTML = Array.from(stats.values())
      .map((s) => {
        const avgSale = s.qty > 0 ? s.sale / s.qty : 0;
        const totalPurchaseCost = s.purchasedQty * s.defaultBuy;
        const remainingStock = s.purchasedQty - s.qty;
        return `
          <article class="prod-stat-card">
            <h3>
              <span class="badge ${productBadgeClass(s.name)}">${escapeHtml(s.name)}</span>
              <small style="font-weight:500;color:var(--text-muted)">Buy: ₹${s.defaultBuy}/pc</small>
            </h3>
            <div class="stat-rows">
              <div class="stat-row"><span>Qty Liya (Purchased)</span><strong>${s.purchasedQty} pcs</strong></div>
              <div class="stat-row"><span>Total Purchase Cost (Liya)</span><strong>${formatMoney(totalPurchaseCost)}</strong></div>
              <div class="stat-row"><span>Qty Becha (Sold)</span><strong>${s.qty} pcs (${s.count} entries)</strong></div>
              <div class="stat-row">
                <span>Bacha Hua Stock (Remaining)</span>
                <strong class="${remainingStock < 0 ? 'profit-neg' : ''}">${remainingStock} pcs</strong>
              </div>
              <div class="stat-row"><span>Avg Sale Rate</span><strong>${formatMoney(avgSale)}/pc</strong></div>
              <div class="stat-row"><span>Total Sale (Becha)</span><strong>${formatMoney(s.sale)}</strong></div>
              <div class="stat-row">
                <span>Net Profit (on Sold)</span>
                <strong class="${s.profit >= 0 ? 'profit-pos' : 'profit-neg'}">${formatMoney(s.profit)}</strong>
              </div>
            </div>
          </article>`;
      })
      .join('');
  }

  function renderAll() {
    renderSettings();
    renderProductControls();
    renderCustomerControls();
    renderKPIs();
    renderSheet();
    renderCustomerSummary();
    renderProductSummary();
  }

  function resetForm() {
    el.editingId.value = '';
    el.formTitle.textContent = '+ New Entry (Hisab Likhe)';
    el.btnSubmitEntry.textContent = 'Add to Sheet';
    el.btnCancelEdit.classList.add('hidden');
    el.entryDate.value = todayISO();
    el.entryCustomer.value = '';
    el.entryQty.value = 1;
    el.entryStatus.value = 'Paid';
    el.entryNote.value = '';

    const firstProd = state.products[0]?.name || 'Low';
    selectProduct(firstProd, true);
    renderCustomerControls();
    syncPaidAmountWithStatus();
  }

  function closeSideDrawer() {
    el.sideDrawerBackdrop.classList.add('hidden');
  }

  function navigateTo(pageName) {
    activePage = pageName;
    document.querySelectorAll('.nav-item').forEach((b) => {
      b.classList.toggle('active', b.dataset.page === pageName);
    });
    el.pageSheet.classList.toggle('hidden', pageName !== 'sheet');
    el.pageCustomers.classList.toggle('hidden', pageName !== 'customers');
    el.pageProducts.classList.toggle('hidden', pageName !== 'products');
    el.pageSettings.classList.toggle('hidden', pageName !== 'settings');
    el.btnExportCsv.classList.toggle('hidden', pageName === 'customers');
    closeSideDrawer();
  }

  function updateQuickProdPreview() {
    const buy = Number(el.qpBuy.value) || 0;
    const stock = Number(el.qpStock.value) || 0;
    el.qpPerPcs.textContent = formatMoney(buy);
    el.qpTotalCost.textContent = formatMoney(buy * stock);
  }

  function addOrUpdateProduct(nameInput, buyInput, saleInput, stockInput) {
    const name = nameInput.value.trim();
    const buy = parseFloat(buyInput.value);
    const saleRaw = saleInput.value.trim();
    const sale = saleRaw === '' ? '' : parseFloat(saleRaw);
    const stock = Math.max(0, parseInt(stockInput.value, 10) || 0);

    if (!name) {
      nameInput.focus();
      return false;
    }
    if (Number.isNaN(buy)) {
      alert('Please enter a valid Buy Price (₹).');
      buyInput.focus();
      return false;
    }

    const existing = state.products.find((p) => p.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      existing.buy = buy;
      existing.sale = Number.isNaN(sale) ? '' : sale;
      existing.stock = (Number(existing.stock) || 0) + stock;
    } else {
      state.products.push({ name, buy, sale: Number.isNaN(sale) ? '' : sale, stock });
    }

    nameInput.value = '';
    buyInput.value = '';
    saleInput.value = '';
    stockInput.value = '0';
    saveState();
    syncSettingsToCloud();
    renderAll();
    if (!el.editingId.value) {
      selectProduct(name, true);
    }
    return true;
  }

  // Side Drawer & Navigation Events
  el.btnMenuOpen.addEventListener('click', () => {
    el.sideDrawerBackdrop.classList.remove('hidden');
  });
  el.btnMenuClose.addEventListener('click', closeSideDrawer);
  el.sideDrawerBackdrop.addEventListener('click', (e) => {
    if (e.target === el.sideDrawerBackdrop) closeSideDrawer();
  });

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigateTo(btn.dataset.page);
    });
  });

  [el.qpBuy, el.qpStock].forEach((inp) => inp.addEventListener('input', updateQuickProdPreview));

  el.btnSaveQuickProd.addEventListener('click', () => {
    if (addOrUpdateProduct(el.qpName, el.qpBuy, el.qpSale, el.qpStock)) {
      updateQuickProdPreview();
    }
  });

  el.btnQuickNewProd.addEventListener('click', () => {
    navigateTo('products');
    updateQuickProdPreview();
    el.qpName.focus();
  });

  el.settingsProductList.addEventListener('change', (e) => {
    const row = e.target.closest('.prod-setting-item');
    if (!row) return;
    const idx = Number(row.dataset.prodIndex);
    const prod = state.products[idx];
    if (!prod) return;

    const buyVal = parseFloat(row.querySelector('.set-prod-buy').value);
    const saleStr = row.querySelector('.set-prod-sale').value.trim();
    const saleVal = saleStr === '' ? '' : parseFloat(saleStr);
    const stockVal = Math.max(0, parseInt(row.querySelector('.set-prod-stock').value, 10) || 0);

    if (!Number.isNaN(buyVal)) prod.buy = buyVal;
    prod.sale = Number.isNaN(saleVal) ? '' : saleVal;
    prod.stock = stockVal;
    saveState();
    syncSettingsToCloud();
    renderSettings();
    renderProductControls();
    renderProductSummary();
  });

  el.settingsProductList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-product]');
    if (!btn) return;
    if (state.products.length <= 1) {
      alert('At least 1 product must remain.');
      return;
    }
    const idx = Number(btn.dataset.removeProduct);
    state.products.splice(idx, 1);
    saveState();
    syncSettingsToCloud();
    renderAll();
  });

  el.btnAddCustomer.addEventListener('click', () => {
    const name = el.newCustomerInput.value.trim();
    if (!name) return;
    if (!state.customers.some((c) => c.toLowerCase() === name.toLowerCase())) {
      state.customers.push(name);
      saveState();
      syncSettingsToCloud();
      renderAll();
    }
    el.newCustomerInput.value = '';
  });

  el.settingsCustomerList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-customer]');
    if (!btn) return;
    const name = btn.dataset.removeCustomer;
    state.customers = state.customers.filter((c) => c !== name);
    saveState();
    syncSettingsToCloud();
    renderAll();
  });

  el.quickCustomerChips.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pick-customer]');
    if (!btn) return;
    el.entryCustomer.value = btn.dataset.pickCustomer;
    renderCustomerControls();
  });

  el.quickProductChips.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pick-product]');
    if (!btn) return;
    selectProduct(btn.dataset.pickProduct, true);
  });

  el.entryCustomer.addEventListener('input', renderCustomerControls);

  el.entryProduct.addEventListener('input', () => {
    const typed = el.entryProduct.value.trim();
    const match = state.products.find((p) => p.name.toLowerCase() === typed.toLowerCase());
    if (match) {
      el.entryBuyRate.value = match.buy;
      if (match.sale !== '' && match.sale !== null && match.sale !== undefined) {
        el.entrySaleRate.value = match.sale;
      }
      syncPaidAmountWithStatus();
    }
    renderProductControls();
  });

  el.entryStatus.addEventListener('change', syncPaidAmountWithStatus);

  [el.entryQty, el.entryBuyRate, el.entrySaleRate].forEach((input) => {
    input.addEventListener('input', () => {
      if (el.entryStatus.value !== 'Balance') {
        syncPaidAmountWithStatus();
      } else {
        updateLivePreview();
      }
    });
  });

  el.entryPaidAmount.addEventListener('input', updateLivePreview);

  el.entryForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const customer = canonicalCustomerName(el.entryCustomer.value);
    const product = el.entryProduct.value.trim();
    if (!customer) {
      el.entryCustomer.focus();
      return;
    }
    if (!product) {
      el.entryProduct.focus();
      return;
    }

    const qty = Math.max(1, parseInt(el.entryQty.value, 10) || 1);
    const { purchased, sold, remaining, isOver } = getStockStatus(product, qty);
    if (isOver) {
      const ok = confirm(
        `⚠ Stock Alert!\n\n"${product}" aapne ${purchased} pcs liya tha aur ${sold} pcs pehle hi bech chuke hain (Bacha: ${Math.max(0, remaining)} pcs).\n\nAap ${qty} pcs add kar rahe hain (Total ${sold + qty} ho jayega).\n\nKya aap fir bhi add karna chahte hain?`
      );
      if (!ok) {
        el.entryQty.focus();
        return;
      }
    }

    const buyRate = parseFloat(el.entryBuyRate.value) || 0;
    const saleRate = parseFloat(el.entrySaleRate.value) || 0;
    const totalSale = qty * saleRate;

    let status = el.entryStatus.value;
    let paidAmount = parseFloat(el.entryPaidAmount.value);
    if (Number.isNaN(paidAmount)) paidAmount = 0;

    if (status === 'Paid') {
      paidAmount = totalSale;
    } else if (status === 'Pending') {
      paidAmount = 0;
    } else {
      paidAmount = Math.max(0, Math.min(totalSale, paidAmount));
      if (paidAmount >= totalSale && totalSale > 0) status = 'Paid';
      else if (paidAmount === 0 && totalSale > 0) status = 'Pending';
    }

    const entryDate = el.entryDate.value || todayISO();
    const existingEntry = el.editingId.value
      ? state.entries.find((item) => item.id === el.editingId.value)
      : null;

    let payments;
    if (existingEntry) {
      payments = getEntryPayments(existingEntry);
      if (paidAmount === 0) {
        payments = [];
      } else if (!payments.length) {
        payments = [{ id: `${Date.now()}`, date: entryDate, amount: paidAmount, note: 'Initial' }];
      }
    } else {
      payments = paidAmount > 0
        ? [{ id: `${Date.now()}`, date: entryDate, amount: paidAmount, note: 'Initial' }]
        : [];
    }

    const entryData = {
      id: el.editingId.value || `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      date: entryDate,
      customer,
      product,
      qty,
      buyRate,
      saleRate,
      status,
      paidAmount,
      payments,
      note: el.entryNote.value.trim(),
      createdAt: existingEntry ? existingEntry.createdAt : new Date().toISOString(),
    };

    let settingsChanged = false;
    if (!state.customers.some((c) => c.toLowerCase() === customer.toLowerCase())) {
      state.customers.push(customer);
      settingsChanged = true;
    }
    if (!state.products.some((p) => p.name.toLowerCase() === product.toLowerCase())) {
      state.products.push({ name: product, buy: buyRate, sale: saleRate, stock: 0 });
      settingsChanged = true;
    }

    if (el.editingId.value) {
      const idx = state.entries.findIndex((item) => item.id === el.editingId.value);
      if (idx !== -1) {
        entryData.createdAt = state.entries[idx].createdAt;
        state.entries[idx] = entryData;
      }
    } else {
      state.entries.push(entryData);
    }

    saveState();
    if (settingsChanged) syncSettingsToCloud();
    syncEntryToCloud(entryData);
    resetForm();
    renderAll();
  });

  el.btnCancelEdit.addEventListener('click', resetForm);

  // Receive Payment Modal (Minus from Balance)
  let modalOldBalance = 0;

  function openPayModal({ customer, entryId = '' }) {
    let oldBal = 0;
    if (entryId) {
      const item = state.entries.find((x) => x.id === entryId);
      if (!item) return;
      oldBal = calcEntry(item).balance;
      customer = item.customer;
    } else {
      for (const item of state.entries) {
        if (item.customer.toLowerCase() === customer.toLowerCase()) {
          oldBal += calcEntry(item).balance;
        }
      }
    }

    if (oldBal <= 0) {
      alert('Is customer ka koi balance baki nahi hai.');
      return;
    }

    modalOldBalance = oldBal;
    el.pmTargetCustomer.value = customer;
    el.pmTargetEntryId.value = entryId;
    el.pmCustomer.textContent = customer;
    el.pmOldBalance.textContent = formatMoney(oldBal);
    el.pmDate.value = todayISO();
    el.pmAmount.value = '';
    el.pmAmount.max = String(oldBal);
    el.pmNote.value = '';
    el.pmNewBalance.textContent = formatMoney(oldBal);
    el.payModal.classList.remove('hidden');
    el.pmAmount.focus();
  }

  function closePayModal() {
    el.payModal.classList.add('hidden');
  }

  el.pmAmount.addEventListener('input', () => {
    const amt = Math.max(0, parseFloat(el.pmAmount.value) || 0);
    const nextBal = Math.max(0, modalOldBalance - amt);
    el.pmNewBalance.textContent = formatMoney(nextBal);
  });

  el.btnClosePayModal.addEventListener('click', closePayModal);
  el.btnCancelPayModal.addEventListener('click', closePayModal);
  el.payModal.addEventListener('click', (e) => {
    if (e.target === el.payModal) closePayModal();
  });

  el.payModalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const customer = el.pmTargetCustomer.value;
    const entryId = el.pmTargetEntryId.value;
    const payDate = el.pmDate.value || todayISO();
    const note = el.pmNote.value.trim() || 'Payment';
    let remainingToApply = parseFloat(el.pmAmount.value) || 0;

    if (remainingToApply <= 0) return;

    const targets = entryId
      ? state.entries.filter((x) => x.id === entryId)
      : state.entries
          .filter((x) => x.customer.toLowerCase() === customer.toLowerCase() && calcEntry(x).balance > 0)
          .sort((a, b) => (a.date + a.createdAt).localeCompare(b.date + b.createdAt));

    for (const item of targets) {
      if (remainingToApply <= 0) break;
      const { totalSale, paidAmount, balance } = calcEntry(item);
      if (balance <= 0) continue;

      const apply = Math.min(balance, remainingToApply);
      const newPaid = paidAmount + apply;
      const payments = [...getEntryPayments(item), { id: `${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, date: payDate, amount: apply, note }];

      item.paidAmount = newPaid;
      item.payments = payments;
      item.status = newPaid >= totalSale ? 'Paid' : 'Balance';
      remainingToApply -= apply;
      syncEntryToCloud(item);
    }

    saveState();
    closePayModal();
    renderAll();
  });

  // Customer Menu Events
  el.custMenuSearch.addEventListener('input', renderCustomerSummary);
  el.customerNameCards.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open-customer]');
    if (!btn) return;
    selectedCustomer = btn.dataset.openCustomer;
    renderCustomerSummary();
  });
  el.btnBackToCustomers.addEventListener('click', () => {
    selectedCustomer = null;
    renderCustomerSummary();
  });
  el.btnCustReceivePay.addEventListener('click', () => {
    if (selectedCustomer) openPayModal({ customer: selectedCustomer });
  });

  // Purana Udhar (Opening Balance) Modal
  function openUdharModal(customer = '') {
    el.umCustomer.value = customer;
    el.umDate.value = todayISO();
    el.umAmount.value = '';
    el.umNote.value = '';
    el.udharModal.classList.remove('hidden');
    if (customer) el.umAmount.focus();
    else el.umCustomer.focus();
  }

  function closeUdharModal() {
    el.udharModal.classList.add('hidden');
  }

  el.btnListAddUdhar.addEventListener('click', () => openUdharModal(''));
  el.btnCustAddUdhar.addEventListener('click', () => openUdharModal(selectedCustomer || ''));
  el.btnCloseUdharModal.addEventListener('click', closeUdharModal);
  el.btnCancelUdharModal.addEventListener('click', closeUdharModal);
  el.udharModal.addEventListener('click', (e) => {
    if (e.target === el.udharModal) closeUdharModal();
  });

  el.udharModalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const customer = canonicalCustomerName(el.umCustomer.value);
    const amount = parseFloat(el.umAmount.value) || 0;
    if (!customer || amount <= 0) return;

    const udharEntry = {
      id: `udhar_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: 'udhar',
      date: el.umDate.value || todayISO(),
      customer,
      product: 'Purana Udhar',
      qty: 0,
      buyRate: 0,
      saleRate: amount,
      amount,
      status: 'Pending',
      paidAmount: 0,
      payments: [],
      note: el.umNote.value.trim() || 'Pichla baki udhar',
      createdAt: new Date().toISOString(),
    };

    if (!state.customers.some((c) => c.toLowerCase() === customer.toLowerCase())) {
      state.customers.push(customer);
      syncSettingsToCloud();
    }

    state.entries.push(udharEntry);
    saveState();
    syncEntryToCloud(udharEntry);
    closeUdharModal();
    renderAll();
  });

  // Delegated actions for Sheet Table & Mobile Cards
  function handleSheetClick(e) {
    const subToggle = e.target.closest('[data-toggle-sub]');
    if (subToggle) {
      const box = document.getElementById(subToggle.dataset.toggleSub);
      if (box) box.classList.toggle('hidden');
      return;
    }

    const custPayBtn = e.target.closest('[data-receive-customer]');
    if (custPayBtn) {
      openPayModal({ customer: custPayBtn.dataset.receiveCustomer });
      return;
    }

    const inspectBtn = e.target.closest('[data-inspect-customer]');
    if (inspectBtn) {
      el.filterCustomer.value = inspectBtn.dataset.inspectCustomer;
      setSheetViewMode('all');
      return;
    }

    const payBtn = e.target.closest('[data-receive-entry]');
    if (payBtn) {
      openPayModal({ entryId: payBtn.dataset.receiveEntry });
      return;
    }

    const toggleBtn = e.target.closest('[data-toggle-status]');
    if (toggleBtn) {
      const item = state.entries.find((x) => x.id === toggleBtn.dataset.toggleStatus);
      if (item) {
        const { totalSale } = calcEntry(item);
        if (item.status === 'Paid') {
          item.status = 'Pending';
          item.paidAmount = 0;
          item.payments = [];
        } else {
          const { balance } = calcEntry(item);
          item.status = 'Paid';
          item.paidAmount = totalSale;
          if (balance > 0) {
            item.payments = [
              ...getEntryPayments(item),
              { id: `${Date.now()}`, date: todayISO(), amount: balance, note: 'Settled' },
            ];
          }
        }
        saveState();
        syncEntryToCloud(item);
        renderAll();
      }
      return;
    }

    const editBtn = e.target.closest('[data-edit]');
    if (editBtn) {
      const item = state.entries.find((x) => x.id === editBtn.dataset.edit);
      if (!item) return;
      const { paidAmount } = calcEntry(item);

      el.editingId.value = item.id;
      el.formTitle.textContent = 'Edit Entry';
      el.btnSubmitEntry.textContent = 'Update Entry';
      el.btnCancelEdit.classList.remove('hidden');
      el.entryDate.value = item.date;
      el.entryCustomer.value = item.customer;
      selectProduct(item.product, false);
      el.entryQty.value = item.qty;
      el.entryBuyRate.value = item.buyRate;
      el.entrySaleRate.value = item.saleRate;
      el.entryStatus.value = item.status || 'Paid';
      el.entryPaidAmount.value = paidAmount;
      el.entryPaidAmount.readOnly = item.status !== 'Balance';
      el.entryNote.value = item.note || '';
      renderCustomerControls();
      updateLivePreview();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const delBtn = e.target.closest('[data-delete]');
    if (delBtn) {
      if (!confirm('Delete this entry from the sheet?')) return;
      const delId = delBtn.dataset.delete;
      state.entries = state.entries.filter((x) => x.id !== delId);
      saveState();
      deleteEntryFromCloud(delId);
      renderAll();
    }
  }

  el.sheetBody.addEventListener('click', handleSheetClick);
  el.mobileCards.addEventListener('click', handleSheetClick);

  function setSheetViewMode(mode) {
    sheetViewMode = mode;
    el.btnViewGrouped.classList.toggle('active', mode === 'grouped');
    el.btnViewAll.classList.toggle('active', mode === 'all');
    renderSheet();
  }

  el.btnViewGrouped.addEventListener('click', () => setSheetViewMode('grouped'));
  el.btnViewAll.addEventListener('click', () => setSheetViewMode('all'));

  // Filters
  [el.filterSearch, el.filterCustomer, el.filterProduct, el.filterStatus].forEach((ctrl) => {
    ctrl.addEventListener('input', renderSheet);
    ctrl.addEventListener('change', renderSheet);
  });

  // Export CSV
  el.btnExportCsv.addEventListener('click', () => {
    const rows = getFilteredEntries();
    if (!rows.length) {
      alert('No entries to export.');
      return;
    }
    const headers = [
      'Date',
      'Customer',
      'Product',
      'Qty',
      'Buy Rate',
      'Sale Rate',
      'Total Cost',
      'Total Sale',
      'Profit',
      'Paid Amount',
      'Balance Due',
      'Payment Status',
      'Note',
    ];
    const csvEscape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [headers.map(csvEscape).join(',')];

    for (const item of rows) {
      const { totalCost, totalSale, profit, paidAmount, balance } = calcEntry(item);
      lines.push(
        [
          item.date,
          item.customer,
          item.product,
          item.qty,
          item.buyRate,
          item.saleRate,
          totalCost,
          totalSale,
          profit,
          paidAmount,
          balance,
          item.status,
          item.note || '',
        ]
          .map(csvEscape)
          .join(',')
      );
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `business-profit-sheet-${todayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  });

  el.btnClearAll.addEventListener('click', () => {
    if (!confirm('Are you sure you want to delete ALL entries and reset defaults?')) return;
    clearAllFromCloud();
    selectedCustomer = null;
    state = structuredClone(DEFAULT_STATE);
    saveState();
    resetForm();
    renderAll();
  });

  // Initialize
  resetForm();
  renderAll();
  initFirebase();
})();
