/* LaunchReel sample projects and deterministic brief-to-storyboard generator. */
(function (global) {
  "use strict";

  function uid(prefix) {
    return (prefix || "id") + "_" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  }

  function scene(partial) {
    return Object.assign(
      {
        id: uid("sc"),
        type: "kinetic",
        badge: "",
        headline: "",
        subheadline: "",
        voiceover: "",
        duration: 5,
        transition: "fade",
        features: [],
        metricValue: "",
        metricLabel: "",
        cta: ""
      },
      partial
    );
  }

  function brand(partial) {
    return Object.assign(
      {
        productName: "LaunchReel",
        monogram: "LR",
        primary: "#6366F1",
        secondary: "#E8A317",
        theme: "obsidian",
        type: "editorial"
      },
      partial
    );
  }

  const SAMPLES = [
    {
      id: "sample_pulseledger",
      sample: true,
      name: "PulseLedger",
      tagline: "AI cashflow copilot for small agencies",
      brief: {
        productName: "PulseLedger",
        oneLiner: "See cash runway before payroll Friday sneaks up on you.",
        audience: "independent agencies and studio finance leads",
        features: [
          "Live runway forecast from invoices and retainers",
          "Auto-categorize expenses the moment they land",
          "Polite payment nudges that protect client relationships"
        ],
        proof: "Pilot agencies recovered 11 hours a week on cash admin.",
        cta: "Start a 14-day PulseLedger trial"
      },
      brand: brand({
        productName: "PulseLedger",
        monogram: "PL",
        primary: "#6366F1",
        secondary: "#E8A317",
        theme: "obsidian",
        type: "editorial"
      }),
      scenes: [
        scene({
          type: "kinetic",
          badge: "Launch film",
          headline: "Payroll Friday should not feel like a surprise.",
          subheadline: "PulseLedger is the AI cashflow copilot for small agencies.",
          voiceover: "If you run a studio, you already know the feeling. Friday is coming, and the cash picture is still a spreadsheet guess.",
          duration: 5,
          transition: "fade"
        }),
        scene({
          type: "problem",
          badge: "The stall",
          headline: "Agency cash lives in too many tabs.",
          subheadline: "Retainers, contractor invoices, and late clients never sit in one honest view.",
          voiceover: "Most agencies stitch cashflow from bank exports, inbox threads, and a forecast that is already out of date.",
          duration: 5.5,
          transition: "slide-up",
          features: ["Scattered invoices", "Guesswork runway", "Awkward payment chasing"]
        }),
        scene({
          type: "product",
          badge: "Meet PulseLedger",
          headline: "Your runway, finally in motion.",
          subheadline: "A calm cash cockpit that updates as invoices, retainers, and payouts change.",
          voiceover: "PulseLedger reads the week ahead, flags the squeeze, and shows exactly which clients keep the studio healthy.",
          duration: 6,
          transition: "zoom"
        }),
        scene({
          type: "features",
          badge: "What it does",
          headline: "Three moves. One clearer Friday.",
          subheadline: "Forecast, categorize, and collect without hiring a finance team.",
          voiceover: "Forecast runway from live retainers. Categorize spend as it lands. Nudge late payers without burning the relationship.",
          duration: 6.5,
          transition: "slide-up",
          features: [
            "Live runway forecast from invoices and retainers",
            "Auto-categorize expenses the moment they land",
            "Polite payment nudges that protect client relationships"
          ]
        }),
        scene({
          type: "metrics",
          badge: "Proof",
          headline: "11 hours back every week.",
          subheadline: "Pilot agencies recovered 11 hours a week on cash admin.",
          voiceover: "In early pilots, agency operators got eleven hours a week back from cash admin and stopped guessing at runway.",
          duration: 5,
          transition: "fade",
          metricValue: "11",
          metricLabel: "hours recovered weekly"
        }),
        scene({
          type: "cta",
          badge: "Now showing",
          headline: "Make payroll Friday boring again.",
          subheadline: "Open a studio workspace and see next month before it arrives.",
          voiceover: "Start a fourteen-day PulseLedger trial and give your agency a cash picture you can trust.",
          duration: 5,
          transition: "zoom",
          cta: "Start a 14-day PulseLedger trial"
        })
      ]
    },
    {
      id: "sample_relaydesk",
      sample: true,
      name: "RelayDesk",
      tagline: "Zero-inbox customer support routing for e-commerce teams",
      brief: {
        productName: "RelayDesk",
        oneLiner: "Route every shopper question to the teammate who can close it.",
        audience: "e-commerce support leads and CX operators",
        features: [
          "Intent routing from order status and message tone",
          "Order-aware reply drafts pulled from the live cart",
          "SLA heatmaps that show which queues are slipping"
        ],
        proof: "Launch partners brought first response under 4 minutes.",
        cta: "Connect your store to RelayDesk"
      },
      brand: brand({
        productName: "RelayDesk",
        monogram: "RD",
        primary: "#4F46E5",
        secondary: "#F59E0B",
        theme: "midnight",
        type: "geometric"
      }),
      scenes: [
        scene({
          type: "kinetic",
          badge: "Support, directed",
          headline: "The inbox is not a strategy.",
          subheadline: "RelayDesk routes e-commerce support before the queue piles up.",
          voiceover: "Shoppers do not care which teammate is free. They care that someone who can help answers first.",
          duration: 5,
          transition: "fade"
        }),
        scene({
          type: "problem",
          badge: "The pile-up",
          headline: "Every ticket waits in the same line.",
          subheadline: "WISMO, refunds, and wholesale questions share one overloaded inbox.",
          voiceover: "When every conversation lands in one pile, simple order questions steal time from the tickets that actually need a human.",
          duration: 5.5,
          transition: "slide-up",
          features: ["Shared inbox chaos", "Copy-paste order lookups", "SLA misses after lunch"]
        }),
        scene({
          type: "product",
          badge: "Meet RelayDesk",
          headline: "Zero-inbox routing for store teams.",
          subheadline: "Intent, order context, and priority land on the right desk automatically.",
          voiceover: "RelayDesk reads the order, the intent, and the clock, then places each conversation with the teammate who can close it.",
          duration: 6,
          transition: "zoom"
        }),
        scene({
          type: "features",
          badge: "How it routes",
          headline: "Context first. Then the reply.",
          subheadline: "Give agents the order, the policy, and the next best action.",
          voiceover: "Intent routing, order-aware drafts, and SLA heatmaps keep the floor calm even on drop day.",
          duration: 6.5,
          transition: "slide-up",
          features: [
            "Intent routing from order status and message tone",
            "Order-aware reply drafts pulled from the live cart",
            "SLA heatmaps that show which queues are slipping"
          ]
        }),
        scene({
          type: "metrics",
          badge: "Proof",
          headline: "First response in 4 minutes.",
          subheadline: "Launch partners brought first response under 4 minutes.",
          voiceover: "Launch partners cut first response to under four minutes without adding headcount.",
          duration: 5,
          transition: "fade",
          metricValue: "4",
          metricLabel: "minute first response"
        }),
        scene({
          type: "cta",
          badge: "Go live",
          headline: "Give every shopper a faster answer.",
          subheadline: "Connect Shopify or your helpdesk and watch the queue sort itself.",
          voiceover: "Connect your store to RelayDesk and turn the support inbox into a routing desk.",
          duration: 5,
          transition: "zoom",
          cta: "Connect your store to RelayDesk"
        })
      ]
    },
    {
      id: "sample_metricforge",
      sample: true,
      name: "MetricForge",
      tagline: "Self-serve product analytics for SaaS teams",
      brief: {
        productName: "MetricForge",
        oneLiner: "Answer product questions without waiting on a data ticket.",
        audience: "SaaS founders, PMs, and growth leads",
        features: [
          "Event explorer that speaks in product language",
          "Funnel snapshots for activation and upgrade",
          "Retention cohorts you can share in one link"
        ],
        proof: "Design partners reached a first insight in under 10 minutes.",
        cta: "Open a MetricForge workspace"
      },
      brand: brand({
        productName: "MetricForge",
        monogram: "MF",
        primary: "#4338CA",
        secondary: "#D97706",
        theme: "paper",
        type: "technical"
      }),
      scenes: [
        scene({
          type: "kinetic",
          badge: "Product analytics",
          headline: "Stop waiting on a data ticket.",
          subheadline: "MetricForge is self-serve product analytics for SaaS teams.",
          voiceover: "The question is simple. Did last week's onboarding change actually help? The answer should not take a sprint.",
          duration: 5,
          transition: "fade"
        }),
        scene({
          type: "problem",
          badge: "The bottleneck",
          headline: "Insight is stuck behind SQL.",
          subheadline: "Founders and PMs still queue behind dashboards they cannot change.",
          voiceover: "When only one analyst can answer product questions, every launch review starts with a delay.",
          duration: 5.5,
          transition: "slide-up",
          features: ["Ticket-based reporting", "Stale weekly dashboards", "No shared funnel language"]
        }),
        scene({
          type: "product",
          badge: "Meet MetricForge",
          headline: "Ask the product. Get the chart.",
          subheadline: "Explore events, funnels, and retention without leaving the workspace.",
          voiceover: "MetricForge turns product language into live charts, so the team can inspect activation the same afternoon.",
          duration: 6,
          transition: "zoom"
        }),
        scene({
          type: "features",
          badge: "Inside the workspace",
          headline: "Explore. Funnel. Retain.",
          subheadline: "Three views that cover the questions SaaS teams ask every week.",
          voiceover: "Search events in plain language, snapshot the upgrade funnel, and share a retention cohort with one link.",
          duration: 6.5,
          transition: "slide-up",
          features: [
            "Event explorer that speaks in product language",
            "Funnel snapshots for activation and upgrade",
            "Retention cohorts you can share in one link"
          ]
        }),
        scene({
          type: "metrics",
          badge: "Proof",
          headline: "First insight in 10 minutes.",
          subheadline: "Design partners reached a first insight in under 10 minutes.",
          voiceover: "Design partners went from signup to a first product insight in under ten minutes.",
          duration: 5,
          transition: "fade",
          metricValue: "10",
          metricLabel: "minutes to first insight"
        }),
        scene({
          type: "cta",
          badge: "Open the forge",
          headline: "Give the team its own analytics desk.",
          subheadline: "Invite product, growth, and success into one shared workspace.",
          voiceover: "Open a MetricForge workspace and let the people closest to the product answer their own questions.",
          duration: 5,
          transition: "zoom",
          cta: "Open a MetricForge workspace"
        })
      ]
    }
  ];

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function monogramFrom(name) {
    const parts = String(name || "LR")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!parts.length) return "LR";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function parseMetric(proof) {
    const text = String(proof || "").trim();
    const match = text.match(/(\d+(?:\.\d+)?)/);
    if (!match) {
      return { metricValue: "", metricLabel: text || "Early customer proof" };
    }
    const value = match[1];
    const label = text.length <= 48 ? text : text.replace(value, "").replace(/\s+/g, " ").trim().slice(0, 48);
    return { metricValue: value, metricLabel: label || "from early customers" };
  }

  function generateFromBrief(brief) {
    const productName = (brief.productName || "Untitled product").trim();
    const oneLiner = (brief.oneLiner || "A clearer way to get the job done.").trim();
    const audience = (brief.audience || "modern product teams").trim();
    const features = (brief.features || []).map(function (item) {
      return String(item || "").trim();
    }).filter(Boolean);
    while (features.length < 3) {
      features.push(["Faster setup", "Clearer workflow", "Shareable proof"][features.length]);
    }
    const proof = (brief.proof || "").trim();
    const cta = (brief.cta || "Start free").trim();
    const metric = parseMetric(proof);
    const shortAudience = audience.replace(/^for\s+/i, "");

    return {
      id: uid("proj"),
      sample: false,
      name: productName,
      tagline: oneLiner,
      brief: {
        productName: productName,
        oneLiner: oneLiner,
        audience: audience,
        features: features.slice(0, 3),
        proof: proof,
        cta: cta
      },
      brand: brand({
        productName: productName,
        monogram: monogramFrom(productName),
        primary: "#6366F1",
        secondary: "#E8A317",
        theme: "obsidian",
        type: "editorial"
      }),
      scenes: [
        scene({
          type: "kinetic",
          badge: "Launch film",
          headline: oneLiner,
          subheadline: productName + " is built for " + shortAudience + ".",
          voiceover: "This is " + productName + ". " + oneLiner,
          duration: 5,
          transition: "fade"
        }),
        scene({
          type: "problem",
          badge: "The old way",
          headline: shortAudience.charAt(0).toUpperCase() + shortAudience.slice(1) + " still lose time here.",
          subheadline: "The work is important. The current tools make it slower than it needs to be.",
          voiceover: "Teams like " + shortAudience + " still stitch this workflow together by hand, and the launch story gets lost in the delay.",
          duration: 5.5,
          transition: "slide-up",
          features: ["Manual busywork", "Scattered tools", "Slow time-to-value"]
        }),
        scene({
          type: "product",
          badge: "Meet " + productName,
          headline: productName,
          subheadline: oneLiner,
          voiceover: productName + " brings the workflow into one place, so " + shortAudience + " can move from first look to first result.",
          duration: 6,
          transition: "zoom"
        }),
        scene({
          type: "features",
          badge: "Why it wins",
          headline: "Three reasons teams switch.",
          subheadline: features[0],
          voiceover: features.join(". ") + ".",
          duration: 6.5,
          transition: "slide-up",
          features: features.slice(0, 3)
        }),
        scene({
          type: "metrics",
          badge: proof ? "Proof" : "The promise",
          headline: proof ? proof : productName + " is ready for the first customer story.",
          subheadline: proof ? "Built for " + shortAudience + "." : "Ship the film now, then drop in the metric when you have it.",
          voiceover: proof || (productName + " is built to earn a proof point worth putting on screen."),
          duration: 5,
          transition: "fade",
          metricValue: metric.metricValue,
          metricLabel: metric.metricLabel
        }),
        scene({
          type: "cta",
          badge: "Your move",
          headline: cta,
          subheadline: "See " + productName + " in a live workspace.",
          voiceover: cta + ". " + productName + " is ready when you are.",
          duration: 5,
          transition: "zoom",
          cta: cta
        })
      ]
    };
  }

  function createBlankScene(index) {
    return scene({
      type: "kinetic",
      badge: "Scene " + ((index || 0) + 1),
      headline: "A new beat in the launch film.",
      subheadline: "Edit the headline, pacing, and voiceover in the inspector.",
      voiceover: "Add the line you want the viewer to hear on this beat.",
      duration: 4,
      transition: "fade"
    });
  }

  global.LaunchReelData = {
    SAMPLES: SAMPLES,
    clone: clone,
    uid: uid,
    generateFromBrief: generateFromBrief,
    createBlankScene: createBlankScene,
    monogramFrom: monogramFrom
  };
})(window);
