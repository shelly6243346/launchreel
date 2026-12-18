(function () {
  "use strict";

  const STORE_KEY = "launchreel_projects_v1";
  const ACTIVE_KEY = "launchreel_active_v1";
  const dataApi = window.LaunchReelData;
  const motion = window.LaunchReelMotion;

  const els = {
    projectSelect: document.getElementById("projectSelect"),
    sampleBadge: document.getElementById("sampleBadge"),
    sceneList: document.getElementById("sceneList"),
    canvas: document.getElementById("studioCanvas"),
    timeline: document.getElementById("timeline"),
    playBtn: document.getElementById("playBtn"),
    restartBtn: document.getElementById("restartBtn"),
    timeReadout: document.getElementById("timeReadout"),
    speedSelect: document.getElementById("speedSelect"),
    soundBtn: document.getElementById("soundBtn"),
    sceneType: document.getElementById("sceneType"),
    sceneBadge: document.getElementById("sceneBadge"),
    sceneHeadline: document.getElementById("sceneHeadline"),
    sceneSub: document.getElementById("sceneSub"),
    sceneVo: document.getElementById("sceneVo"),
    sceneDuration: document.getElementById("sceneDuration"),
    durationReadout: document.getElementById("durationReadout"),
    sceneTransition: document.getElementById("sceneTransition"),
    feature1: document.getElementById("feature1"),
    feature2: document.getElementById("feature2"),
    feature3: document.getElementById("feature3"),
    metricValue: document.getElementById("metricValue"),
    metricLabel: document.getElementById("metricLabel"),
    sceneCta: document.getElementById("sceneCta"),
    brandName: document.getElementById("brandName"),
    brandMono: document.getElementById("brandMono"),
    brandPrimary: document.getElementById("brandPrimary"),
    brandSecondary: document.getElementById("brandSecondary"),
    brandTheme: document.getElementById("brandTheme"),
    brandType: document.getElementById("brandType"),
    toast: document.getElementById("toast"),
    recordProgress: document.getElementById("recordProgress"),
    exportStatus: document.getElementById("exportStatus")
  };

  let projects = [];
  let activeId = null;
  let selectedScene = 0;
  let filling = false;
  let recording = false;

  const player = new motion.LaunchReelPlayer(els.canvas, {
    aspect: "16:9",
    onTime: function (time, duration, playing) {
      const ratio = duration ? time / duration : 0;
      if (document.activeElement !== els.timeline) {
        els.timeline.value = String(Math.round(ratio * 1000));
      }
      els.timeReadout.textContent = motion.formatTime(time) + " / " + motion.formatTime(duration);
      els.playBtn.textContent = playing ? "Pause" : "Play";
      if (recording && duration) {
        els.recordProgress.style.width = Math.round(ratio * 100) + "%";
      }
    },
    onEnded: function () {
      els.playBtn.textContent = "Play";
    }
  });

  function toast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () {
      els.toast.classList.remove("show");
    }, 2200);
  }

  function currentProject() {
    return projects.find(function (project) {
      return project.id === activeId;
    }) || projects[0];
  }

  function currentScene() {
    const project = currentProject();
    return project && project.scenes[selectedScene];
  }

  function save() {
    localStorage.setItem(STORE_KEY, JSON.stringify(projects));
    localStorage.setItem(ACTIVE_KEY, activeId || "");
  }

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (Array.isArray(raw) && raw.length) {
        projects = raw;
      }
    } catch (err) {
      projects = [];
    }
    if (!projects.length) {
      projects = dataApi.SAMPLES.map(dataApi.clone);
    } else {
      dataApi.SAMPLES.forEach(function (sample) {
        if (!projects.some(function (project) { return project.id === sample.id; })) {
          projects.unshift(dataApi.clone(sample));
        }
      });
    }
    activeId = localStorage.getItem(ACTIVE_KEY) || projects[0].id;
    if (!projects.some(function (project) { return project.id === activeId; })) {
      activeId = projects[0].id;
    }
  }

  function renderProjectSelect() {
    els.projectSelect.innerHTML = "";
    projects.forEach(function (project) {
      const option = document.createElement("option");
      option.value = project.id;
      option.textContent = project.sample ? project.name + " · Sample Project" : project.name;
      els.projectSelect.appendChild(option);
    });
    els.projectSelect.value = activeId;
    const project = currentProject();
    els.sampleBadge.classList.toggle("hidden", !(project && project.sample));
  }

  function renderSceneList() {
    const project = currentProject();
    els.sceneList.innerHTML = "";
    (project.scenes || []).forEach(function (scene, index) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "scene-item" + (index === selectedScene ? " active" : "");
      button.innerHTML = "<strong>" + (index + 1) + ". " + escapeHtml(labelFor(scene.type)) + "</strong><small>" + escapeHtml(scene.headline || "Untitled scene") + " · " + Number(scene.duration).toFixed(1) + "s</small>";
      button.addEventListener("click", function () {
        selectedScene = index;
        fillInspector();
        renderSceneList();
        const locStart = project.scenes.slice(0, index).reduce(function (sum, item) {
          return sum + Number(item.duration || 0);
        }, 0);
        player.seek(locStart + 0.05);
      });
      els.sceneList.appendChild(button);
    });
  }

  function labelFor(type) {
    return {
      kinetic: "Hook",
      problem: "Problem",
      product: "Product Reveal",
      features: "Feature Spotlight",
      metrics: "Proof & Metrics",
      cta: "Call to Action"
    }[type] || "Scene";
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function fillInspector() {
    const scene = currentScene();
    const project = currentProject();
    if (!scene || !project) return;
    filling = true;
    els.sceneType.value = scene.type || "kinetic";
    els.sceneBadge.value = scene.badge || "";
    els.sceneHeadline.value = scene.headline || "";
    els.sceneSub.value = scene.subheadline || "";
    els.sceneVo.value = scene.voiceover || "";
    els.sceneDuration.value = String(scene.duration || 5);
    els.durationReadout.textContent = Number(scene.duration || 5).toFixed(1) + "s";
    els.sceneTransition.value = scene.transition || "fade";
    const features = scene.features || [];
    els.feature1.value = features[0] || "";
    els.feature2.value = features[1] || "";
    els.feature3.value = features[2] || "";
    els.metricValue.value = scene.metricValue || "";
    els.metricLabel.value = scene.metricLabel || "";
    els.sceneCta.value = scene.cta || "";
    els.brandName.value = project.brand.productName || project.name || "";
    els.brandMono.value = project.brand.monogram || "";
    els.brandPrimary.value = project.brand.primary || "#6366F1";
    els.brandSecondary.value = project.brand.secondary || "#E8A317";
    els.brandTheme.value = project.brand.theme || "obsidian";
    els.brandType.value = project.brand.type || "editorial";
    filling = false;
  }

  function syncPlayer() {
    const project = currentProject();
    player.project = project;
    player.draw();
  }

  function refresh() {
    renderProjectSelect();
    renderSceneList();
    fillInspector();
    syncPlayer();
    save();
  }

  function bindSceneField(el, writer) {
    el.addEventListener("input", function () {
      if (filling) return;
      const scene = currentScene();
      if (!scene) return;
      writer(scene, el.value);
      renderSceneList();
      syncPlayer();
      save();
    });
  }

  bindSceneField(els.sceneType, function (scene, value) { scene.type = value; });
  bindSceneField(els.sceneBadge, function (scene, value) { scene.badge = value; });
  bindSceneField(els.sceneHeadline, function (scene, value) { scene.headline = value; });
  bindSceneField(els.sceneSub, function (scene, value) { scene.subheadline = value; });
  bindSceneField(els.sceneVo, function (scene, value) { scene.voiceover = value; });
  bindSceneField(els.sceneTransition, function (scene, value) { scene.transition = value; });
  bindSceneField(els.sceneDuration, function (scene, value) {
    scene.duration = Math.max(2, Math.min(8, Number(value)));
    els.durationReadout.textContent = scene.duration.toFixed(1) + "s";
  });
  function writeFeatures(scene) {
    scene.features = [els.feature1.value, els.feature2.value, els.feature3.value].map(function (item) {
      return item.trim();
    }).filter(Boolean);
  }
  [els.feature1, els.feature2, els.feature3].forEach(function (input) {
    input.addEventListener("input", function () {
      if (filling) return;
      const scene = currentScene();
      if (!scene) return;
      writeFeatures(scene);
      syncPlayer();
      save();
    });
  });
  bindSceneField(els.metricValue, function (scene, value) { scene.metricValue = value; });
  bindSceneField(els.metricLabel, function (scene, value) { scene.metricLabel = value; });
  bindSceneField(els.sceneCta, function (scene, value) { scene.cta = value; });

  function bindBrand(el, writer) {
    el.addEventListener("input", function () {
      if (filling) return;
      const project = currentProject();
      writer(project, el.value);
      syncPlayer();
      renderProjectSelect();
      save();
    });
  }

  bindBrand(els.brandName, function (project, value) {
    project.brand.productName = value;
    project.name = value || project.name;
  });
  bindBrand(els.brandMono, function (project, value) { project.brand.monogram = value.toUpperCase(); });
  bindBrand(els.brandPrimary, function (project, value) { project.brand.primary = value; });
  bindBrand(els.brandSecondary, function (project, value) { project.brand.secondary = value; });
  bindBrand(els.brandTheme, function (project, value) { project.brand.theme = value; });
  bindBrand(els.brandType, function (project, value) { project.brand.type = value; });

  document.querySelectorAll(".inspector-tabs button").forEach(function (button) {
    button.addEventListener("click", function () {
      document.querySelectorAll(".inspector-tabs button").forEach(function (other) {
        other.classList.remove("active");
      });
      button.classList.add("active");
      document.getElementById("sceneTab").classList.toggle("hidden", button.dataset.tab !== "sceneTab");
      document.getElementById("brandTab").classList.toggle("hidden", button.dataset.tab !== "brandTab");
    });
  });

  els.projectSelect.addEventListener("change", function () {
    activeId = els.projectSelect.value;
    selectedScene = 0;
    player.pause();
    player.load(currentProject());
    refresh();
  });

  document.getElementById("addSceneBtn").addEventListener("click", function () {
    const project = currentProject();
    project.scenes.splice(selectedScene + 1, 0, dataApi.createBlankScene(project.scenes.length));
    selectedScene += 1;
    refresh();
  });

  document.getElementById("dupSceneBtn").addEventListener("click", function () {
    const project = currentProject();
    const copy = dataApi.clone(project.scenes[selectedScene]);
    copy.id = dataApi.uid("sc");
    project.scenes.splice(selectedScene + 1, 0, copy);
    selectedScene += 1;
    refresh();
  });

  document.getElementById("moveLeftBtn").addEventListener("click", function () {
    if (selectedScene <= 0) return;
    const scenes = currentProject().scenes;
    const swap = scenes[selectedScene - 1];
    scenes[selectedScene - 1] = scenes[selectedScene];
    scenes[selectedScene] = swap;
    selectedScene -= 1;
    refresh();
  });

  document.getElementById("moveRightBtn").addEventListener("click", function () {
    const scenes = currentProject().scenes;
    if (selectedScene >= scenes.length - 1) return;
    const swap = scenes[selectedScene + 1];
    scenes[selectedScene + 1] = scenes[selectedScene];
    scenes[selectedScene] = swap;
    selectedScene += 1;
    refresh();
  });

  document.getElementById("deleteSceneBtn").addEventListener("click", function () {
    const project = currentProject();
    if (project.scenes.length <= 1) {
      toast("A film needs at least one scene.");
      return;
    }
    project.scenes.splice(selectedScene, 1);
    selectedScene = Math.max(0, selectedScene - 1);
    refresh();
  });

  els.playBtn.addEventListener("click", function () {
    if (player.playing) player.pause();
    else player.play();
  });
  els.restartBtn.addEventListener("click", function () {
    player.restart();
  });
  els.timeline.addEventListener("input", function () {
    const duration = player.duration();
    player.pause();
    player.seek((Number(els.timeline.value) / 1000) * duration);
  });
  els.speedSelect.addEventListener("change", function () {
    player.setSpeed(Number(els.speedSelect.value));
  });
  els.soundBtn.addEventListener("click", function () {
    const next = els.soundBtn.textContent === "Sound Off";
    player.setSound(next);
    els.soundBtn.textContent = next ? "Sound On" : "Sound Off";
  });

  document.querySelectorAll("#aspectSwitch button").forEach(function (button) {
    button.addEventListener("click", function () {
      document.querySelectorAll("#aspectSwitch button").forEach(function (other) {
        other.classList.remove("active");
      });
      button.classList.add("active");
      player.setAspect(button.dataset.aspect);
    });
  });

  function openModal(id) {
    document.getElementById(id).classList.add("open");
  }
  function closeModals() {
    document.querySelectorAll(".modal-backdrop.open").forEach(function (modal) {
      modal.classList.remove("open");
    });
  }
  document.getElementById("briefBtn").addEventListener("click", function () { openModal("briefModal"); });
  document.getElementById("exportBtn").addEventListener("click", function () { openModal("exportModal"); });
  document.querySelectorAll("[data-close]").forEach(function (button) {
    button.addEventListener("click", closeModals);
  });
  document.querySelectorAll(".modal-backdrop").forEach(function (backdrop) {
    backdrop.addEventListener("click", function (event) {
      if (event.target === backdrop) closeModals();
    });
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeModals();
  });

  document.getElementById("briefForm").addEventListener("submit", function (event) {
    event.preventDefault();
    const brief = {
      productName: document.getElementById("briefName").value.trim(),
      oneLiner: document.getElementById("briefOneLiner").value.trim(),
      audience: document.getElementById("briefAudience").value.trim(),
      features: [
        document.getElementById("briefF1").value.trim(),
        document.getElementById("briefF2").value.trim(),
        document.getElementById("briefF3").value.trim()
      ],
      proof: document.getElementById("briefProof").value.trim(),
      cta: document.getElementById("briefCta").value.trim()
    };
    if (!brief.productName || !brief.oneLiner || !brief.audience || !brief.cta || brief.features.some(function (item) { return !item; })) {
      toast("Add the product name, one-liner, audience, three features, and CTA.");
      return;
    }
    const project = dataApi.generateFromBrief(brief);
    projects.push(project);
    activeId = project.id;
    selectedScene = 0;
    player.load(project);
    refresh();
    closeModals();
    event.target.reset();
    toast("Storyboard generated for " + project.name + ".");
  });

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function downloadText(text, filename, type) {
    downloadBlob(new Blob([text], { type: type || "text/plain" }), filename);
  }

  document.getElementById("copyScriptBtn").addEventListener("click", function () {
    const markdown = motion.shotListMarkdown(currentProject());
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(markdown).then(function () {
        els.exportStatus.textContent = "Shot list copied to the clipboard.";
      }).catch(function () {
        els.exportStatus.textContent = "Clipboard permission was blocked. Download the .md file instead.";
      });
    } else {
      els.exportStatus.textContent = "Clipboard is unavailable in this browser. Download the .md file instead.";
    }
  });

  document.getElementById("downloadScriptBtn").addEventListener("click", function () {
    const project = currentProject();
    downloadText(motion.shotListMarkdown(project), (project.name || "launchreel") + "-shot-list.md", "text/markdown");
    els.exportStatus.textContent = "Shot list downloaded.";
  });

  document.getElementById("exportJsonBtn").addEventListener("click", function () {
    const project = currentProject();
    downloadText(JSON.stringify(project, null, 2), (project.name || "launchreel") + "-project.json", "application/json");
    els.exportStatus.textContent = "Project JSON downloaded.";
  });

  document.getElementById("importJsonBtn").addEventListener("click", function () {
    document.getElementById("importJsonFile").click();
  });

  document.getElementById("importJsonFile").addEventListener("change", function (event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        if (!parsed || !Array.isArray(parsed.scenes) || !parsed.scenes.length) {
          throw new Error("Invalid project");
        }
        parsed.id = dataApi.uid("proj");
        parsed.sample = false;
        parsed.brand = parsed.brand || {};
        projects.push(parsed);
        activeId = parsed.id;
        selectedScene = 0;
        player.load(parsed);
        refresh();
        els.exportStatus.textContent = "Imported " + (parsed.name || "project") + ".";
      } catch (err) {
        els.exportStatus.textContent = "That file is not a valid LaunchReel project.";
      }
      event.target.value = "";
    };
    reader.readAsText(file);
  });

  function pickMime() {
    const types = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
    if (!window.MediaRecorder) return "";
    return types.find(function (type) { return MediaRecorder.isTypeSupported(type); }) || "";
  }

  document.getElementById("recordBtn").addEventListener("click", function () {
    if (recording) return;
    const canvas = els.canvas;
    const recordBtn = document.getElementById("recordBtn");
    if (!canvas.captureStream || !window.MediaRecorder) {
      els.exportStatus.textContent = "This browser cannot record canvas video. Export the shot list or project JSON, or try a current Chrome, Edge, or Firefox build.";
      return;
    }
    const mime = pickMime();
    let recorder;
    try {
      const stream = canvas.captureStream(30);
      recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    } catch (err) {
      els.exportStatus.textContent = "Recording could not start in this browser. You can still export the shot list and project JSON.";
      return;
    }
    const chunks = [];
    recording = true;
    recordBtn.disabled = true;
    recordBtn.textContent = "Recording…";
    els.recordProgress.style.width = "0%";
    els.exportStatus.textContent = "Recording the launch film…";
    recorder.ondataavailable = function (event) {
      if (event.data && event.data.size) chunks.push(event.data);
    };
    recorder.onstop = function () {
      recording = false;
      recordBtn.disabled = false;
      recordBtn.textContent = "Record & Download WebM Video";
      const blob = new Blob(chunks, { type: recorder.mimeType || "video/webm" });
      downloadBlob(blob, (currentProject().name || "launchreel") + "-launch-film.webm");
      els.recordProgress.style.width = "100%";
      els.exportStatus.textContent = "WebM download started.";
      player.pause();
    };
    const previousEnded = player.options.onEnded;
    player.options.onEnded = function () {
      if (recorder.state !== "inactive") recorder.stop();
      player.options.onEnded = previousEnded;
      if (previousEnded) previousEnded();
    };
    recorder.start(200);
    player.setSpeed(1);
    els.speedSelect.value = "1";
    player.seek(0);
    player.play();
  });

  load();
  const boot = function () {
    player.load(currentProject());
    refresh();
    player.play();
  };
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(boot).catch(boot);
  } else {
    boot();
  }
})();
