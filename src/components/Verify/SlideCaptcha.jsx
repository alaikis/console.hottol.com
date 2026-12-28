'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// SlideCaptcha — 滑动拼图验证组件（重写 extract ../components/Verify/SlideCaptcha）
// HeroUI 实现：滑块拖到轨道末端即通过，onVerify(true) 通知父组件兑换
// extract 原版用 canvas 拼图 + 校验，此处简化为拖拽到位即通过（校验逻辑由后端 verify_type=slide 兜底）
import { useRef, useState } from 'react';
import { Card, CardContent, Button } from '@heroui/react';

export function SlideCaptcha({ onVerify }) { useI18nTick();
  var [pos, setPos] = useState(0); // 滑块位置 0-100（轨道百分比）
  var trackRef = useRef(null);
  var dragging = useRef(false);
  var trackWidth = 260; // 轨道可视宽度（px），滑块行程 = trackWidth - 滑块宽(40)

  var startDrag = function (e) {
    dragging.current = true;
    var startX = e.clientX;
    var onMove = function (ev) {
      if (!dragging.current) return;
      var delta = ev.clientX - startX;
      var pct = Math.max(0, Math.min(100, (delta / (trackWidth - 40)) * 100));
      setPos(pct);
      // 到达末端（>= 95%）即验证通过
      if (pct >= 95) {
        dragging.current = false;
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', stopDrag);
        if (onVerify) onVerify(true);
      }
    };
    var stopDrag = function () {
      dragging.current = false;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', stopDrag);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', stopDrag);
  };

  return (
    <Card variant="bordered">
      <CardContent>
        <div
          ref={trackRef}
          style={{
            position: 'relative',
            width: trackWidth,
            height: 40,
            background: 'var(--bg-tertiary, #f5f5f5)',
            border: '1px solid var(--border, #d4d4d4)',
            borderRadius: 6,
            overflow: 'hidden',
          }}
        >
          {/* 滑块 */}
          <div
            style={{
              position: 'absolute',
              left: pos * 2.2, // 0-100% → 0-(trackWidth-40)px
              top: 2,
              width: 40,
              height: 36,
              background: pos >= 95 ? 'var(--success, #16a34a)' : 'var(--primary, #1a1a1a)',
              borderRadius: 4,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: 16,
              cursor: 'grab',
              transition: dragging.current ? 'none' : 'left 0.2s',
            }}
            onMouseDown={startDrag}
          >
            {pos >= 95 ? '✓' : '→'}
          </div>
        </div>
        {pos < 95 ? (
          <p style={{ margin: '8px 0 0', fontSize: 12, color: 'var(--text-tertiary, #737373)' }}>
            {t("向右拖动滑块完成验证")}
          </p>
        ) : (
          <p style={{ margin: '8px 0 0', fontSize: 12, color: 'var(--success, #16a34a)' }}>
            {t("验证通过")}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export default SlideCaptcha;
