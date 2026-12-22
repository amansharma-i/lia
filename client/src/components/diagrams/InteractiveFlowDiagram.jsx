import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Box, Typography, Button, IconButton, Tooltip, Slider, useTheme } from '@mui/material';
import { PlayArrow, RestartAlt, ReceiptLong, PictureAsPdf, Email, Visibility, CheckCircle } from '@mui/icons-material';
import { TOKENS, MONO } from '../../theme/liaTheme';
import { soundFX } from '../../utils/soundEffects';

const INITIAL_NODES = [
  { id: 'draft', label: 'Draft', code: '01', sub: 'Line items & tax', x: 48, y: 148, icon: 'draft' },
  { id: 'pdf', label: 'PDF + Barcode', code: '02', sub: 'Print-ready render', x: 218, y: 74, icon: 'pdf' },
  { id: 'email', label: 'Email Dispatch', code: '03', sub: 'SMTP attachment', x: 218, y: 224, icon: 'email' },
  { id: 'portal', label: 'Client View', code: '04', sub: 'Payment rail', x: 422, y: 148, icon: 'portal' },
  { id: 'settled', label: 'Settled', code: '05', sub: 'Ledger reconciled', x: 616, y: 148, icon: 'settled' },
];

const EDGES = [
  { from: 'draft', to: 'pdf' },
  { from: 'draft', to: 'email' },
  { from: 'pdf', to: 'portal' },
  { from: 'email', to: 'portal' },
  { from: 'portal', to: 'settled' },
];

const CURRENCIES = {
  USD: { symbol: '$', rate: 1 },
  EUR: { symbol: '€', rate: 0.92 },
  GBP: { symbol: '£', rate: 0.79 },
  INR: { symbol: '₹', rate: 84.5 },
};

const NODE_W = 148;
const NODE_H = 68;
const VB_W = 810;
const VB_H = 360;
const GRID = 12;

const STAGE_DETAILS = {
  draft: 'Auto-calculates subtotal, tax rates, and discounts with tabular precision.',
  pdf: 'Generates archival PDF output with embedded verification barcode.',
  email: 'Dispatches invoice directly to client inbox with attached PDF.',
  portal: 'Tracks Stripe, PayPal, UPI, Bank Transfer, or Crypto settlement.',
  settled: 'Marks invoice paid, updates aging report, and logs audit trail.',
};

const renderNodeIcon = (type, color) => {
  const sx = { fontSize: 16, color };
  switch (type) {
    case 'draft': return <ReceiptLong sx={sx} />;
    case 'pdf': return <PictureAsPdf sx={sx} />;
    case 'email': return <Email sx={sx} />;
    case 'portal': return <Visibility sx={sx} />;
    case 'settled': return <CheckCircle sx={sx} />;
    default: return null;
  }
};

