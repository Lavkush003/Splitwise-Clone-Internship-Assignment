import React, { useState, useRef, useContext } from 'react';
import Papa from 'papaparse';
import axios from 'axios';
import { Upload, AlertTriangle, CheckCircle2, XCircle, FileText, Download, Info, Loader2 } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

// ─── Constants ──────────────────────────────────────────────────────────────
const USD_TO_INR = 84; // approximate exchange rate (used when no live rate available)

// Known settlement keywords
const SETTLEMENT_KEYWORDS = ['paid aisha', 'paid rohan', 'paid priya', 'paid meera', 'paid dev', 'paid sam',
  'settlement', 'settle', 'repay', 'reimburs', 'paid back'];

// ─── Anomaly Types ───────────────────────────────────────────────────────────
const ANOMALY = {
  DUPLICATE:          'DUPLICATE',
  NEGATIVE_AMOUNT:    'NEGATIVE_AMOUNT',
  ZERO_AMOUNT:        'ZERO_AMOUNT',
  INVALID_DATE:       'INVALID_DATE',
  MISSING_CURRENCY:   'MISSING_CURRENCY',
  USD_CURRENCY:       'USD_CURRENCY',
  COMMA_IN_NUMBER:    'COMMA_IN_NUMBER',
  PRECISION_ERROR:    'PRECISION_ERROR',
  SETTLEMENT_AS_EXP:  'SETTLEMENT_AS_EXP',
  UNKNOWN_PAYER:      'UNKNOWN_PAYER',
  PAYER_NOT_SPLIT:    'PAYER_NOT_SPLIT',
  SPLIT_MISMATCH:     'SPLIT_MISMATCH',
  SPLIT_PCT_ERROR:    'SPLIT_PCT_ERROR',
  MEMBER_AFTER_LEFT:  'MEMBER_AFTER_LEFT',
  UNKNOWN_SPLIT_TYPE: 'UNKNOWN_SPLIT_TYPE',
};

const ANOMALY_LABELS = {
  [ANOMALY.DUPLICATE]:         '🔁 Duplicate Entry',
  [ANOMALY.NEGATIVE_AMOUNT]:   '➖ Negative Amount',
  [ANOMALY.ZERO_AMOUNT]:       '0️⃣ Zero Amount',
  [ANOMALY.INVALID_DATE]:      '📅 Invalid / Ambiguous Date',
  [ANOMALY.MISSING_CURRENCY]:  '💱 Currency Missing',
  [ANOMALY.USD_CURRENCY]:      '💱 USD Amount (INR expected)',
  [ANOMALY.COMMA_IN_NUMBER]:   '🔢 Comma in Number',
  [ANOMALY.PRECISION_ERROR]:   '🔢 Excessive Decimal Precision',
  [ANOMALY.SETTLEMENT_AS_EXP]: '🤝 Possible Settlement Logged as Expense',
  [ANOMALY.UNKNOWN_PAYER]:     '👤 Unknown Payer',
  [ANOMALY.PAYER_NOT_SPLIT]:   '⚠️ Payer Not in Split List',
  [ANOMALY.SPLIT_MISMATCH]:    '⚠️ Split Details Don\'t Add Up',
  [ANOMALY.SPLIT_PCT_ERROR]:   '% Percentage Splits Don\'t Sum to 100',
  [ANOMALY.MEMBER_AFTER_LEFT]: '🚶 Expense Billed to Member After They Left',
  [ANOMALY.UNKNOWN_SPLIT_TYPE]:'❓ Unknown Split Type',
};

