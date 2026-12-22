import React, { useState, useRef, useCallback } from 'react';
import { Box, Typography, Slider, IconButton, Tooltip, useTheme } from '@mui/material';
import { RestartAlt } from '@mui/icons-material';
import { TOKENS, MONO } from '../../theme/liaTheme';
import { soundFX } from '../../utils/soundEffects';

const VB_W = 720;
const VB_H = 220;
const NODE_W = 148;
const NODE_H = 64;
const GRID = 12;

const DEFAULT_POSITIONS = {
  issued: { x: 24, y: 78 },
  pending: { x: 204, y: 30 },
  overdue: { x: 204, y: 126 },
  settled: { x: 384, y: 78 },
  projected: { x: 548, y: 78 },
};

const formatCompact = (n) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n || 0);

const LedgerTopology = ({
  totalRevenue = 0,
  outstandingAmount = 0,
  totalInvoices = 0,
  overdueAmount = 0,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;

  const svgRef = useRef(null);
  const [positions, setPositions] = useState(DEFAULT_POSITIONS);
  const [dragging, setDragging] = useState(null);
  const [selected, setSelected] = useState('settled');
  const [forecastDays, setForecastDays] = useState(60);
  const offset = useRef({ x: 0, y: 0 });
  const lastSnap = useRef({ x: 0, y: 0 });

  const monthlyRunRate = totalRevenue > 0 ? totalRevenue / 6 : 0;
  const projectedTotal = Math.round(totalRevenue + (monthlyRunRate * (forecastDays / 30)));

  const nodes = [
    { id: 'issued', label: 'Issued', metric: `${totalInvoices} invoices`, tone: t.textPrimary },
    { id: 'pending', label: 'Awaiting payment', metric: formatCompact(outstandingAmount), tone: t.accent },
    { id: 'overdue', label: 'Overdue', metric: formatCompact(overdueAmount), tone: overdueAmount > 0 ? t.negative : t.textMuted },
    { id: 'settled', label: 'Settled revenue', metric: formatCompact(totalRevenue), tone: t.positive },
    { id: 'projected', label: `${forecastDays}d forecast`, metric: formatCompact(projectedTotal), tone: t.textPrimary },
  ];

  const edges = [
    ['issued', 'pending'],
    ['issued', 'overdue'],
    ['pending', 'settled'],
    ['overdue', 'settled'],
    ['settled', 'projected'],
  ];

  const toSvgCoords = useCallback((clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * VB_W,
      y: ((clientY - rect.top) / rect.height) * VB_H,
    };
  }, []);

  const onPointerDown = (e, id) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toSvgCoords(e.clientX, e.clientY);
    const pos = positions[id];
    offset.current = { x: pt.x - pos.x, y: pt.y - pos.y };
    lastSnap.current = { ...pos };
    setDragging(id);
    setSelected(id);
    soundFX.playClick();
  };

  const onPointerMove = (e) => {
    if (!dragging) return;
    const pt = toSvgCoords(e.clientX, e.clientY);
    const x = Math.round(Math.max(12, Math.min(VB_W - NODE_W - 12, pt.x - offset.current.x)) / GRID) * GRID;
    const y = Math.round(Math.max(12, Math.min(VB_H - NODE_H - 12, pt.y - offset.current.y)) / GRID) * GRID;
    if (x !== lastSnap.current.x || y !== lastSnap.current.y) {
      lastSnap.current = { x, y };
      soundFX.playTick();
    }
    setPositions((prev) => ({ ...prev, [dragging]: { x, y } }));
  };

  const onPointerUp = () => {
    if (dragging) {
      setDragging(null);
      soundFX.playDrop();
    }
  };

  return (
    <Box
      sx={{
        border: `1px solid ${t.hairline}`,
        borderRadius: '12px',
        bgcolor: t.card,
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          px: 2.5,
          py: 1.5,
          borderBottom: `1px solid ${t.hairline}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
          bgcolor: t.raised,
        }}
      >
        <Box>
          <Typography variant="h6" sx={{ fontSize: '0.9375rem', fontWeight: 500, color: t.textPrimary }}>
            Receivables topology
          </Typography>
          <Typography variant="caption" sx={{ color: t.textMuted }}>
            Drag nodes to inspect cashflow paths · Scrub forecast horizon
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.textSecondary }}>
              Horizon: {forecastDays}d
            </Typography>
            <Slider
              size="small"
              min={30}
              max={180}
              step={15}
              value={forecastDays}
              aria-label="Forecast horizon in days"
              onChange={(_, v) => {
                setForecastDays(v);
                soundFX.playTick();
              }}
              sx={{ width: 110, color: t.accent, '& .MuiSlider-thumb': { width: 12, height: 12 } }}
            />
          </Box>
          <Tooltip title="Reset topology">
            <IconButton
              size="small"
              aria-label="Reset topology"
              onClick={() => {
                soundFX.playClick();
                setPositions(DEFAULT_POSITIONS);
              }}
              sx={{ color: t.textSecondary }}
            >
              <RestartAlt sx={{ fontSize: 17 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Box
        className={isDark ? 'arch-grid-dark' : 'arch-grid-light'}
        sx={{ width: '100%', touchAction: 'none', userSelect: 'none' }}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          style={{ width: '100%', height: 'auto', display: 'block' }}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {edges.map(([fromId, toId]) => {
            const a = positions[fromId];
            const b = positions[toId];
            const x1 = a.x + NODE_W;
            const y1 = a.y + NODE_H / 2;
            const x2 = b.x;
            const y2 = b.y + NODE_H / 2;
            const dx = Math.max(30, Math.abs(x2 - x1) * 0.45);
            const active = selected === fromId || selected === toId;

            return (
              <path
                key={`${fromId}-${toId}`}
                d={`M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`}
                fill="none"
                stroke={active ? t.accent : t.hairlineStrong}
                strokeWidth={active ? 1.5 : 1}
                strokeDasharray={active ? 'none' : '3 3'}
              />
            );
          })}

          {nodes.map((node) => {
            const pos = positions[node.id];
            const isSel = selected === node.id;
            return (
              <g
                key={node.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                onPointerDown={(e) => onPointerDown(e, node.id)}
                style={{ cursor: dragging === node.id ? 'grabbing' : 'grab' }}
              >
                <rect
                  width={NODE_W}
                  height={NODE_H}
                  rx={10}
                  fill={isSel ? t.raised : t.card}
                  stroke={isSel ? t.accent : t.hairlineStrong}
                  strokeWidth={isSel ? 1.5 : 1}
                />
                <circle cx={14} cy={18} r={3} fill={node.tone} />
                <text
                  x={24}
                  y={22}
                  fill={t.textSecondary}
                  style={{ fontFamily: 'Instrument Sans, sans-serif', fontSize: '11px' }}
                >
                  {node.label}
                </text>
                <text
                  x={14}
                  y={47}
                  fill={t.textPrimary}
                  style={{ fontFamily: MONO, fontSize: '14px', fontWeight: 500 }}
                >
                  {node.metric}
                </text>
              </g>
            );
          })}
        </svg>
      </Box>
    </Box>
  );
};

export default LedgerTopology;
