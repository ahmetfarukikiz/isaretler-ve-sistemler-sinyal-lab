/* ==========================================================================
   3D Perspective & Orbit Canvas Engine — window.SinyalLab.Viz3D
   Zero-dependency offline 3D visualization for:
     1) Complex Frequency Spectrum: (ω, Re{X(ω)}, Im{X(ω)}) with Re/Im walls
     2) Complex Time Helix:         (t, Re{z(t)}, Im{z(t)})
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});
  const { PI, TWO_PI, fmtNum } = SL.Math;
  const { getThemeColors, setupCanvas, clearCanvas } = SL.Draw;

  const PRESET_CAMERAS = {
    iso:    { yaw: -0.58, pitch: 0.40, zoom: 1.0 },
    re:     { yaw: 0.0,   pitch: 0.0,  zoom: 1.05 }, // Front view: (ω horizontal, +Re upward)
    im:     { yaw: 0.0,   pitch: -PI / 2 + 0.02, zoom: 1.05 }, // Im view: (ω horizontal, +Im upward)
    phasor: { yaw: PI / 2, pitch: 0.0, zoom: 1.05 }  // Side view: (+Im rightward, +Re upward)
  };

  function createCamera(preset = 'iso') {
    const p = PRESET_CAMERAS[preset] || PRESET_CAMERAS.iso;
    return { yaw: p.yaw, pitch: p.pitch, zoom: p.zoom, target: null };
  }

  // 3D world coords:
  //   x = frequency ω (or time t)  -> right
  //   y = Re                       -> up
  //   z = Im                       -> toward viewer (+z)
  function projectPoint(x, y, z, cam, w, h) {
    const cy = Math.cos(cam.yaw);
    const sy = Math.sin(cam.yaw);
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    const y1 = y;

    const cp = Math.cos(cam.pitch);
    const sp = Math.sin(cam.pitch);
    const y2 = y1 * cp - z1 * sp;
    const z2 = y1 * sp + z1 * cp;
    const x2 = x1;

    const fov = 4.2;
    const dist = 4.8;
    const depth = Math.max(0.8, dist - z2);
    const persp = (fov / depth) * cam.zoom * Math.min(w * 0.33, h * 0.42);

    return {
      sx: w * 0.5 + x2 * persp,
      sy: h * 0.52 - y2 * persp,
      depth: z2,
      scale: persp
    };
  }

  function drawLine3D(ctx, p1, p2, color, lineWidth = 1.5, dash = []) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(p1.sx, p1.sy);
    ctx.lineTo(p2.sx, p2.sy);
    ctx.stroke();
    ctx.restore();
  }

  function fillQuad3D(ctx, pts, fillColor, strokeColor) {
    ctx.save();
    ctx.fillStyle = fillColor;
    ctx.beginPath();
    ctx.moveTo(pts[0].sx, pts[0].sy);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].sx, pts[i].sy);
    ctx.closePath();
    ctx.fill();
    if (strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawArrow3D(ctx, p1, p2, color, lineWidth = 2.6, headSize = 8) {
    const dx = p2.sx - p1.sx;
    const dy = p2.sy - p1.sy;
    const len = Math.hypot(dx, dy);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p1.sx, p1.sy);
    ctx.lineTo(p2.sx, p2.sy);
    ctx.stroke();

    if (len > 4) {
      const ang = Math.atan2(dy, dx);
      const hs = Math.min(headSize, len * 0.45);
      ctx.beginPath();
      ctx.moveTo(p2.sx, p2.sy);
      ctx.lineTo(p2.sx - hs * Math.cos(ang - 0.42), p2.sy - hs * Math.sin(ang - 0.42));
      ctx.lineTo(p2.sx - hs * Math.cos(ang + 0.42), p2.sy - hs * Math.sin(ang + 0.42));
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(p2.sx, p2.sy, 3.2, 0, TWO_PI);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---------- 1. 3D COMPLEX SPECTRUM: (ω, Re{X(ω)}, Im{X(ω)}) ----------
  function drawComplexSpectrum3D(canvas, cam, data) {
    if (!canvas) return;
    const { ctx, w, h } = setupCanvas(canvas);
    const c = getThemeColors();
    clearCanvas(ctx, w, h, c);

    const wLim = Math.max(1, data.wLim || 8);
    const valLim = Math.max(1, data.valLim || PI * 1.4);
    const xExtent = 1.6;
    const yzExtent = 1.0;
    const showProj = data.showProjections !== false;

    const toW = (ww) => (ww / wLim) * xExtent;
    const toV = (vv) => (vv / valLim) * yzExtent;
    const P = (x, y, z) => projectPoint(x, y, z, cam, w, h);

    ctx.save();

    // Projection Walls when showProj is ON:
    //  - Re Projection Back Wall at z = -yzExtent (shows 2D Re{X(ω)})
    //  - Im Projection Floor at y = -yzExtent (shows 2D Im{X(ω)})
    if (showProj) {
      // Back Re wall
      fillQuad3D(ctx, [
        P(-xExtent, -yzExtent, -yzExtent),
        P(xExtent, -yzExtent, -yzExtent),
        P(xExtent, yzExtent, -yzExtent),
        P(-xExtent, yzExtent, -yzExtent)
      ], c.green + '0c', c.green + '33');
      // Zero line on back Re wall
      drawLine3D(ctx, P(-xExtent, 0, -yzExtent), P(xExtent, 0, -yzExtent), c.green + '55', 1.1, [4, 4]);

      // Bottom Im floor
      fillQuad3D(ctx, [
        P(-xExtent, -yzExtent, -yzExtent),
        P(xExtent, -yzExtent, -yzExtent),
        P(xExtent, -yzExtent, yzExtent),
        P(-xExtent, -yzExtent, yzExtent)
      ], c.pink + '0c', c.pink + '33');
      // Zero line on bottom Im floor
      drawLine3D(ctx, P(-xExtent, -yzExtent, 0), P(xExtent, -yzExtent, 0), c.pink + '55', 1.1, [4, 4]);

      // Wall labels
      ctx.font = '700 10px "Inter", system-ui, sans-serif';
      const rwLbl = P(-xExtent * 0.96, yzExtent * 0.92, -yzExtent);
      ctx.fillStyle = c.green + 'cc';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('Re{X(ω)} İzdüşüm Duvarı', rwLbl.sx, rwLbl.sy);

      const iwLbl = P(-xExtent * 0.96, -yzExtent, yzExtent * 0.92);
      ctx.fillStyle = c.pink + 'cc';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText('Im{X(ω)} İzdüşüm Tabanı', iwLbl.sx, iwLbl.sy);
    }

    // Subtle central grid on y=0 and z=0
    const gridSteps = 4;
    for (let i = -gridSteps; i <= gridSteps; i++) {
      const t = i / gridSteps;
      drawLine3D(ctx, P(-xExtent, 0, t * yzExtent), P(xExtent, 0, t * yzExtent), c.grid, 0.9);
      drawLine3D(ctx, P(t * xExtent, 0, -yzExtent), P(t * xExtent, 0, yzExtent), c.grid, 0.9);
    }

    // Main 3D Coordinate Axes
    const axW0 = P(-xExtent * 1.08, 0, 0);
    const axW1 = P(xExtent * 1.12, 0, 0);
    drawArrow3D(ctx, axW0, axW1, c.axis, 1.8, 8);

    const axRe0 = P(0, -yzExtent * 1.05, 0);
    const axRe1 = P(0, yzExtent * 1.15, 0);
    drawArrow3D(ctx, axRe0, axRe1, c.green, 1.8, 8);

    const axIm0 = P(0, 0, -yzExtent * 1.05);
    const axIm1 = P(0, 0, yzExtent * 1.15);
    drawArrow3D(ctx, axIm0, axIm1, c.pink, 1.8, 8);

    // Axis Labels
    ctx.font = '700 12px "Inter", system-ui, sans-serif';
    ctx.fillStyle = c.text;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('ω (rad/sn)', axW1.sx + 6, axW1.sy);

    ctx.fillStyle = c.green;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('+Re (cos)', axRe1.sx, axRe1.sy - 5);

    ctx.fillStyle = c.pink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('+Im (+j)', axIm1.sx, axIm1.sy + 6);
    const axImNeg = P(0, 0, -yzExtent * 1.12);
    ctx.fillStyle = c.pink + 'aa';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText('−Im (−j)', axImNeg.sx, axImNeg.sy - 4);

    // Frequency ticks along ω axis
    const ticks = data.wTicks || SL.Draw.niceTicks(-wLim, wLim, 6);
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillStyle = c.muted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const tk of ticks) {
      if (Math.abs(tk) > wLim + 1e-4) continue;
      const wx = toW(tk);
      const pt = P(wx, 0, 0);
      const ptTick = P(wx, -0.04, 0);
      drawLine3D(ctx, pt, ptTick, c.axis, 1.2);
      if (Math.abs(tk) > 1e-4) {
        const lbl = data.wFormat ? data.wFormat(tk) : fmtNum(tk, 1);
        ctx.fillText(lbl, ptTick.sx, ptTick.sy + 3);
      }
    }

    // Prepare depth-sorted impulses
    const items = (data.impulses || []).map((imp) => {
      const wx = toW(imp.w);
      const ry = toV(imp.re);
      const iz = toV(imp.im);
      const base = P(wx, 0, 0);
      const tip = P(wx, ry, iz);
      const rePt = P(wx, ry, 0);
      const imPt = P(wx, 0, iz);
      // Wall projections
      const reWallBase = P(wx, 0, -yzExtent);
      const reWallTip = P(wx, ry, -yzExtent);
      const imFloorBase = P(wx, -yzExtent, 0);
      const imFloorTip = P(wx, -yzExtent, iz);
      return {
        imp, base, tip, rePt, imPt,
        reWallBase, reWallTip, imFloorBase, imFloorTip,
        depth: (base.depth + tip.depth) * 0.5
      };
    });

    // First draw wall & floor shadow projections (behind 3D vectors)
    if (showProj) {
      for (const item of items) {
        const { imp, tip, reWallBase, reWallTip, imFloorBase, imFloorTip } = item;
        const mag = Math.hypot(imp.re, imp.im);
        if (mag < 1e-4) continue;

        // Back wall Re{X(w)} projection
        if (Math.abs(imp.re) > 1e-3) {
          drawLine3D(ctx, tip, reWallTip, c.green + '44', 1.0, [3, 3]);
          drawLine3D(ctx, reWallBase, reWallTip, c.green + 'cc', imp.thin ? 1.6 : 2.3);
          ctx.fillStyle = c.green;
          ctx.beginPath();
          ctx.arc(reWallTip.sx, reWallTip.sy, 3.0, 0, TWO_PI);
          ctx.fill();
        } else {
          // Zero Re projection dot on back wall
          ctx.fillStyle = c.green + '55';
          ctx.beginPath();
          ctx.arc(reWallBase.sx, reWallBase.sy, 2.2, 0, TWO_PI);
          ctx.fill();
        }

        // Bottom floor Im{X(w)} projection
        if (Math.abs(imp.im) > 1e-3) {
          drawLine3D(ctx, tip, imFloorTip, c.pink + '44', 1.0, [3, 3]);
          drawLine3D(ctx, imFloorBase, imFloorTip, c.pink + 'cc', imp.thin ? 1.6 : 2.3);
          ctx.fillStyle = c.pink;
          ctx.beginPath();
          ctx.arc(imFloorTip.sx, imFloorTip.sy, 3.0, 0, TWO_PI);
          ctx.fill();
        } else {
          ctx.fillStyle = c.pink + '55';
          ctx.beginPath();
          ctx.arc(imFloorBase.sx, imFloorBase.sy, 2.2, 0, TWO_PI);
          ctx.fill();
        }
      }
    }

    // Painter's sort for foreground 3D vectors
    items.sort((a, b) => a.depth - b.depth);

    for (const item of items) {
      const { imp, base, tip, rePt, imPt } = item;
      const mag = Math.hypot(imp.re, imp.im);
      if (mag < 1e-4) continue;

      if (showProj && Math.abs(imp.re) > 1e-3 && Math.abs(imp.im) > 1e-3) {
        // Local Re & Im component legs right at ω
        drawLine3D(ctx, base, rePt, c.green + '99', 1.5);
        drawLine3D(ctx, tip, rePt, c.green + '66', 1.1, [3, 3]);
        drawLine3D(ctx, base, imPt, c.pink + '99', 1.5);
        drawLine3D(ctx, tip, imPt, c.pink + '66', 1.1, [3, 3]);
      }

      const col = imp.color || c.blue;
      drawArrow3D(ctx, base, tip, col, imp.thin ? 1.8 : 2.9, imp.thin ? 6 : 9);

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(tip.sx, tip.sy, imp.thin ? 2.8 : 3.8, 0, TWO_PI);
      ctx.fill();

      if (imp.label) {
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillStyle = col;
        ctx.textAlign = 'center';
        ctx.textBaseline = tip.sy <= base.sy ? 'bottom' : 'top';
        ctx.fillText(imp.label, tip.sx, tip.sy <= base.sy ? tip.sy - 6 : tip.sy + 6);
      }
    }

    // Optional Continuous 3D Complex Spectrum Curve: X(ω) = Re{X(ω)} + j Im{X(ω)} (L12 CTFT)
    if (typeof data.continuousCurve === 'function') {
      const N = data.curveSamples || 260;
      const col = data.curveColor || c.blue;
      const pts = [];
      for (let i = 0; i <= N; i++) {
        const ww = -wLim + (i / N) * (2 * wLim);
        const z = data.continuousCurve(ww);
        if (!z || !Number.isFinite(z.re) || !Number.isFinite(z.im)) {
          pts.push(null);
          continue;
        }
        const reClamped = Math.max(-valLim * 1.15, Math.min(valLim * 1.15, z.re));
        const imClamped = Math.max(-valLim * 1.15, Math.min(valLim * 1.15, z.im));
        const wx = toW(ww);
        const ry = toV(reClamped);
        const iz = toV(imClamped);
        pts.push({
          base: P(wx, 0, 0),
          tip: P(wx, ry, iz),
          reWall: P(wx, ry, -yzExtent),
          imFloor: P(wx, -yzExtent, iz)
        });
      }

      const strokePoly = (getPt, strokeCol, lw, dash = []) => {
        ctx.save();
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = lw;
        ctx.setLineDash(dash);
        ctx.beginPath();
        let started = false;
        for (const pt of pts) {
          if (!pt) { started = false; continue; }
          const p2 = getPt(pt);
          if (!started) { ctx.moveTo(p2.sx, p2.sy); started = true; }
          else ctx.lineTo(p2.sx, p2.sy);
        }
        ctx.stroke();
        ctx.restore();
      };

      // 1. Rear Re wall and bottom Im floor projections
      if (showProj) {
        strokePoly((pt) => pt.reWall, c.green + 'cc', 1.8);
        strokePoly((pt) => pt.imFloor, c.pink + 'cc', 1.8);
      }
      // 2. Subtle vertical ribs from ω-axis to 3D curve for depth perception
      const ribStep = Math.max(6, Math.floor(N / 28));
      for (let i = 0; i <= N; i += ribStep) {
        const pt = pts[i];
        if (!pt) continue;
        drawLine3D(ctx, pt.base, pt.tip, col + '38', 1.0);
      }
      // 3. Main foreground 3D curve
      strokePoly((pt) => pt.tip, col, 2.6);
    }

    ctx.font = '11px "Inter", system-ui, sans-serif';
    ctx.fillStyle = c.dim;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('Sürükle: 3D Döndür  •  Tekerlek: Yakınlaştır  •  1/j = −j (−Im yönü)', 10, h - 7);
    ctx.restore();
  }

  // ---------- 2. 3D TIME HELIX: (t, Re{z(t)}, Im{z(t)}) ----------
  function drawTimeHelix3D(canvas, cam, data) {
    if (!canvas) return;
    const { ctx, w, h } = setupCanvas(canvas);
    const c = getThemeColors();
    clearCanvas(ctx, w, h, c);

    const tMin = data.tMin ?? -PI;
    const tMax = data.tMax ?? PI;
    const yLim = Math.max(1.2, data.yLim || 2.0);
    const showProj = data.showProjections !== false;
    const xExtent = 1.6;
    const yzExtent = 1.0;

    const toX = (t) => (((t - tMin) / (tMax - tMin)) * 2 - 1) * xExtent;
    const toV = (v) => (v / yLim) * yzExtent;
    const P = (x, y, z) => projectPoint(x, y, z, cam, w, h);

    ctx.save();

    if (showProj) {
      // Re wall (z = -yzExtent) & Im floor (y = -yzExtent)
      fillQuad3D(ctx, [
        P(-xExtent, -yzExtent, -yzExtent), P(xExtent, -yzExtent, -yzExtent),
        P(xExtent, yzExtent, -yzExtent), P(-xExtent, yzExtent, -yzExtent)
      ], c.green + '0a', c.green + '2d');
      fillQuad3D(ctx, [
        P(-xExtent, -yzExtent, -yzExtent), P(xExtent, -yzExtent, -yzExtent),
        P(xExtent, -yzExtent, yzExtent), P(-xExtent, -yzExtent, yzExtent)
      ], c.pink + '0a', c.pink + '2d');
    }

    for (let i = -3; i <= 3; i++) {
      const f = i / 3;
      drawLine3D(ctx, P(-xExtent, f * yzExtent, 0), P(xExtent, f * yzExtent, 0), c.grid, 0.9);
      drawLine3D(ctx, P(-xExtent, 0, f * yzExtent), P(xExtent, 0, f * yzExtent), c.grid, 0.9);
    }

    const axT1 = P(xExtent * 1.12, 0, 0);
    const axRe1 = P(-xExtent, yzExtent * 1.15, 0);
    const axIm1 = P(-xExtent, 0, yzExtent * 1.15);
    drawArrow3D(ctx, P(-xExtent * 1.05, 0, 0), axT1, c.axis, 1.8, 8);
    drawArrow3D(ctx, P(-xExtent, -yzExtent, 0), axRe1, c.green, 1.7, 7);
    drawArrow3D(ctx, P(-xExtent, 0, -yzExtent), axIm1, c.pink, 1.7, 7);

    ctx.font = '700 11px "Inter", system-ui, sans-serif';
    ctx.fillStyle = c.text;
    ctx.textAlign = 'left';
    ctx.fillText('t (sn)', axT1.sx + 5, axT1.sy + 3);
    ctx.fillStyle = c.green;
    ctx.textAlign = 'center';
    ctx.fillText('+Re', axRe1.sx, axRe1.sy - 6);
    ctx.fillStyle = c.pink;
    ctx.fillText('+Im (j)', axIm1.sx, axIm1.sy + 12);

    const samples = 240;
    const helices = data.helices || [];
    const showTotal = data.showTotal !== false;
    const showHelix = data.showHelix !== false;
    let hasCompHelices = false;

    // Component wave projections on the back Re wall when showProj is ON
    if (showProj) {
      for (const hx of helices) {
        if (!hx.projectRe) continue;
        hasCompHelices = true;
        ctx.save();
        ctx.strokeStyle = hx.wallColor || hx.color || c.blue;
        ctx.lineWidth = 1.7;
        ctx.setLineDash(hx.dash || []);
        ctx.beginPath();
        for (let i = 0; i <= samples; i++) {
          const t = tMin + (i / samples) * (tMax - tMin);
          const reVal = hx.evalRe ? hx.evalRe(t) : hx.evalC(t).re;
          const pt = P(toX(t), toV(reVal), -yzExtent);
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.stroke();
        ctx.restore();
      }
    }

    // Wall/Floor projections of total Re & Im when showProj & showTotal are ON
    if (showProj && showTotal && data.evalReal) {
      ctx.save();
      ctx.strokeStyle = c.green;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const t = tMin + (i / samples) * (tMax - tMin);
        const pt = P(toX(t), toV(data.evalReal(t)), -yzExtent);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (showProj && showTotal && data.evalAnalytic) {
      ctx.save();
      ctx.strokeStyle = c.pink + 'cc';
      ctx.lineWidth = 1.9;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const t = tMin + (i / samples) * (tMax - tMin);
        const z = data.evalAnalytic(t);
        const pt = P(toX(t), -yzExtent, toV(z.im));
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 3D Helices in center space (only drawn when showHelix is ON)
    if (showHelix) {
      for (const hx of helices) {
        if (hx.isComponent) hasCompHelices = true;
        ctx.save();
        ctx.strokeStyle = hx.color || c.blue;
        ctx.lineWidth = hx.width || 2.0;
        ctx.setLineDash(hx.dash || []);
        ctx.beginPath();
        for (let i = 0; i <= samples; i++) {
          const t = tMin + (i / samples) * (tMax - tMin);
          const val = hx.evalC(t);
          const pt = P(toX(t), toV(val.re), toV(val.im));
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.stroke();
        ctx.restore();
      }
    }

    // Animated time slice vector at tNow
    if (showTotal && data.evalAnalytic && Number.isFinite(data.tNow)) {
      const tNow = data.tNow;
      const z = data.evalAnalytic(tNow);
      const tx = toX(tNow);
      const p0 = P(tx, 0, 0);
      const pTip = P(tx, toV(z.re), toV(z.im));
      if (showHelix) {
        drawArrow3D(ctx, p0, pTip, c.amber, 2.8, 9);
      }

      if (showProj) {
        const pReWall = P(tx, toV(z.re), -yzExtent);
        const pImFloor = P(tx, -yzExtent, toV(z.im));
        if (showHelix) {
          drawLine3D(ctx, pTip, pReWall, c.green + 'aa', 1.3, [3, 3]);
          drawLine3D(ctx, pTip, pImFloor, c.pink + 'aa', 1.3, [3, 3]);
        }
        ctx.fillStyle = c.green;
        ctx.beginPath(); ctx.arc(pReWall.sx, pReWall.sy, 4.2, 0, TWO_PI); ctx.fill();
        ctx.fillStyle = c.pink;
        ctx.beginPath(); ctx.arc(pImFloor.sx, pImFloor.sy, 4.0, 0, TWO_PI); ctx.fill();
      }
    }

    ctx.font = '11px "Inter", system-ui, sans-serif';
    ctx.fillStyle = c.dim;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    const footerMsg = !showHelix
      ? (showProj
        ? 'Yalnızca Re/Im Duvar İzdüşümleri (ortadaki 3D sarmal gizli)'
        : 'Hem 3D sarmal hem Re/Im izdüşümleri kapalı')
      : (showProj
        ? (hasCompHelices
          ? 'Mavi: Toplam Sarmal z(t)  •  Diğer Renkler: Bileşen Sarmalları  •  Arka Duvar: Re{z(t)}  •  Taban: Im{z(t)}'
          : 'Mavi: 3D Karmaşık Sarmal z(t)  •  Arka Duvar (Yeşil): x(t)=Re{z(t)}  •  Taban (Pembe): Im{z(t)}')
        : (hasCompHelices
          ? 'Mavi: Toplam Sarmal z(t)  •  Diğer Renkler: Bileşen Sarmalları (Re/Im izdüşümleri kapalı)'
          : 'Sadece 3D Karmaşık Sarmal z(t) (Re/Im izdüşümleri kapalı)'));
    ctx.fillText(footerMsg, 10, h - 7);
    ctx.restore();
  }

  // ---------- Orbit & Zoom Controller ----------
  function attachOrbit(canvas, cam, onChange) {
    if (!canvas || canvas._orbitAttached) return;
    canvas._orbitAttached = true;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      cam.target = null;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      cam.yaw += dx * 0.0085;
      cam.pitch = Math.max(-PI / 2 + 0.02, Math.min(PI / 2 - 0.02, cam.pitch + dy * 0.0085));
      onChange();
    });
    const stop = () => { dragging = false; };
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.08 : 0.92;
      cam.zoom = Math.max(0.55, Math.min(2.2, cam.zoom * factor));
      onChange();
    }, { passive: false });
  }

  function animateCameraTo(cam, presetName, onChange) {
    const dest = PRESET_CAMERAS[presetName] || PRESET_CAMERAS.iso;
    const start = { yaw: cam.yaw, pitch: cam.pitch, zoom: cam.zoom };
    const t0 = performance.now();
    const dur = 320;
    function step(now) {
      const u = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - u, 3);
      cam.yaw = start.yaw + (dest.yaw - start.yaw) * e;
      cam.pitch = start.pitch + (dest.pitch - start.pitch) * e;
      cam.zoom = start.zoom + (dest.zoom - start.zoom) * e;
      onChange();
      if (u < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  SL.Viz3D = {
    PRESET_CAMERAS,
    createCamera,
    drawComplexSpectrum3D,
    drawTimeHelix3D,
    attachOrbit,
    animateCameraTo
  };
})();