const DEFAULT_ACTIONS = {
  [ANOMALY.DUPLICATE]:         'skip',
  [ANOMALY.NEGATIVE_AMOUNT]:   'convert_refund',
  [ANOMALY.ZERO_AMOUNT]:       'skip',
  [ANOMALY.INVALID_DATE]:      'use_today',
  [ANOMALY.MISSING_CURRENCY]:  'assume_inr',
  [ANOMALY.USD_CURRENCY]:      'convert_inr',
  [ANOMALY.COMMA_IN_NUMBER]:   'strip_comma',
  [ANOMALY.PRECISION_ERROR]:   'round_2dp',
  [ANOMALY.SETTLEMENT_AS_EXP]: 'mark_payment',
  [ANOMALY.UNKNOWN_PAYER]:     'skip',
  [ANOMALY.PAYER_NOT_SPLIT]:   'add_payer',
  [ANOMALY.SPLIT_MISMATCH]:    'auto_equal',
  [ANOMALY.SPLIT_PCT_ERROR]:   'auto_equal',
  [ANOMALY.MEMBER_AFTER_LEFT]: 'skip',
  [ANOMALY.UNKNOWN_SPLIT_TYPE]:'treat_equal',
};

// ─── Anomaly Detection Engine ────────────────────────────────────────────────
function detectAnomalies(rows, members) {
  const memberNames   = members.map(m => m.name.toLowerCase());
  const seenSignatures = new Set();
  const results        = [];

  rows.forEach((row, idx) => {
    const anomalies = [];
    let { date, description, paid_by, amount, currency, split_type, split_with, split_details, notes } = row;

    // 1. Comma in number (e.g. "1,200")
    let rawAmount = (amount || '').toString().trim();
    if (rawAmount.includes(',')) {
      anomalies.push({ type: ANOMALY.COMMA_IN_NUMBER, detail: `Raw value: "${rawAmount}"` });
      rawAmount = rawAmount.replace(/,/g, '');
    }
    const numAmount = parseFloat(rawAmount) || 0;

    // 2. Negative amount
    if (numAmount < 0) {
      anomalies.push({ type: ANOMALY.NEGATIVE_AMOUNT, detail: `Amount: ${numAmount}` });
    }

    // 3. Zero amount
    if (numAmount === 0) {
      anomalies.push({ type: ANOMALY.ZERO_AMOUNT, detail: 'Amount is 0' });
    }

    // 4. Precision error (more than 2 decimal places)
    const decimalPart = rawAmount.includes('.') ? rawAmount.split('.')[1] : '';
    if (decimalPart.length > 2) {
      anomalies.push({ type: ANOMALY.PRECISION_ERROR, detail: `Value: ${rawAmount}` });
    }

    // 5. Date validation
    let parsedDate = null;
    const rawDate  = (date || '').toString().trim();
    if (!rawDate) {
      anomalies.push({ type: ANOMALY.INVALID_DATE, detail: 'Date is empty' });
    } else {
      // Handle formats: "01-02-2026", "Mar-14", "14/03/2026"
      let d = new Date(rawDate);
      if (isNaN(d.getTime())) {
        // Try "DD-MM-YYYY"
        const parts = rawDate.split(/[-/]/);
        if (parts.length === 3) {
          const [dd, mm, yyyy] = parts;
          d = new Date(`${yyyy}-${mm.padStart(2,'0')}-${dd.padStart(2,'0')}`);
        }
      }
      if (isNaN(d.getTime())) {
        anomalies.push({ type: ANOMALY.INVALID_DATE, detail: `Cannot parse: "${rawDate}"` });
      } else {
        parsedDate = d;
      }
    }

    // 6. Currency missing
    const rawCurrency = (currency || '').toString().trim().toUpperCase();
    if (!rawCurrency) {
      anomalies.push({ type: ANOMALY.MISSING_CURRENCY, detail: 'Currency field is empty' });
    } else if (rawCurrency === 'USD') {
      anomalies.push({ type: ANOMALY.USD_CURRENCY, detail: `Amount: ${numAmount} USD → ${(numAmount * USD_TO_INR).toFixed(2)} INR` });
    }

    // 7. Unknown split type
    const splitType = (split_type || '').toString().trim().toLowerCase();
    const knownTypes = ['equal', 'unequal', 'percentage', 'share', 'shares', 'exact', ''];
    if (splitType && !knownTypes.includes(splitType)) {
      anomalies.push({ type: ANOMALY.UNKNOWN_SPLIT_TYPE, detail: `Split type: "${split_type}"` });
    }

    // 8. Settlement disguised as expense
    const descLower = (description || '').toLowerCase();
    if (SETTLEMENT_KEYWORDS.some(kw => descLower.includes(kw))) {
      anomalies.push({ type: ANOMALY.SETTLEMENT_AS_EXP, detail: `Description: "${description}"` });
    }

    // 9. Unknown payer
    const payerName  = (paid_by || '').toString().trim().toLowerCase();
    const payerKnown = memberNames.includes(payerName);
    if (!payerKnown && payerName) {
      anomalies.push({ type: ANOMALY.UNKNOWN_PAYER, detail: `Payer: "${paid_by}" – not in group` });
    }

    // 10. Payer not in split_with
    const splitWithRaw   = (split_with || '').toString().trim();
    const splitWithNames = splitWithRaw.split(';').map(n => n.trim().toLowerCase()).filter(Boolean);
    if (payerKnown && splitWithNames.length > 0 && !splitWithNames.includes(payerName)) {
      anomalies.push({ type: ANOMALY.PAYER_NOT_SPLIT, detail: `Payer "${paid_by}" not in split_with list` });
    }

    // 11. Percentage splits not summing to 100
    if (splitType === 'percentage' && split_details) {
      const pctParts = (split_details || '').split(';').map(p => {
        const m = p.match(/(\d+(\.\d+)?)\s*%/);
        return m ? parseFloat(m[1]) : 0;
      });
      const pctSum = pctParts.reduce((a, b) => a + b, 0);
      if (Math.abs(pctSum - 100) > 1) {
        anomalies.push({ type: ANOMALY.SPLIT_PCT_ERROR, detail: `Percentages sum to ${pctSum.toFixed(1)}%` });
      }
    }

    // 12. Duplicate detection (same date + description + payer + amount)
    const sig = `${rawDate}|${(description || '').toLowerCase().trim()}|${payerName}|${Math.abs(numAmount)}`;
    if (seenSignatures.has(sig)) {
      anomalies.push({ type: ANOMALY.DUPLICATE, detail: 'Same date, description, payer, and amount' });
    } else {
      seenSignatures.add(sig);
    }

    results.push({ rowIndex: idx, originalRow: row, anomalies, rawAmount, parsedDate, rawCurrency });
  });

  return results;
}

