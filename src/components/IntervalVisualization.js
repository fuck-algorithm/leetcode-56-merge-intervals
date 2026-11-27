import React, { useRef } from 'react';
import './IntervalVisualization.css';

function IntervalVisualization({ step, language }) {
  const originalSectionRef = useRef(null);
  const mergedSectionRef = useRef(null);

  if (!step) return null;

  const { intervals, mergedIntervals, currentIndex, highlightIndices, message, type } = step;

  const getAllIntervals = [...intervals, ...mergedIntervals];
  const allValues = getAllIntervals.flatMap(i => [i.start, i.end]);
  const minValue = Math.min(...allValues);
  const maxValue = Math.max(...allValues);
  const range = maxValue - minValue || 1;

  const getTickCount = () => {
    if (range <= 10) return range + 1;
    if (range <= 20) return 11;
    if (range <= 50) return 11;
    return 15;
  };

  const tickCount = getTickCount();
  const tickStep = range / (tickCount - 1);

  const generateTicks = () => {
    const ticks = [];
    for (let i = 0; i < tickCount; i++) {
      const value = Math.round(minValue + i * tickStep);
      if (i === 0 || i === tickCount - 1 || !ticks.some(t => Math.abs(t - value) < tickStep * 0.3)) {
        ticks.push(value);
      }
    }
    return ticks;
  };

  const ticks = generateTicks();

  const assignTracks = (intervalsList) => {
    if (!intervalsList || intervalsList.length === 0) return [];

    const sorted = intervalsList.map((interval, idx) => ({
      ...interval,
      originalIndex: idx,
      track: 0
    })).sort((a, b) => a.start - b.start);

    const tracks = [];

    sorted.forEach(interval => {
      let assignedTrack = -1;
      for (let i = 0; i < tracks.length; i++) {
        if (tracks[i] <= interval.start) {
          assignedTrack = i;
          tracks[i] = interval.end;
          break;
        }
      }

      if (assignedTrack === -1) {
        assignedTrack = tracks.length;
        tracks.push(interval.end);
      }

      interval.track = assignedTrack;
    });

    return sorted.sort((a, b) => a.originalIndex - b.originalIndex);
  };

  const intervalsWithTracks = assignTracks(intervals);
  const mergedIntervalsWithTracks = assignTracks(mergedIntervals);

  const maxOriginalTrack = intervalsWithTracks.reduce((max, item) => Math.max(max, item.track), 0);

  const getColorForMergedIndex = (mergedIndex) => {
    const colors = [
      { primary: '#66bb6a', light: '#81c784', dark: '#4caf50', bg: '#2a3a2a' },
      { primary: '#42a5f5', light: '#64b5f6', dark: '#2196f3', bg: '#2a3a4a' },
      { primary: '#26c6da', light: '#4dd0e1', dark: '#00bcd4', bg: '#2a3a3a' },
      { primary: '#ffa726', light: '#ffb74d', dark: '#ff9800', bg: '#3a3a2a' },
      { primary: '#ec407a', light: '#f06292', dark: '#e91e63', bg: '#3a2a2a' },
      { primary: '#8d6e63', light: '#a1887f', dark: '#6d4c41', bg: '#2a2a2a' },
    ];
    return colors[mergedIndex % colors.length];
  };

  const getOriginalIntervalMergedIndex = (interval) => {
    return mergedIntervals.findIndex(merged =>
      interval.start >= merged.start && interval.end <= merged.end
    );
  };

  return (
    <div className="visualization-container">
      {type === 'initial' && (
        <div className="algorithm-hint">
          <strong>{language === 'zh' ? '💡 算法思路：' : '💡 Algorithm:'}</strong>
          {language === 'zh'
            ? '先排序，然后依次遍历。用"当前区间"记录正在处理的区间，遇到重叠就合并（扩展右边界），不重叠就保存当前区间并切换到新区间。'
            : 'Sort first, then iterate. Keep a "current interval" being processed. Merge if overlapping (extend right boundary), otherwise save current and switch to new interval.'
          }
        </div>
      )}

      <div className="legend">
        <div className="legend-item">
          <div className="legend-box legend-normal"></div>
          <span>{language === 'zh' ? '普通区间' : 'Normal'}</span>
        </div>
        <div className="legend-item">
          <div className="legend-box legend-highlight"></div>
          <span>{language === 'zh' ? '正在比较' : 'Comparing'}</span>
        </div>
        <div className="legend-item">
          <div className="legend-box legend-processing"></div>
          <span>{language === 'zh' ? '当前区间' : 'Current'}</span>
        </div>
        <div className="legend-item">
          <div className="legend-box legend-merged"></div>
          <span>{language === 'zh' ? '已合并' : 'Merged'}</span>
        </div>
      </div>

      <div className="intervals-section" ref={originalSectionRef}>
        <h3 className="section-title">
          {type === 'initial'
            ? (language === 'zh' ? '原始区间' : 'Original Intervals')
            : (language === 'zh' ? '排序后的区间' : 'Sorted Intervals')
          }
        </h3>
        <div className="intervals-display">
          {intervals.map((interval, idx) => {
            const isHighlighted = highlightIndices.includes(idx);
            const isCurrent = idx === currentIndex;
            const mergedIndex = getOriginalIntervalMergedIndex(interval);
            const colorGroup = mergedIndex >= 0 ? getColorForMergedIndex(mergedIndex) : null;

            return (
              <div
                key={idx}
                className={`interval-box ${isHighlighted ? 'highlighted' : ''} ${isCurrent ? 'current' : ''} ${colorGroup ? 'colored' : ''}`}
                style={colorGroup ? {
                  borderColor: colorGroup.light,
                  backgroundColor: colorGroup.bg,
                } : {}}
              >
                <div className="interval-content">
                  <span className="interval-bracket">[</span>
                  <span className="interval-value">{interval.start}</span>
                  <span className="interval-separator">,</span>
                  <span className="interval-value">{interval.end}</span>
                  <span className="interval-bracket">]</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {mergedIntervals.length > 0 && (
        <div className="intervals-section merged-section" ref={mergedSectionRef}>
          <h3 className="section-title">
            {language === 'zh'
              ? `合并结果（${type === 'complete' ? '最终' : '处理中'}）`
              : `Merged Result (${type === 'complete' ? 'Final' : 'In Progress'})`
            }
          </h3>

          <div className="intervals-display">
            {mergedIntervals.map((interval, idx) => {
              const isLast = idx === mergedIntervals.length - 1;
              const isProcessing = isLast && type !== 'complete';
              const colorGroup = getColorForMergedIndex(idx);

              return (
                <div
                  key={idx}
                  className={`interval-box merged ${isProcessing ? 'processing' : ''} colored`}
                  style={{
                    borderColor: isProcessing ? '#ffd700' : colorGroup.primary,
                    backgroundColor: colorGroup.bg,
                  }}
                >
                  <div className="interval-content">
                    <span className="interval-bracket">[</span>
                    <span className="interval-value">{interval.start}</span>
                    <span className="interval-separator">,</span>
                    <span className="interval-value">{interval.end}</span>
                    <span className="interval-bracket">]</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {intervals.length > 0 && range > 0 && (
        <div className="number-line-section">
          <h3 className="section-title">
            {language === 'zh' ? '数轴示意图' : 'Number Line Visualization'}
            <span className="section-subtitle">
              {language === 'zh' ? `（范围：${minValue} ~ ${maxValue}）` : `(Range: ${minValue} ~ ${maxValue})`}
            </span>
          </h3>
          <div className="number-line-container">
            <div className="number-line-wrapper">
              <div
                className="number-line"
                style={{ height: '100%' }}
              >
                <div className="baseline"></div>

                {mergedIntervalsWithTracks.length > 0 && (
                  <div
                    className="separator-line"
                    style={{
                      top: `${30 + (maxOriginalTrack + 1) * 22 + 15}px`
                    }}
                  >
                    <span className="separator-label">
                      {language === 'zh' ? '⬇ 合并 ⬇' : '⬇ Merge ⬇'}
                    </span>
                  </div>
                )}

                {ticks.map((value, i) => {
                  const position = ((value - minValue) / range) * 100;
                  return (
                    <div
                      key={`tick-${i}`}
                      className="number-line-tick"
                      style={{ left: `${position}%` }}
                    >
                      <div className="tick-mark"></div>
                      <div className="tick-label">{value}</div>
                    </div>
                  );
                })}

                {intervalsWithTracks.map((interval, idx) => {
                  const left = Math.max(0, Math.min(100, ((interval.start - minValue) / range) * 100));
                  const right = Math.max(0, Math.min(100, ((interval.end - minValue) / range) * 100));
                  const width = right - left;
                  const isActive = idx === currentIndex || highlightIndices.includes(idx);

                  const originalInterval = intervals[idx];
                  const mergedIndex = getOriginalIntervalMergedIndex(originalInterval);
                  const colorGroup = mergedIndex >= 0 ? getColorForMergedIndex(mergedIndex) : null;

                  const trackHeight = 22;
                  const topPosition = 30 + interval.track * trackHeight;

                  return (
                    <div
                      key={`original-${idx}`}
                      className={`number-line-interval original ${isActive ? 'active' : ''}`}
                      style={{
                        left: `${left}%`,
                        width: `${Math.max(width, 0.5)}%`,
                        top: `${topPosition}px`
                      }}
                    >
                      <div
                        className="interval-bar"
                        style={colorGroup ? {
                          backgroundColor: colorGroup.primary,
                          borderColor: colorGroup.light,
                        } : {}}
                      >
                        <div className="interval-endpoints">
                          <span className="endpoint start">{interval.start}</span>
                          <span className="endpoint end">{interval.end}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {mergedIntervalsWithTracks.length > 0 && mergedIntervalsWithTracks.map((interval, idx) => {
                  const left = Math.max(0, Math.min(100, ((interval.start - minValue) / range) * 100));
                  const right = Math.max(0, Math.min(100, ((interval.end - minValue) / range) * 100));
                  const width = right - left;
                  const isProcessing = idx === mergedIntervals.length - 1 && type !== 'complete';
                  const colorGroup = getColorForMergedIndex(idx);

                  const trackHeight = 22;
                  const startY = 30 + (maxOriginalTrack + 1) * trackHeight + 30;
                  const topPosition = startY + interval.track * trackHeight;

                  return (
                    <div
                      key={`merged-${idx}`}
                      className={`number-line-interval merged ${isProcessing ? 'processing' : ''}`}
                      style={{
                        left: `${left}%`,
                        width: `${Math.max(width, 0.5)}%`,
                        top: `${topPosition}px`
                      }}
                    >
                      <div
                        className="interval-bar"
                        style={isProcessing ? {
                          backgroundColor: '#ffd700',
                          borderColor: '#ffed4e',
                        } : {
                          backgroundColor: colorGroup.primary,
                          borderColor: colorGroup.light,
                        }}
                      >
                        <div className="interval-endpoints">
                          <span className="endpoint start">{interval.start}</span>
                          <span className="endpoint end">{interval.end}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="number-line-labels">
              <div className="label-row original-label">
                <div className="label-indicator"></div>
                {language === 'zh' ? '输入区间' : 'Input'}
              </div>
              <div className="label-row merged-label">
                <div className="label-indicator"></div>
                {language === 'zh' ? '合并后' : 'Merged'}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className={`status-display ${type}`}>
        <div className="status-icon">
          {type === 'initial' && '🚀'}
          {type === 'sort' && '🔄'}
          {type === 'pick_first' && '👆'}
          {type === 'compare_overlap' && '🔍'}
          {type === 'merge' && '🔗'}
          {type === 'compare_no_overlap' && '❌'}
          {type === 'add_and_pick_new' && '✅'}
          {type === 'complete' && '🎉'}
        </div>
        <div className="status-content">
          <div className="status-type">{step.description}</div>
          <div className="status-message">{message}</div>
        </div>
      </div>
    </div>
  );
}

export default IntervalVisualization;