const InteractiveFlowDiagram = ({ compact = false }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;

  const svgRef = useRef(null);
  const [nodes, setNodes] = useState(INITIAL_NODES);
  const [selectedId, setSelectedId] = useState('draft');
  const [draggingId, setDraggingId] = useState(null);
  const dragOffset = useRef({ x: 0, y: 0 });
  const lastSnap = useRef({ x: 0, y: 0 });

  const [amountUSD, setAmountUSD] = useState(4820);
  const [currency, setCurrency] = useState('USD');
  const [simStep, setSimStep] = useState(-1); // -1 idle, 0..4 active stage
  const simTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (simTimerRef.current) clearInterval(simTimerRef.current);
    };
  }, []);

  const toSvgCoords = useCallback((clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * VB_W,
      y: ((clientY - rect.top) / rect.height) * VB_H,
    };
  }, []);

  const handlePointerDown = (e, node) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toSvgCoords(e.clientX, e.clientY);
    dragOffset.current = { x: pt.x - node.x, y: pt.y - node.y };
    lastSnap.current = { x: node.x, y: node.y };
    setDraggingId(node.id);
    setSelectedId(node.id);
    soundFX.playClick();
  };

  const handlePointerMove = (e) => {
    if (!draggingId) return;
    const pt = toSvgCoords(e.clientX, e.clientY);
    const rawX = Math.max(16, Math.min(VB_W - NODE_W - 16, pt.x - dragOffset.current.x));
    const rawY = Math.max(16, Math.min(VB_H - NODE_H - 16, pt.y - dragOffset.current.y));
    const snappedX = Math.round(rawX / GRID) * GRID;
    const snappedY = Math.round(rawY / GRID) * GRID;

    if (snappedX !== lastSnap.current.x || snappedY !== lastSnap.current.y) {
      lastSnap.current = { x: snappedX, y: snappedY };
      soundFX.playTick();
    }

    setNodes((prev) =>
      prev.map((n) => (n.id === draggingId ? { ...n, x: snappedX, y: snappedY } : n))
    );
  };

  const handlePointerUp = () => {
    if (draggingId) {
      setDraggingId(null);
      soundFX.playDrop();
    }
  };

  const handleReset = () => {
    soundFX.playClick();
    setNodes(INITIAL_NODES);
    setSelectedId('draft');
    setSimStep(-1);
    if (simTimerRef.current) clearInterval(simTimerRef.current);
  };

  const runSimulation = () => {
    if (simTimerRef.current) clearInterval(simTimerRef.current);
    soundFX.playConnect();
    setSimStep(0);
    setSelectedId(INITIAL_NODES[0].id);

    let step = 0;
    simTimerRef.current = setInterval(() => {
      step += 1;
      if (step >= INITIAL_NODES.length) {
        clearInterval(simTimerRef.current);
        simTimerRef.current = null;
        soundFX.playSuccess();
        return;
      }
      setSimStep(step);
      setSelectedId(INITIAL_NODES[step].id);
      soundFX.playTick();
    }, 520);
  };

  const formattedAmount = (() => {
    const { symbol, rate } = CURRENCIES[currency];
    const val = Math.round(amountUSD * rate);
    return `${symbol}${val.toLocaleString('en-US')}`;
  })();

  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const selectedNode = nodeMap[selectedId] || nodes[0];

  return (
    <Box
      sx={{
        border: `1px solid ${t.hairline}`,
        borderRadius: '14px',
        bgcolor: t.card,
        overflow: 'hidden',
      }}
    >
      {/* Top Instrument Bar */}
      <Box
        sx={{
          px: 2.5,
          py: 1.5,
          borderBottom: `1px solid ${t.hairline}`,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          bgcolor: t.raised,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: simStep === 4 ? t.positive : t.accent,
            }}
          />
          <Typography
            sx={{
              fontFamily: MONO,
              fontSize: '0.75rem',
              color: t.textPrimary,
              letterSpacing: '0.01em',
            }}
          >
            INV-2026-041 · {formattedAmount} · {simStep === 4 ? 'Settled' : simStep >= 0 ? 'In transit' : 'Interactive flow'}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          {!compact && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 180 }}>
              <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: t.textMuted }}>
                Amount
              </Typography>
              <Slider
                size="small"
                min={500}
                max={25000}
                step={100}
                value={amountUSD}
                aria-label="Invoice amount"
                onChange={(_, v) => {
                  setAmountUSD(v);
                  soundFX.playTick();
                }}
                sx={{
                  width: 100,
                  color: t.accent,
                  '& .MuiSlider-thumb': { width: 12, height: 12 },
                }}
              />
            </Box>
          )}

          <Box
            sx={{
              display: 'inline-flex',
              border: `1px solid ${t.hairline}`,
              borderRadius: '6px',
              overflow: 'hidden',
              bgcolor: t.card,
            }}
          >
            {Object.keys(CURRENCIES).map((cur) => {
              const active = currency === cur;
              return (
                <Box
                  key={cur}
                  component="button"
                  type="button"
                  onClick={() => {
                    setCurrency(cur);
                    soundFX.playClick();
                  }}
                  sx={{
                    border: 'none',
                    px: 1,
                    py: 0.4,
                    cursor: 'pointer',
                    fontFamily: MONO,
                    fontSize: '0.7rem',
                    bgcolor: active ? t.textPrimary : 'transparent',
                    color: active ? (isDark ? t.deepest : '#FFFFFF') : t.textSecondary,
                    transition: 'background-color 120ms ease, color 120ms ease',
                  }}
                >
                  {cur}
                </Box>
              );
            })}
          </Box>

          <Button
            size="small"
            variant="contained"
            startIcon={<PlayArrow sx={{ fontSize: 16 }} />}
            onClick={runSimulation}
            sx={{
              py: 0.5,
              px: 1.5,
              fontSize: '0.75rem',
              minHeight: 28,
            }}
          >
            Dispatch
          </Button>

          <Tooltip title="Reset node positions">
            <IconButton size="small" onClick={handleReset} aria-label="Reset diagram layout" sx={{ color: t.textSecondary }}>
              <RestartAlt sx={{ fontSize: 17 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Movable SVG Drafting Plate */}
      <Box
        className={isDark ? 'arch-grid-dark' : 'arch-grid-light'}
        sx={{
          position: 'relative',
          width: '100%',
          bgcolor: t.card,
          userSelect: 'none',
          touchAction: 'none',
        }}
      >
        <Typography
          sx={{
            position: 'absolute',
            top: 10,
            left: 14,
            fontFamily: MONO,
            fontSize: '0.6875rem',
            color: t.textMuted,
            pointerEvents: 'none',
          }}
        >
          Drag any node to rearrange · Click to inspect
        </Typography>

        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          style={{ width: '100%', height: 'auto', display: 'block' }}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <defs>
            <marker
              id="lia-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill={t.textMuted} />
            </marker>
            <marker
              id="lia-arrow-active"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill={t.accent} />
            </marker>
          </defs>

          {/* Architectural Bezier Edges */}
          {EDGES.map((edge, idx) => {
            const a = nodeMap[edge.from];
            const b = nodeMap[edge.to];
            if (!a || !b) return null;

            const x1 = a.x + NODE_W;
            const y1 = a.y + NODE_H / 2;
            const x2 = b.x;
            const y2 = b.y + NODE_H / 2;
            const dx = Math.max(40, Math.abs(x2 - x1) * 0.45);
            const pathD = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

            const fromIdx = INITIAL_NODES.findIndex((n) => n.id === edge.from);
            const toIdx = INITIAL_NODES.findIndex((n) => n.id === edge.to);
            const isLit = simStep >= toIdx && simStep >= fromIdx;

            return (
              <g key={`${edge.from}-${edge.to}-${idx}`}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={isLit ? t.accent : t.hairlineStrong}
                  strokeWidth={isLit ? 1.75 : 1.25}
                  strokeDasharray={isLit ? 'none' : '4 4'}
                  markerEnd={isLit ? 'url(#lia-arrow-active)' : 'url(#lia-arrow)'}
                  style={{ transition: 'stroke 220ms ease' }}
                />
                <circle cx={x1} cy={y1} r={2.5} fill={isLit ? t.accent : t.textMuted} />
              </g>
            );
          })}

          {/* Draggable Nodes */}
          {nodes.map((node, index) => {
            const isSelected = selectedId === node.id;
            const isDragging = draggingId === node.id;
            const isActiveSim = simStep === index;
            const isPassedSim = simStep > index;

            const borderColor = isActiveSim || isSelected
              ? t.accent
              : isPassedSim
                ? t.positive
                : t.hairlineStrong;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onPointerDown={(e) => handlePointerDown(e, node)}
                style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
                role="button"
                tabIndex={0}
                aria-label={`${node.label}: ${node.sub}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(node.id);
                    soundFX.playClick();
                  }
                }}
              >
                {/* Node surface */}
                <rect
                  width={NODE_W}
                  height={NODE_H}
                  rx={10}
                  fill={isSelected ? t.raised : t.card}
                  stroke={borderColor}
                  strokeWidth={isSelected || isActiveSim ? 1.5 : 1}
                />

                {/* Top registration line */}
                <text
                  x={12}
                  y={21}
                  fill={isActiveSim ? t.accent : t.textMuted}
                  style={{
                    fontFamily: MONO,
                    fontSize: '10px',
                    fontWeight: 500,
                  }}
                >
                  {node.code}
                </text>

                {/* Status dot */}
                <circle
                  cx={NODE_W - 14}
                  cy={17}
                  r={3.5}
                  fill={
                    isPassedSim || (node.id === 'settled' && simStep === 4)
                      ? t.positive
                      : isActiveSim
                        ? t.accent
                        : t.hairlineStrong
                  }
                />

                {/* Label */}
                <text
                  x={12}
                  y={41}
                  fill={t.textPrimary}
                  style={{
                    fontFamily: 'Instrument Sans, sans-serif',
                    fontSize: '13px',
                    fontWeight: 500,
                  }}
                >
                  {node.label}
                </text>

                {/* Sublabel */}
                <text
                  x={12}
                  y={57}
                  fill={t.textSecondary}
                  style={{
                    fontFamily: 'Instrument Sans, sans-serif',
                    fontSize: '11px',
                    fontWeight: 400,
                  }}
                >
                  {node.sub}
                </text>
              </g>
            );
          })}
        </svg>
      </Box>

      {/* Bottom Stage Inspector */}
      <Box
        sx={{
          px: 2.5,
          py: 1.5,
          borderTop: `1px solid ${t.hairline}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
          bgcolor: t.card,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          {renderNodeIcon(selectedNode.icon, t.accent)}
          <Typography variant="body2" sx={{ fontWeight: 500, color: t.textPrimary }}>
            {selectedNode.label}
          </Typography>
          <Typography variant="body2" sx={{ color: t.textSecondary }}>
            — {STAGE_DETAILS[selectedNode.id]}
          </Typography>
        </Box>
        <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: t.textMuted }}>
          x:{selectedNode.x} y:{selectedNode.y}
        </Typography>
      </Box>
    </Box>
  );
};

export default InteractiveFlowDiagram;
