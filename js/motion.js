/* LaunchReel HTML5 canvas motion engine. Classic script for file:// and GitHub Pages. */
(function (global) {
  "use strict";

  const ASPECTS = {
    "16:9": { w: 1280, h: 720, label: "16:9" },
    "1:1": { w: 1080, h: 1080, label: "1:1" },
    "9:16": { w: 720, h: 1280, label: "9:16" }
  };

  const THEMES = {
    obsidian: {
      bg: "#07080d",
      bg2: "#141722",
      grid: "rgba(255,255,255,0.055)",
      text: "#F6F1E8",
      muted: "rgba(246,241,232,0.64)",
      card: "rgba(16,18,28,0.86)",
      cardBorder: "rgba(255,255,255,0.12)",
      surface: "#1A1D29",
      ink: "#F6F1E8",
      glow: "rgba(99,102,241,0.28)"
    },
    editorial: {
      bg: "#F4EFE6",
      bg2: "#E6DCCB",
      grid: "rgba(28,24,18,0.08)",
      text: "#1A1612",
      muted: "rgba(26,22,18,0.62)",
      card: "rgba(255,252,247,0.92)",
      cardBorder: "rgba(26,22,18,0.12)",
      surface: "#FFFDF8",
      ink: "#1A1612",
      glow: "rgba(99,102,241,0.16)"
    },
    midnight: {
      bg: "#050614",
      bg2: "#10153A",
      grid: "rgba(129,140,248,0.12)",
      text: "#EEF0FF",
      muted: "rgba(238,240,255,0.64)",
      card: "rgba(10,14,40,0.84)",
      cardBorder: "rgba(129,140,248,0.28)",
      surface: "#141A44",
      ink: "#EEF0FF",
      glow: "rgba(99,102,241,0.38)"
    },
    paper: {
      bg: "#F7F0E4",
      bg2: "#EADCC6",
      grid: "rgba(92,52,18,0.08)",
      text: "#2A1C12",
      muted: "rgba(42,28,18,0.62)",
      card: "rgba(255,249,240,0.94)",
      cardBorder: "rgba(92,52,18,0.14)",
      surface: "#FFF8EE",
      ink: "#2A1C12",
      glow: "rgba(217,119,6,0.18)"
    }
  };

  const TYPE = {
    editorial: { display: "Fraunces", body: "Outfit" },
    geometric: { display: "Syne", body: "DM Sans" },
    technical: { display: "Space Grotesk", body: "IBM Plex Sans" },
    classic: { display: "Libre Baskerville", body: "Source Sans 3" }
  };

  function clamp(n, a, b) {
    return Math.max(a, Math.min(b, n));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function hexToRgb(hex) {
    const raw = String(hex || "#6366F1").replace("#", "");
    const full = raw.length === 3 ? raw.split("").map(function (c) { return c + c; }).join("") : raw;
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return { r: 99, g: 102, b: 241 };
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgba(hex, a) {
    const c = hexToRgb(hex);
    return "rgba(" + c.r + "," + c.g + "," + c.b + "," + a + ")";
  }

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function wrapText(ctx, text, maxWidth) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = [];
    let line = "";
    words.forEach(function (word) {
      const test = line ? line + " " + word : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    });
    if (line) lines.push(line);
    return lines.length ? lines : [""];
  }

  function totalDuration(project) {
    if (!project || !project.scenes) return 0;
    return project.scenes.reduce(function (sum, scene) {
      return sum + Number(scene.duration || 0);
    }, 0);
  }

  function locate(project, time) {
    const scenes = (project && project.scenes) || [];
    let acc = 0;
    for (let i = 0; i < scenes.length; i += 1) {
      const duration = Number(scenes[i].duration || 0);
      if (time < acc + duration || i === scenes.length - 1) {
        return {
          index: i,
          scene: scenes[i],
          start: acc,
          duration: duration,
          local: clamp(time - acc, 0, duration)
        };
      }
      acc += duration;
    }
    return { index: 0, scene: scenes[0], start: 0, duration: 0, local: 0 };
  }

  function fontsFor(project) {
    const key = (project && project.brand && project.brand.type) || "editorial";
    return TYPE[key] || TYPE.editorial;
  }

  function themeFor(project) {
    const key = (project && project.brand && project.brand.theme) || "obsidian";
    return THEMES[key] || THEMES.obsidian;
  }

  function drawBackdrop(ctx, w, h, t, theme, brand) {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, theme.bg);
    g.addColorStop(1, theme.bg2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const orb = ctx.createRadialGradient(
      w * (0.22 + Math.sin(t * 0.35) * 0.04),
      h * 0.18,
      20,
      w * 0.22,
      h * 0.18,
      Math.max(w, h) * 0.55
    );
    orb.addColorStop(0, rgba(brand.primary, 0.28));
    orb.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = orb;
    ctx.fillRect(0, 0, w, h);

    const orb2 = ctx.createRadialGradient(
      w * (0.82 + Math.cos(t * 0.28) * 0.03),
      h * 0.82,
      10,
      w * 0.82,
      h * 0.82,
      Math.max(w, h) * 0.48
    );
    orb2.addColorStop(0, rgba(brand.secondary, 0.2));
    orb2.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = orb2;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.strokeStyle = theme.grid;
    ctx.lineWidth = 1;
    const gap = Math.max(36, Math.round(w / 22));
    const drift = (t * 12) % gap;
    for (let x = -gap; x < w + gap; x += gap) {
      ctx.beginPath();
      ctx.moveTo(x + drift, 0);
      ctx.lineTo(x + drift, h);
      ctx.stroke();
    }
    for (let y = -gap; y < h + gap; y += gap) {
      ctx.beginPath();
      ctx.moveTo(0, y + drift * 0.4);
      ctx.lineTo(w, y + drift * 0.4);
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = rgba(brand.primary, 0.08);
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, Math.min(w, h) * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBadge(ctx, text, x, y, brand, fonts, progress) {
    if (!text) return 0;
    const p = easeOutCubic(clamp(progress, 0, 1));
    ctx.save();
    ctx.globalAlpha = p;
    ctx.font = "600 24px " + fonts.body + ", sans-serif";
    const padX = 14;
    const width = ctx.measureText(text).width + padX * 2;
    const height = 40;
    const yy = y + (1 - p) * 12;
    roundRect(ctx, x, yy, width, height, 16);
    ctx.fillStyle = rgba(brand.secondary, 0.16);
    ctx.fill();
    ctx.strokeStyle = rgba(brand.secondary, 0.7);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = brand.secondary;
    ctx.textBaseline = "middle";
    ctx.fillText(text, x + padX, yy + height / 2 + 0.5);
    ctx.restore();
    return height;
  }

  function drawKineticHeadline(ctx, text, x, y, maxWidth, size, color, fonts, local, align) {
    ctx.font = "700 " + size + "px " + fonts.display + ", Georgia, serif";
    const lines = wrapText(ctx, text, maxWidth);
    const lineHeight = size * 1.12;
    const words = [];
    lines.forEach(function (line) {
      line.split(" ").forEach(function (word) {
        words.push(word);
      });
    });
    let wordIndex = 0;
    lines.forEach(function (line, lineNo) {
      const lineWords = line.split(" ");
      const lineWidth = ctx.measureText(line).width;
      let cursor = align === "center" ? x + (maxWidth - lineWidth) / 2 : x;
      lineWords.forEach(function (word) {
        const delay = wordIndex * 0.055;
        const p = easeOutBack(clamp((local - delay) / 0.42, 0, 1));
        ctx.save();
        ctx.globalAlpha = clamp(p, 0, 1);
        ctx.fillStyle = color;
        ctx.textBaseline = "top";
        ctx.fillText(word, cursor, y + lineNo * lineHeight + (1 - clamp(p, 0, 1)) * 18);
        ctx.restore();
        cursor += ctx.measureText(word + " ").width;
        wordIndex += 1;
      });
    });
    return lines.length * lineHeight;
  }

  function drawSubhead(ctx, text, x, y, maxWidth, size, color, fonts, local, align) {
    const p = easeOutCubic(clamp((local - 0.28) / 0.45, 0, 1));
    ctx.save();
    ctx.globalAlpha = p;
    ctx.font = "500 " + size + "px " + fonts.body + ", sans-serif";
    ctx.fillStyle = color;
    ctx.textBaseline = "top";
    const lines = wrapText(ctx, text, maxWidth);
    lines.forEach(function (line, i) {
      const width = ctx.measureText(line).width;
      const xx = align === "center" ? x + (maxWidth - width) / 2 : x;
      ctx.fillText(line, xx, y + i * size * 1.35 + (1 - p) * 10);
    });
    ctx.restore();
    return lines.length * size * 1.35;
  }

  function drawMockWindow(ctx, x, y, w, h, project, theme, brand, fonts, local) {
    const p = easeOutCubic(clamp(local / 0.7, 0, 1));
    ctx.save();
    ctx.globalAlpha = p;
    ctx.translate(0, (1 - p) * 28);
    roundRect(ctx, x, y, w, h, 18);
    ctx.fillStyle = theme.card;
    ctx.fill();
    ctx.strokeStyle = theme.cardBorder;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = theme.surface;
    roundRect(ctx, x, y, w, 42, 18);
    ctx.fill();
    ctx.fillRect(x, y + 24, w, 18);
    ["#F87171", "#FBBF24", "#34D399"].forEach(function (color, i) {
      ctx.beginPath();
      ctx.fillStyle = color;
      ctx.arc(x + 22 + i * 16, y + 21, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.font = "600 16px " + fonts.body + ", sans-serif";
    ctx.fillStyle = theme.muted;
    ctx.fillText((project.brand.productName || project.name) + "  ·  Workspace", x + 78, y + 26);

    const side = Math.min(150, w * 0.24);
    ctx.fillStyle = rgba(brand.primary, 0.08);
    ctx.fillRect(x, y + 42, side, h - 42);
    ctx.font = "700 16px " + fonts.body + ", sans-serif";
    ctx.fillStyle = brand.primary;
    ctx.fillText(project.brand.monogram || "LR", x + 18, y + 72);
    ["Overview", "Pipeline", "Customers", "Reports"].forEach(function (label, i) {
      ctx.font = (i === 0 ? "600 " : "500 ") + "16px " + fonts.body + ", sans-serif";
      ctx.fillStyle = i === 0 ? theme.text : theme.muted;
      ctx.fillText(label, x + 18, y + 108 + i * 28);
    });

    const cardsX = x + side + 18;
    const cardW = (w - side - 54) / 3;
    for (let i = 0; i < 3; i += 1) {
      const cp = easeOutCubic(clamp((local - 0.18 - i * 0.08) / 0.4, 0, 1));
      ctx.save();
      ctx.globalAlpha = p * cp;
      roundRect(ctx, cardsX + i * (cardW + 10), y + 60, cardW, 78, 12);
      ctx.fillStyle = theme.surface;
      ctx.fill();
      ctx.strokeStyle = theme.cardBorder;
      ctx.stroke();
      ctx.fillStyle = theme.muted;
      ctx.font = "500 16px " + fonts.body + ", sans-serif";
      ctx.fillText(["Active", "This week", "Health"][i], cardsX + i * (cardW + 10) + 12, y + 82);
      ctx.fillStyle = theme.text;
      ctx.font = "700 26px " + fonts.display + ", serif";
      const values = ["128", "24", "96%"];
      ctx.fillText(values[i], cardsX + i * (cardW + 10) + 12, y + 112);
      ctx.restore();
    }

    const chartX = cardsX;
    const chartY = y + 156;
    const chartW = w - side - 36;
    const chartH = h - 184;
    roundRect(ctx, chartX, chartY, chartW, chartH, 12);
    ctx.fillStyle = theme.surface;
    ctx.fill();
    ctx.strokeStyle = theme.cardBorder;
    ctx.stroke();

    ctx.beginPath();
    const points = 18;
    for (let i = 0; i < points; i += 1) {
      const px = chartX + 16 + (i / (points - 1)) * (chartW - 32);
      const wave = Math.sin(i * 0.55 + local * 2.2) * 0.18 + 0.55 + i * 0.012;
      const py = chartY + chartH - 18 - wave * (chartH - 40) * easeOutCubic(clamp(local / 1.1, 0, 1));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = brand.primary;
    ctx.lineWidth = 3;
    ctx.stroke();

    const cursorT = (Math.sin(local * 1.4) + 1) / 2;
    const cx = chartX + 40 + cursorT * (chartW - 90);
    const cy = chartY + 36 + (1 - cursorT) * (chartH - 80);
    const spot = ctx.createRadialGradient(cx, cy, 4, cx, cy, 70);
    spot.addColorStop(0, rgba(brand.secondary, 0.28));
    spot.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.arc(cx, cy, 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = theme.text;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 14, cy + 18);
    ctx.lineTo(cx + 6, cy + 18);
    ctx.lineTo(cx + 8, cy + 28);
    ctx.lineTo(cx + 3, cy + 29);
    ctx.lineTo(cx + 1, cy + 19);
    ctx.lineTo(cx - 6, cy + 24);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawKineticScene(ctx, project, scene, local, w, h, theme, brand, fonts) {
    const portrait = h > w;
    const pad = portrait ? w * 0.1 : w * 0.09;
    const maxWidth = w - pad * 2;
    const titleSize = portrait ? 58 : Math.min(74, w * 0.056);
    drawBadge(ctx, scene.badge, pad, portrait ? h * 0.22 : h * 0.26, brand, fonts, local / 0.35);
    const titleH = drawKineticHeadline(
      ctx,
      scene.headline,
      pad,
      portrait ? h * 0.3 : h * 0.34,
      maxWidth,
      titleSize,
      theme.text,
      fonts,
      local,
      portrait ? "center" : "left"
    );
    drawSubhead(
      ctx,
      scene.subheadline,
      pad,
      (portrait ? h * 0.3 : h * 0.34) + titleH + 22,
      maxWidth,
      portrait ? 30 : 32,
      theme.muted,
      fonts,
      local,
      portrait ? "center" : "left"
    );
  }

  function drawProblemScene(ctx, project, scene, local, w, h, theme, brand, fonts, compact) {
    const portrait = h > w * 1.05 || compact;
    const pad = portrait ? w * 0.08 : w * 0.07;
    drawBadge(ctx, scene.badge, pad, pad + 8, brand, fonts, local / 0.3);
    const titleH = drawKineticHeadline(
      ctx,
      scene.headline,
      pad,
      pad + 52,
      w - pad * 2,
      portrait ? 44 : 50,
      theme.text,
      fonts,
      local,
      "left"
    );
    drawSubhead(ctx, scene.subheadline, pad, pad + 64 + titleH, w - pad * 2, 28, theme.muted, fonts, local, "left");

    const items = (scene.features && scene.features.length ? scene.features : ["Manual work", "Slow reviews", "Unclear story"]).slice(0, 3);
    const top = portrait ? h * 0.46 : h * 0.5;
    items.forEach(function (item, i) {
      const p = easeOutCubic(clamp((local - 0.25 - i * 0.12) / 0.4, 0, 1));
      const cardW = portrait ? w - pad * 2 : (w - pad * 2 - 24) / 3;
      const cardH = portrait ? 92 : 150;
      const x = portrait ? pad : pad + i * (cardW + 12);
      const y = portrait ? top + i * (cardH + 14) : top;
      ctx.save();
      ctx.globalAlpha = p;
      ctx.translate(0, (1 - p) * 20);
      roundRect(ctx, x, y, cardW, cardH, 16);
      ctx.fillStyle = theme.card;
      ctx.fill();
      ctx.strokeStyle = theme.cardBorder;
      ctx.stroke();
      ctx.fillStyle = brand.secondary;
      ctx.font = "700 18px " + fonts.body + ", sans-serif";
      ctx.fillText("0" + (i + 1), x + 18, y + 34);
      ctx.fillStyle = theme.text;
      ctx.font = "600 28px " + fonts.body + ", sans-serif";
      const lines = wrapText(ctx, item, cardW - 36);
      lines.forEach(function (line, li) {
        ctx.fillText(line, x + 18, y + 68 + li * 24);
      });
      ctx.restore();
    });
  }

  function drawProductScene(ctx, project, scene, local, w, h, theme, brand, fonts, compact) {
    const portrait = h > w * 1.05 || compact;
    const pad = portrait ? w * 0.08 : w * 0.06;
    drawBadge(ctx, scene.badge, pad, pad, brand, fonts, local / 0.3);
    drawKineticHeadline(
      ctx,
      scene.headline,
      pad,
      pad + 46,
      portrait ? w - pad * 2 : w * 0.38,
      portrait ? 42 : 40,
      theme.text,
      fonts,
      local,
      "left"
    );
    if (!portrait) {
      drawSubhead(ctx, scene.subheadline, pad, pad + 168, w * 0.36, 26, theme.muted, fonts, local, "left");
      drawMockWindow(ctx, w * 0.44, h * 0.18, w * 0.50, h * 0.68, project, theme, brand, fonts, local);
    } else {
      drawSubhead(ctx, scene.subheadline, pad, pad + 150, w - pad * 2, 26, theme.muted, fonts, local, "left");
      drawMockWindow(ctx, pad, h * 0.38, w - pad * 2, h * 0.52, project, theme, brand, fonts, local);
    }
  }

  function drawFeaturesScene(ctx, project, scene, local, w, h, theme, brand, fonts, compact) {
    const portrait = h > w * 1.05 || compact;
    const pad = portrait ? w * 0.08 : w * 0.07;
    drawBadge(ctx, scene.badge, pad, pad + 6, brand, fonts, local / 0.3);
    const titleH = drawKineticHeadline(ctx, scene.headline, pad, pad + 50, w - pad * 2, portrait ? 42 : 48, theme.text, fonts, local, "left");
    drawSubhead(ctx, scene.subheadline, pad, pad + 62 + titleH, w - pad * 2, 28, theme.muted, fonts, local, "left");
    const items = (scene.features && scene.features.length ? scene.features : (project.brief && project.brief.features) || []).slice(0, 3);
    const top = portrait ? h * 0.42 : h * 0.48;
    items.forEach(function (item, i) {
      const p = easeOutBack(clamp((local - 0.22 - i * 0.12) / 0.45, 0, 1));
      const cardW = portrait ? w - pad * 2 : (w - pad * 2 - 28) / 3;
      const cardH = portrait ? 110 : 188;
      const x = portrait ? pad : pad + i * (cardW + 14);
      const y = portrait ? top + i * (cardH + 16) : top;
      ctx.save();
      ctx.globalAlpha = clamp(p, 0, 1);
      ctx.translate(0, (1 - clamp(p, 0, 1)) * 24);
      roundRect(ctx, x, y, cardW, cardH, 18);
      ctx.fillStyle = theme.card;
      ctx.fill();
      ctx.strokeStyle = i === 1 ? rgba(brand.primary, 0.7) : theme.cardBorder;
      ctx.lineWidth = i === 1 ? 2 : 1.2;
      ctx.stroke();
      roundRect(ctx, x + 18, y + 18, 42, 42, 12);
      ctx.fillStyle = rgba(brand.primary, 0.16);
      ctx.fill();
      ctx.fillStyle = brand.primary;
      ctx.font = "700 18px " + fonts.body + ", sans-serif";
      ctx.fillText(String(i + 1), x + 33, y + 46);
      ctx.fillStyle = theme.text;
      ctx.font = "600 28px " + fonts.body + ", sans-serif";
      wrapText(ctx, item, cardW - 36).forEach(function (line, li) {
        ctx.fillText(line, x + 18, y + 88 + li * 26);
      });
      ctx.restore();
    });
  }

  function drawMetricsScene(ctx, project, scene, local, w, h, theme, brand, fonts) {
    const portrait = h > w;
    const pad = w * 0.1;
    drawBadge(ctx, scene.badge, portrait ? pad : w * 0.5 - 40, h * 0.18, brand, fonts, local / 0.3);
    const value = scene.metricValue || "";
    const counted = value ? String(Math.round(Number(value) * easeOutCubic(clamp(local / 1.15, 0, 1)))) : "";
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = brand.primary;
    ctx.font = "700 " + (portrait ? 120 : 148) + "px " + fonts.display + ", serif";
    ctx.globalAlpha = easeOutCubic(clamp(local / 0.4, 0, 1));
    ctx.fillText(counted || "✦", w / 2, h * 0.48);
    ctx.fillStyle = theme.text;
    ctx.font = "600 34px " + fonts.body + ", sans-serif";
    ctx.globalAlpha = easeOutCubic(clamp((local - 0.25) / 0.4, 0, 1));
    ctx.fillText(scene.metricLabel || scene.headline, w / 2, h * 0.58);
    ctx.restore();
    drawSubhead(ctx, scene.subheadline, pad, h * 0.64, w - pad * 2, 28, theme.muted, fonts, local, "center");
  }

  function drawCtaScene(ctx, project, scene, local, w, h, theme, brand, fonts) {
    const p = easeOutCubic(clamp(local / 0.5, 0, 1));
    ctx.save();
    ctx.globalAlpha = p;
    const mark = 86;
    const mx = w / 2 - mark / 2;
    const my = h * 0.22;
    roundRect(ctx, mx, my, mark, mark, 22);
    ctx.fillStyle = rgba(brand.primary, 0.16);
    ctx.fill();
    ctx.strokeStyle = brand.primary;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = theme.text;
    ctx.font = "700 28px " + fonts.display + ", serif";
    ctx.textAlign = "center";
    ctx.fillText(brand.monogram || "LR", w / 2, my + 54);
    ctx.restore();

    drawKineticHeadline(ctx, scene.headline, w * 0.1, h * 0.4, w * 0.8, h > w ? 46 : 54, theme.text, fonts, local, "center");
    drawSubhead(ctx, scene.subheadline, w * 0.12, h * 0.56, w * 0.76, 28, theme.muted, fonts, local, "center");

    const bp = easeOutBack(clamp((local - 0.35) / 0.45, 0, 1));
    const label = scene.cta || (project.brief && project.brief.cta) || "Get started";
    ctx.save();
    ctx.globalAlpha = clamp(bp, 0, 1);
    ctx.font = "700 24px " + fonts.body + ", sans-serif";
    const bw = Math.min(w * 0.72, ctx.measureText(label).width + 56);
    const bh = 54;
    const bx = (w - bw) / 2;
    const by = h * 0.68;
    roundRect(ctx, bx, by, bw, bh, 27);
    ctx.fillStyle = brand.primary;
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, w / 2, by + bh / 2 + 1);
    ctx.restore();
  }

  function drawSceneContents(ctx, project, scene, local, duration, w, h, compact) {
    if (!scene) return;
    const theme = themeFor(project);
    const brand = project.brand || {};
    const fonts = fontsFor(project);
    drawBackdrop(ctx, w, h, local + duration, theme, brand);
    const type = scene.type || "kinetic";
    if (type === "problem") drawProblemScene(ctx, project, scene, local, w, h, theme, brand, fonts, compact);
    else if (type === "product") drawProductScene(ctx, project, scene, local, w, h, theme, brand, fonts, compact);
    else if (type === "features") drawFeaturesScene(ctx, project, scene, local, w, h, theme, brand, fonts, compact);
    else if (type === "metrics") drawMetricsScene(ctx, project, scene, local, w, h, theme, brand, fonts);
    else if (type === "cta") drawCtaScene(ctx, project, scene, local, w, h, theme, brand, fonts);
    else drawKineticScene(ctx, project, scene, local, w, h, theme, brand, fonts);

    ctx.fillStyle = theme.muted;
    ctx.font = "500 18px " + fonts.body + ", sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(brand.productName || project.name || "LaunchReel", 28, h - 24);
    ctx.textAlign = "right";
    ctx.fillText("LaunchReel", w - 28, h - 24);
    ctx.textAlign = "left";
  }

  function applyTransition(ctx, w, h, style, progress, drawPrev, drawNext) {
    const p = easeInOutCubic(clamp(progress, 0, 1));
    if (style === "slide-up") {
      ctx.save();
      ctx.translate(0, -p * h);
      drawPrev();
      ctx.restore();
      ctx.save();
      ctx.translate(0, (1 - p) * h);
      drawNext();
      ctx.restore();
      return;
    }
    if (style === "zoom") {
      ctx.save();
      ctx.globalAlpha = 1 - p;
      ctx.translate(w / 2, h / 2);
      ctx.scale(1 + p * 0.08, 1 + p * 0.08);
      ctx.translate(-w / 2, -h / 2);
      drawPrev();
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = p;
      ctx.translate(w / 2, h / 2);
      ctx.scale(0.92 + p * 0.08, 0.92 + p * 0.08);
      ctx.translate(-w / 2, -h / 2);
      drawNext();
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.globalAlpha = 1 - p;
    drawPrev();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = p;
    drawNext();
    ctx.restore();
  }

  function renderProject(ctx, project, time, w, h, compact) {
    ctx.clearRect(0, 0, w, h);
    if (!project || !project.scenes || !project.scenes.length) {
      ctx.fillStyle = "#07080d";
      ctx.fillRect(0, 0, w, h);
      return;
    }
    const loc = locate(project, time);
    const transDur = Math.min(0.48, loc.duration * 0.22);
    const prev = loc.index > 0 ? project.scenes[loc.index - 1] : null;
    if (prev && loc.local < transDur) {
      const prevDur = Number(prev.duration || 0);
      applyTransition(
        ctx,
        w,
        h,
        loc.scene.transition || "fade",
        loc.local / transDur,
        function () {
          drawSceneContents(ctx, project, prev, prevDur, prevDur, w, h, compact);
        },
        function () {
          drawSceneContents(ctx, project, loc.scene, loc.local, loc.duration, w, h, compact);
        }
      );
    } else {
      drawSceneContents(ctx, project, loc.scene, loc.local, loc.duration, w, h, compact);
    }
  }

  function LaunchReelPlayer(canvas, options) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.options = options || {};
    this.project = null;
    this.aspect = this.options.aspect || "16:9";
    this.playing = false;
    this.time = 0;
    this.speed = 1;
    this.loop = !!this.options.loop;
    this.soundOn = false;
    this.audio = null;
    this.lastTs = 0;
    this.raf = 0;
    this.destroyed = false;
    this.resize();
    this.tick = this.tick.bind(this);
    this.raf = requestAnimationFrame(this.tick);
    if (this.options.autoplay) this.play();
  }

  LaunchReelPlayer.prototype.resize = function () {
    const spec = ASPECTS[this.aspect] || ASPECTS["16:9"];
    this.canvas.width = spec.w;
    this.canvas.height = spec.h;
    this.canvas.style.aspectRatio = spec.w + " / " + spec.h;
  };

  LaunchReelPlayer.prototype.setAspect = function (aspect) {
    if (!ASPECTS[aspect]) return;
    this.aspect = aspect;
    this.resize();
    this.draw();
  };

  LaunchReelPlayer.prototype.load = function (project) {
    this.project = project;
    this.time = 0;
    this.draw();
  };

  LaunchReelPlayer.prototype.duration = function () {
    return totalDuration(this.project);
  };

  LaunchReelPlayer.prototype.play = function () {
    this.playing = true;
    this.lastTs = 0;
    if (this.time >= this.duration()) this.time = 0;
    this.syncAudio();
  };

  LaunchReelPlayer.prototype.pause = function () {
    this.playing = false;
    this.syncAudio();
  };

  LaunchReelPlayer.prototype.restart = function () {
    this.time = 0;
    this.play();
  };

  LaunchReelPlayer.prototype.seek = function (time) {
    this.time = clamp(time, 0, this.duration());
    this.draw();
    if (this.options.onTime) this.options.onTime(this.time, this.duration(), this.playing);
  };

  LaunchReelPlayer.prototype.setSpeed = function (speed) {
    this.speed = speed;
  };

  LaunchReelPlayer.prototype.setSound = function (on) {
    this.soundOn = !!on;
    this.syncAudio();
  };

  LaunchReelPlayer.prototype.ensureAudio = function () {
    if (this.audio || !global.AudioContext && !global.webkitAudioContext) return;
    const Ctx = global.AudioContext || global.webkitAudioContext;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = "sine";
    osc.frequency.value = 72;
    filter.type = "lowpass";
    filter.frequency.value = 240;
    gain.gain.value = 0;
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    this.audio = { ctx: ctx, osc: osc, gain: gain };
  };

  LaunchReelPlayer.prototype.syncAudio = function () {
    if (!this.soundOn) {
      if (this.audio) this.audio.gain.gain.setTargetAtTime(0, this.audio.ctx.currentTime, 0.05);
      return;
    }
    this.ensureAudio();
    if (!this.audio) return;
    if (this.audio.ctx.state === "suspended") this.audio.ctx.resume();
    const level = this.playing ? 0.035 : 0;
    this.audio.gain.gain.setTargetAtTime(level, this.audio.ctx.currentTime, 0.08);
    const pulse = 68 + Math.sin(this.time * 2.2) * 6;
    this.audio.osc.frequency.setTargetAtTime(pulse, this.audio.ctx.currentTime, 0.1);
  };

  LaunchReelPlayer.prototype.draw = function () {
    const spec = ASPECTS[this.aspect] || ASPECTS["16:9"];
    const compact = this.canvas.getBoundingClientRect().width > 0 && this.canvas.getBoundingClientRect().width < 560;
    renderProject(this.ctx, this.project, this.time, spec.w, spec.h, compact);
  };

  LaunchReelPlayer.prototype.tick = function (ts) {
    if (this.destroyed) return;
    if (!this.lastTs) this.lastTs = ts;
    const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
    this.lastTs = ts;
    if (this.playing) {
      this.time += dt * this.speed;
      const dur = this.duration();
      if (this.time >= dur) {
        if (this.loop) {
          this.time = 0;
        } else {
          this.time = dur;
          this.playing = false;
          if (this.options.onEnded) this.options.onEnded();
        }
      }
      this.syncAudio();
    }
    this.draw();
    if (this.options.onTime) this.options.onTime(this.time, this.duration(), this.playing);
    this.raf = requestAnimationFrame(this.tick);
  };

  LaunchReelPlayer.prototype.destroy = function () {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
    if (this.audio) {
      try { this.audio.osc.stop(); } catch (err) { /* already stopped */ }
      this.audio.ctx.close();
    }
  };

  function formatTime(seconds) {
    const s = Math.max(0, seconds || 0);
    const m = Math.floor(s / 60);
    const r = Math.floor(s % 60);
    const cs = Math.floor((s % 1) * 10);
    return m + ":" + String(r).padStart(2, "0") + "." + cs;
  }

  function shotListMarkdown(project) {
    const lines = [];
    lines.push("# " + (project.name || "Launch film") + " — Production Script & Shot List");
    lines.push("");
    lines.push(project.tagline || "");
    lines.push("");
    lines.push("Generated with LaunchReel.");
    lines.push("");
    let t = 0;
    (project.scenes || []).forEach(function (scene, i) {
      const start = t;
      const end = t + Number(scene.duration || 0);
      lines.push("## Scene " + (i + 1) + " · " + formatTime(start) + "–" + formatTime(end));
      lines.push("");
      lines.push("- Layout: " + scene.type);
      lines.push("- Transition: " + scene.transition);
      lines.push("- Badge: " + (scene.badge || "—"));
      lines.push("- Headline: " + (scene.headline || "—"));
      lines.push("- Subheadline: " + (scene.subheadline || "—"));
      lines.push("- Voiceover: " + (scene.voiceover || "—"));
      lines.push("");
      t = end;
    });
    return lines.join("\n");
  }

  global.LaunchReelMotion = {
    ASPECTS: ASPECTS,
    THEMES: THEMES,
    TYPE: TYPE,
    LaunchReelPlayer: LaunchReelPlayer,
    totalDuration: totalDuration,
    locate: locate,
    formatTime: formatTime,
    shotListMarkdown: shotListMarkdown,
    renderProject: renderProject
  };
})(window);