// ─── Apply resolutions to a single row ───────────────────────────────────────
function applyResolutions(analyzed, members) {
  const memberNames = members.map(m => m.name.toLowerCase());
  const resolved    = [];

  for (const item of analyzed) {
    const { originalRow, anomalies, rawAmount, parsedDate, rawCurrency } = item;
    const actions = {};
    anomalies.forEach(a => { actions[a.type] = item.userActions?.[a.type] || DEFAULT_ACTIONS[a.type]; });

    // Skip conditions
    if (actions[ANOMALY.DUPLICATE]        === 'skip') continue;
    if (actions[ANOMALY.ZERO_AMOUNT]      === 'skip') continue;
    if (actions[ANOMALY.UNKNOWN_PAYER]    === 'skip') continue;
    if (actions[ANOMALY.MEMBER_AFTER_LEFT]=== 'skip') continue;

    // Amount resolution
    let finalAmount    = parseFloat(rawAmount) || 0;
    let exchangeRate   = 1;
    let finalCurrency  = rawCurrency || 'INR';

    if (actions[ANOMALY.NEGATIVE_AMOUNT] === 'convert_refund') finalAmount = Math.abs(finalAmount);
    if (actions[ANOMALY.COMMA_IN_NUMBER] === 'strip_comma')    { /* already stripped in rawAmount */ }
    if (actions[ANOMALY.PRECISION_ERROR] === 'round_2dp')      finalAmount = parseFloat(finalAmount.toFixed(2));
    if (actions[ANOMALY.USD_CURRENCY]    === 'convert_inr')  {
      exchangeRate  = USD_TO_INR;
      finalCurrency = 'USD';
    }

    // Date resolution
    let finalDate = parsedDate ? parsedDate.toISOString() : null;
    if (!finalDate && actions[ANOMALY.INVALID_DATE] === 'use_today') {
      finalDate = new Date().toISOString();
    }

    // Currency resolution
    if (!rawCurrency && actions[ANOMALY.MISSING_CURRENCY] === 'assume_inr') finalCurrency = 'INR';

    // isPayment flag
    const isPayment = actions[ANOMALY.SETTLEMENT_AS_EXP] === 'mark_payment';

    // splitMethod
    const rawSplitType = (originalRow.split_type || '').toLowerCase();
    let splitMethod = 'EQUAL';
    if (['unequal', 'exact'].includes(rawSplitType)) splitMethod = 'EXACT';
    else if (rawSplitType === 'percentage')           splitMethod = 'PERCENTAGE';
    else if (['share', 'shares'].includes(rawSplitType)) splitMethod = 'SHARES';
    if (actions[ANOMALY.UNKNOWN_SPLIT_TYPE] === 'treat_equal') splitMethod = 'EQUAL';

    // Build splits
    let splitWithNames = (originalRow.split_with || '').split(';').map(n => n.trim().toLowerCase()).filter(Boolean);
    const payerName    = (originalRow.paid_by || '').toLowerCase();

    if (actions[ANOMALY.PAYER_NOT_SPLIT] === 'add_payer' && !splitWithNames.includes(payerName)) {
      splitWithNames.push(payerName);
    }

    // Parse split_details for EXACT splits
    const splitDetailsRaw = (originalRow.split_details || '');
    let computedSplits = [];

    if (splitMethod === 'EQUAL' || actions[ANOMALY.SPLIT_MISMATCH] === 'auto_equal' || actions[ANOMALY.SPLIT_PCT_ERROR] === 'auto_equal') {
      const perPerson = parseFloat((finalAmount / splitWithNames.length).toFixed(2));
      let remainder   = parseFloat((finalAmount - perPerson * splitWithNames.length).toFixed(2));
      computedSplits  = splitWithNames.map((name, i) => ({
        name: members.find(m => m.name.toLowerCase() === name)?.name || name,
        amount: i === 0 ? perPerson + remainder : perPerson,
      }));
    } else if (splitMethod === 'EXACT') {
      // "Aisha 1; Rohan 2; ..." or "Name amount" pairs
      const parts = splitDetailsRaw.split(';').map(p => p.trim()).filter(Boolean);
      parts.forEach(p => {
        const m = p.match(/^(.+?)\s+([\d.]+)$/);
        if (m) computedSplits.push({ name: m[1].trim(), amount: parseFloat(m[2]) });
      });
      if (computedSplits.length === 0) {
        // Fall back to equal
        const perPerson = parseFloat((finalAmount / splitWithNames.length).toFixed(2));
        computedSplits  = splitWithNames.map(name => ({ name, amount: perPerson }));
      }
    } else if (splitMethod === 'PERCENTAGE') {
      // "Name 30%; Name2 70%"
      const parts = splitDetailsRaw.split(';').map(p => p.trim()).filter(Boolean);
      parts.forEach(p => {
        const m = p.match(/^(.+?)\s+([\d.]+)%?$/);
        if (m) {
          const pct = parseFloat(m[2]) / 100;
          computedSplits.push({ name: m[1].trim(), amount: parseFloat((finalAmount * pct).toFixed(2)) });
        }
      });
    } else if (splitMethod === 'SHARES') {
      // "Name1 1; Rohan 2; Priya 1"
      const parts = splitDetailsRaw.split(';').map(p => p.trim()).filter(Boolean);
      let totalShares = 0;
      const shareData = parts.map(p => {
        const m = p.match(/^(.+?)\s+(\d+)$/);
        if (m) { totalShares += parseFloat(m[2]); return { name: m[1].trim(), share: parseFloat(m[2]) }; }
        return null;
      }).filter(Boolean);
      shareData.forEach(s => {
        computedSplits.push({ name: s.name, amount: parseFloat((finalAmount * s.share / totalShares).toFixed(2)) });
      });
    }

    resolved.push({
      description:  originalRow.description || 'Imported expense',
      amount:       finalAmount,
      currency:     finalCurrency,
      exchangeRate,
      date:         finalDate,
      splitMethod,
      notes:        originalRow.notes || null,
      paidByName:   members.find(m => m.name.toLowerCase() === payerName)?.name || originalRow.paid_by,
      isPayment,
      splits:       computedSplits,
    });
  }

  return resolved;
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function CSVImportTab({ groupId, members, onSuccess }) {
  const { user } = useContext(AuthContext);
  const fileRef  = useRef(null);

  const [stage, setStage] = useState('upload'); // 'upload' | 'review' | 'importing' | 'done'
  const [analyzed, setAnalyzed]   = useState([]);
  const [report,   setReport]     = useState(null);
  const [fileName, setFileName]   = useState('');

  const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };

  // ── Parse CSV ──────────────────────────────────────────────────────────────
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);

    Papa.parse(file, {
      header:         true,
      skipEmptyLines: true,
      complete: (results) => {
        const detected = detectAnomalies(results.data, members);
        // Attach default user actions
        const withActions = detected.map(item => ({
          ...item,
          userActions: Object.fromEntries(
            item.anomalies.map(a => [a.type, DEFAULT_ACTIONS[a.type]])
          ),
        }));
        setAnalyzed(withActions);
        setStage('review');
      },
      error: (err) => {
        alert('Failed to parse CSV: ' + err.message);
      },
    });
  };

  // ── Change a user's chosen action for a single anomaly ─────────────────────
  const setAction = (rowIndex, anomalyType, action) => {
    setAnalyzed(prev => prev.map((item, i) => {
      if (i !== rowIndex) return item;
      return { ...item, userActions: { ...item.userActions, [anomalyType]: action } };
    }));
  };

  // ── Confirm and import ─────────────────────────────────────────────────────
  const handleImport = async () => {
    setStage('importing');
    try {
      const resolved = applyResolutions(analyzed, members);
      const res = await axios.post(
        `http://localhost:5000/api/expenses/group/${groupId}/import`,
        { expenses: resolved },
        config
      );
      setReport(res.data);
      setStage('done');
      if (res.data.imported > 0) onSuccess();
    } catch (err) {
      alert('Import failed: ' + (err.response?.data?.message || err.message));
      setStage('review');
    }
  };

  // ── Download import report ─────────────────────────────────────────────────
  const downloadReport = () => {
    if (!report) return;
    const lines = [
      'CSV Import Report',
      `Date: ${new Date().toLocaleString()}`,
      `Imported: ${report.imported} expense(s)`,
      '',
      'Anomalies Detected:',
      ...analyzed.flatMap(item => item.anomalies.map(a =>
        `  Row ${item.rowIndex + 2} "${item.originalRow.description}": ${ANOMALY_LABELS[a.type]} – ${a.detail}`
      )),
      '',
      'Import Errors (skipped rows):',
      ...(report.errors || []).map(e => `  Row ${e.row} "${e.description}": ${e.reason}`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url  = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href     = url;
    link.download = 'import_report.txt';
    link.click();
  };

  const cleanRows       = analyzed.filter(i => i.anomalies.length === 0);
  const anomalousRows   = analyzed.filter(i => i.anomalies.length > 0);
  const skippedByAction = analyzed.filter(i =>
    i.anomalies.some(a => (i.userActions?.[a.type] || DEFAULT_ACTIONS[a.type]) === 'skip')
  ).length;

  // ─────────────────────────── RENDER ─────────────────────────────────────
  if (stage === 'upload') return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="glass rounded-3xl p-10 max-w-lg w-full text-center border-2 border-dashed border-sky-300/40 hover:border-primary/60 transition-colors">
        <Upload size={48} className="text-primary mx-auto mb-4 opacity-80" />
        <h2 className="text-2xl font-bold text-zinc-100 mb-2">Import CSV Expenses</h2>
        <p className="text-zinc-400 text-sm mb-6 leading-relaxed">
          Upload your <span className="text-primary font-semibold">expenses_export.csv</span> file.
          The importer will detect all data problems and ask you to resolve each one before importing.
        </p>
        <button onClick={() => fileRef.current?.click()} className="btn-primary px-8 py-3 text-base flex items-center gap-2 mx-auto">
          <FileText size={18} /> Choose CSV File
        </button>
        <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFileChange} />
        <p className="text-zinc-600 text-xs mt-4">Supports equal, unequal, percentage, and share splits. INR + USD currencies.</p>
      </div>
    </div>
  );

  if (stage === 'importing') return (
    <div className="flex flex-col items-center justify-center py-20">
      <Loader2 size={48} className="text-primary animate-spin mb-4" />
      <p className="text-zinc-300 text-lg font-semibold">Importing expenses...</p>
    </div>
  );

  if (stage === 'done') return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="glass rounded-3xl p-10 max-w-lg w-full text-center">
        <CheckCircle2 size={56} className="text-emerald-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-zinc-100 mb-2">Import Complete!</h2>
        <p className="text-zinc-400 text-sm mb-6">
          <span className="text-emerald-400 font-bold text-lg">{report?.imported}</span> expense(s) imported.
          {report?.errors?.length > 0 && (
            <span className="text-amber-400"> {report.errors.length} row(s) skipped.</span>
          )}
        </p>
        {report?.errors?.length > 0 && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-left mb-6">
            <p className="text-amber-400 font-semibold text-sm mb-2">Skipped rows:</p>
            {report.errors.map((e, i) => (
              <p key={i} className="text-zinc-400 text-xs">• Row {e.row} "{e.description}": {e.reason}</p>
            ))}
          </div>
        )}
        <div className="flex gap-3 justify-center">
          <button onClick={downloadReport} className="btn-secondary flex items-center gap-2">
            <Download size={16} /> Download Report
          </button>
          <button onClick={() => { setStage('upload'); setAnalyzed([]); setReport(null); setFileName(''); }} className="btn-primary">
            Import Another
          </button>
        </div>
      </div>
    </div>
  );

  // ─── REVIEW STAGE ────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Summary bar */}
      <div className="glass rounded-2xl p-5 flex flex-wrap gap-4 items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
            <FileText size={20} className="text-primary" />
            {fileName}
          </h2>
          <p className="text-zinc-400 text-sm mt-1">
            {analyzed.length} rows parsed &bull; {cleanRows.length} clean &bull; {anomalousRows.length} with issues &bull; ~{skippedByAction} will be skipped
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => { setStage('upload'); setAnalyzed([]); setFileName(''); }} className="btn-secondary text-sm">
            ← Re-upload
          </button>
          <button onClick={handleImport} className="btn-primary flex items-center gap-2 text-sm">
            <Upload size={15} /> Confirm & Import ({analyzed.length - skippedByAction} rows)
          </button>
        </div>
      </div>

      {/* Anomaly resolution table */}
      {anomalousRows.length > 0 && (
        <div className="glass rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-zinc-800/50">
            <h3 className="font-bold text-zinc-100 flex items-center gap-2">
              <AlertTriangle size={18} className="text-amber-400" />
              {anomalousRows.length} Row(s) with Issues — Review & Resolve
            </h3>
            <p className="text-zinc-500 text-xs mt-1">
              For each issue, choose how the importer should handle it. Your decisions are documented in the Import Report.
            </p>
          </div>
          <div className="divide-y divide-zinc-800/50 max-h-[520px] overflow-y-auto">
            {analyzed.map((item, rowIdx) => {
              if (item.anomalies.length === 0) return null;
              const isSkipped = item.anomalies.some(a =>
                (item.userActions?.[a.type] || DEFAULT_ACTIONS[a.type]) === 'skip'
              );
              return (
                <div key={rowIdx} className={`p-5 ${isSkipped ? 'opacity-50' : ''}`}>
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <span className="text-zinc-200 font-semibold">
                        Row {item.rowIndex + 2}: "{item.originalRow.description}"
                      </span>
                      <span className="text-zinc-500 text-xs ml-3">
                        {item.originalRow.paid_by} • {item.originalRow.amount} {item.originalRow.currency} • {item.originalRow.date}
                      </span>
                    </div>
                    {isSkipped && <span className="text-xs bg-zinc-700 text-zinc-400 px-2 py-0.5 rounded-full">Will be skipped</span>}
                  </div>
                  <div className="space-y-2">
                    {item.anomalies.map((anomaly, aIdx) => {
                      const currentAction = item.userActions?.[anomaly.type] || DEFAULT_ACTIONS[anomaly.type];
                      return (
                        <div key={aIdx} className="bg-zinc-900/60 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="text-amber-400 text-xs font-bold">{ANOMALY_LABELS[anomaly.type]}</p>
                            <p className="text-zinc-500 text-xs mt-0.5 truncate">{anomaly.detail}</p>
                          </div>
                          <select
                            value={currentAction}
                            onChange={e => setAction(rowIdx, anomaly.type, e.target.value)}
                            className="bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-primary shrink-0"
                          >
                            {getActionOptions(anomaly.type)}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Clean rows preview */}
      {cleanRows.length > 0 && (
        <div className="glass rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-zinc-800/50">
            <h3 className="font-bold text-zinc-100 flex items-center gap-2">
              <CheckCircle2 size={18} className="text-emerald-400" />
              {cleanRows.length} Clean Row(s) — Ready to Import
            </h3>
          </div>
          <div className="divide-y divide-zinc-800/50 max-h-[300px] overflow-y-auto">
            {analyzed.map((item, i) => {
              if (item.anomalies.length > 0) return null;
              return (
                <div key={i} className="px-5 py-3 flex justify-between items-center text-sm">
                  <span className="text-zinc-300 font-medium">Row {item.rowIndex + 2}: {item.originalRow.description}</span>
                  <span className="text-zinc-500">
                    {item.originalRow.paid_by} • {item.originalRow.amount} {item.originalRow.currency}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Available action options per anomaly type ───────────────────────────────
function getActionOptions(anomalyType) {
  const opts = {
    [ANOMALY.DUPLICATE]:         [['skip', 'Skip (discard duplicate)'], ['import', 'Import anyway']],
    [ANOMALY.NEGATIVE_AMOUNT]:   [['convert_refund', 'Treat as refund (use absolute value)'], ['skip', 'Skip this row']],
    [ANOMALY.ZERO_AMOUNT]:       [['skip', 'Skip (zero amount)'], ['import', 'Import anyway']],
    [ANOMALY.INVALID_DATE]:      [['use_today', "Use today's date"], ['skip', 'Skip this row']],
    [ANOMALY.MISSING_CURRENCY]:  [['assume_inr', 'Assume INR'], ['skip', 'Skip this row']],
    [ANOMALY.USD_CURRENCY]:      [['convert_inr', `Convert to INR (×${USD_TO_INR})`], ['import', 'Keep as USD (raw amount)']],
    [ANOMALY.COMMA_IN_NUMBER]:   [['strip_comma', 'Strip commas (fix number)'], ['skip', 'Skip this row']],
    [ANOMALY.PRECISION_ERROR]:   [['round_2dp', 'Round to 2 decimal places'], ['skip', 'Skip this row']],
    [ANOMALY.SETTLEMENT_AS_EXP]: [['mark_payment', 'Mark as settlement/payment'], ['import', 'Import as regular expense']],
    [ANOMALY.UNKNOWN_PAYER]:     [['skip', 'Skip (payer not in group)'], ['import', 'Import (payer unresolved)']],
    [ANOMALY.PAYER_NOT_SPLIT]:   [['add_payer', 'Add payer to split list'], ['import', 'Import as-is']],
    [ANOMALY.SPLIT_MISMATCH]:    [['auto_equal', 'Redistribute equally'], ['skip', 'Skip this row']],
    [ANOMALY.SPLIT_PCT_ERROR]:   [['auto_equal', 'Redistribute equally'], ['skip', 'Skip this row']],
    [ANOMALY.MEMBER_AFTER_LEFT]: [['skip', 'Skip (member had left)'], ['import', 'Import anyway']],
    [ANOMALY.UNKNOWN_SPLIT_TYPE]:[['treat_equal', 'Treat as equal split'], ['skip', 'Skip this row']],
  };
  return (opts[anomalyType] || [['import', 'Import anyway'], ['skip', 'Skip this row']]).map(([val, label]) => (
    <option key={val} value={val}>{label}</option>
  ));
}
