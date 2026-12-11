"use strict";

globalThis.PPL_RECOMMENDATIONS = (() => {
  const source = globalThis.TRAINING_PLAN;
  const weekdays = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
  const move = (id, sets, reps, ...alternatives) => ({ id, sets, reps, alternatives });
  const day = (weekday, name, focus, cardio, moves) => ({ weekday, name, focus, cardio, moves });
  const cardio = (name, duration, cue = "保持能说完整句子的节奏。") => ({ name, duration, cue });
  const references = [
    { title: "ACSM 2026 阻力训练指南", url: "https://acsm.org/resistance-training-guidelines-update-2026/" },
    { title: "ACSM 立场声明原文", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/" },
    { title: "CDC 成人身体活动指南", url: "https://www.cdc.gov/physical-activity-basics/guidelines/adults.html" },
  ];

  const programs = [
    {
      id: "gym-start",
      name: "健身房新手两练",
      setting: "基础器械与哑铃",
      fit: "刚开始力量训练，或一周只能去两次健身房。",
      rationale: "两天都练全身，先用稳定的器械熟悉推、拉和腿部发力。多数动作从 2 组开始，组次可以按动作完成质量调整。",
      days: [
        day(0, "全身 A", "腿、胸、背、核心", cardio("跑步机快走", "15–20 分钟"), [
          move("leg-press", 2, "10–12 次", "goblet-squat", "bodyweight-squat"),
          move("machine-chest-press", 2, "8–12 次", "flat-dumbbell-press", "incline-push-up"),
          move("lat-pulldown", 2, "8–12 次", "neutral-grip-pulldown", "close-grip-cable-row"),
          move("bodyweight-glute-bridge", 2, "12–15 次", "dumbbell-glute-bridge", "seated-leg-curl"),
          move("dead-bug", 2, "每侧 8–10 次", "forearm-plank", "bird-dog"),
        ]),
        day(3, "全身 B", "臀腿、胸肩、背、核心", cardio("椭圆机", "15–20 分钟"), [
          move("goblet-squat", 2, "8–12 次", "leg-press", "bodyweight-squat"),
          move("seated-shoulder-press", 2, "8–12 次", "standing-dumbbell-press", "machine-chest-press"),
          move("close-grip-cable-row", 2, "8–12 次", "single-arm-dumbbell-row", "neutral-grip-pulldown"),
          move("dumbbell-floor-press", 2, "8–12 次", "machine-chest-press", "incline-push-up"),
          move("seated-leg-curl", 2, "10–15 次", "bodyweight-glute-bridge", "dumbbell-rdl"),
          move("forearm-plank", 2, "20–35 秒", "bird-dog", "side-plank"),
        ]),
      ],
    },
    {
      id: "home-bodyweight",
      name: "居家徒手三练",
      setting: "徒手，训练垫可选",
      fit: "在家练基础力量和动作控制，徒手完成主方案。",
      rationale: "用深蹲、俯卧撑、臀桥和核心支撑安排三次全身练习。肩背从俯卧抬臂开始，有弹力带时可在备选中增加背部阻力。",
      days: [
        day(0, "徒手 A", "腿、胸、肩背、核心", cardio("室内快走", "12–20 分钟"), [
          move("bodyweight-squat", 2, "10–15 次", "bodyweight-reverse-lunge", "goblet-squat"),
          move("kneeling-push-up", 2, "8–12 次", "push-up", "incline-push-up"),
          move("prone-w-raise", 2, "10–15 次", "prone-y-raise", "band-row"),
          move("bodyweight-glute-bridge", 2, "12–15 次", "dumbbell-glute-bridge"),
          move("dead-bug", 2, "每侧 8–10 次", "bird-dog", "forearm-plank"),
        ]),
        day(2, "徒手 B", "臀腿、肩背、核心", cardio("户外快走", "15–20 分钟"), [
          move("bodyweight-reverse-lunge", 2, "每侧 8–10 次", "bodyweight-squat", "dumbbell-reverse-lunge"),
          move("kneeling-push-up", 2, "8–12 次", "incline-push-up", "pike-push-up"),
          move("prone-y-raise", 2, "10–15 次", "prone-w-raise", "band-pull-apart"),
          move("bodyweight-glute-bridge", 2, "12–18 次", "dumbbell-glute-bridge"),
          move("bird-dog", 2, "每侧 8–10 次", "dead-bug", "side-plank"),
        ]),
        day(4, "徒手 C", "腿、胸、肩背、核心", cardio("原地快走", "12–18 分钟"), [
          move("bodyweight-squat", 3, "10–15 次", "bodyweight-reverse-lunge", "goblet-squat"),
          move("kneeling-push-up", 2, "8–12 次", "push-up", "band-chest-press"),
          move("prone-w-raise", 2, "10–15 次", "prone-y-raise", "band-row"),
          move("bodyweight-glute-bridge", 2, "12–18 次", "dumbbell-glute-bridge"),
          move("side-plank", 2, "每侧 15–30 秒", "dead-bug", "forearm-plank"),
        ]),
      ],
    },
    {
      id: "home-dumbbells",
      name: "居家哑铃三练",
      setting: "一对哑铃，训练垫可选",
      fit: "家里有哑铃，想在不依赖健身房器械的条件下练全身。",
      rationale: "用深蹲、髋铰链、卧推和划船覆盖主要动作模式。先在可控重量下做满次数范围，再逐步增加负荷。",
      days: [
        day(0, "哑铃 A", "腿、胸、背、核心", cardio("户外快走", "15–20 分钟"), [
          move("goblet-squat", 3, "8–12 次", "bodyweight-squat", "dumbbell-reverse-lunge"),
          move("dumbbell-floor-press", 3, "8–12 次", "push-up", "band-chest-press"),
          move("bent-over-dumbbell-row", 3, "8–12 次", "band-row", "single-arm-dumbbell-row"),
          move("dumbbell-rdl", 2, "8–12 次", "dumbbell-glute-bridge", "bodyweight-glute-bridge"),
          move("dead-bug", 2, "每侧 8–12 次", "bird-dog", "side-plank"),
        ]),
        day(2, "哑铃 B", "臀腿、肩、背、手臂", cardio("室内快走", "15–20 分钟"), [
          move("dumbbell-reverse-lunge", 3, "每侧 8–12 次", "bodyweight-reverse-lunge", "goblet-squat"),
          move("standing-dumbbell-press", 3, "8–12 次", "pike-push-up", "seated-shoulder-press"),
          move("dumbbell-glute-bridge", 3, "10–15 次", "bodyweight-glute-bridge", "dumbbell-rdl"),
          move("dumbbell-rear-delt-fly", 2, "12–15 次", "band-pull-apart", "prone-w-raise"),
          move("hammer-curl", 2, "10–15 次", "dumbbell-curl", "incline-dumbbell-curl"),
        ]),
        day(4, "哑铃 C", "胸、背、臀腿、核心", cardio("户外快走", "15–25 分钟"), [
          move("dumbbell-rdl", 3, "8–12 次", "dumbbell-glute-bridge", "goblet-squat"),
          move("dumbbell-floor-press", 3, "8–12 次", "push-up", "incline-push-up"),
          move("bent-over-dumbbell-row", 3, "8–12 次", "band-row", "single-arm-dumbbell-row"),
          move("goblet-squat", 2, "10–12 次", "dumbbell-step-up", "bodyweight-squat"),
          move("lying-dumbbell-triceps", 2, "10–15 次", "overhead-dumbbell-triceps", "kneeling-push-up"),
          move("side-plank", 2, "每侧 20–30 秒", "forearm-plank", "bird-dog"),
        ]),
      ],
    },
    {
      id: "gym-upper-lower",
      name: "四天上下肢增肌",
      setting: "健身房器械与自由重量",
      fit: "已有训练基础，一周能安排四天，目标偏向增肌。",
      rationale: "上下肢各分成两天。胸、背和股四头肌的主要练习分布在两个训练日，便于累积每周有效训练组数。",
      days: [
        day(0, "上肢 A", "胸、背、肩、手臂", cardio("跑步机坡走", "15–20 分钟"), [
          move("flat-dumbbell-press", 3, "8–12 次", "barbell-bench-press", "machine-chest-press"),
          move("lat-pulldown", 3, "8–12 次", "neutral-grip-pulldown", "pull-up"),
          move("incline-dumbbell-press", 2, "8–12 次", "dumbbell-floor-press", "incline-dumbbell-fly"),
          move("close-grip-cable-row", 3, "8–12 次", "single-arm-dumbbell-row", "barbell-row"),
          move("dumbbell-lateral-raise", 2, "12–20 次", "cable-lateral-raise", "dumbbell-rear-delt-fly"),
          move("rope-pushdown", 2, "10–15 次", "lying-dumbbell-triceps", "overhead-dumbbell-triceps"),
          move("dumbbell-curl", 2, "10–15 次", "incline-dumbbell-curl", "cable-curl"),
        ]),
        day(1, "下肢 A", "股四头肌、臀肌、腘绳肌", cardio("固定单车", "10–15 分钟"), [
          move("leg-press", 3, "8–12 次", "barbell-back-squat", "goblet-squat"),
          move("dumbbell-rdl", 3, "8–12 次", "dumbbell-glute-bridge", "seated-leg-curl"),
          move("leg-extension", 2, "12–15 次", "dumbbell-step-up", "dumbbell-reverse-lunge"),
          move("seated-leg-curl", 2, "10–15 次", "dumbbell-rdl", "dumbbell-glute-bridge"),
          move("standing-calf-raise", 3, "12–20 次"),
          move("forearm-plank", 2, "30–45 秒", "dead-bug", "side-plank"),
        ]),
        day(3, "上肢 B", "胸、背、肩、手臂", cardio("椭圆机", "15–20 分钟"), [
          move("machine-chest-press", 3, "8–12 次", "flat-dumbbell-press", "barbell-bench-press"),
          move("neutral-grip-pulldown", 3, "8–12 次", "lat-pulldown", "pull-up"),
          move("incline-dumbbell-fly", 2, "12–15 次", "cable-chest-fly", "pec-deck"),
          move("wide-chest-supported-row", 3, "8–12 次", "close-grip-cable-row", "single-arm-dumbbell-row"),
          move("seated-shoulder-press", 2, "8–12 次", "standing-dumbbell-press", "cable-lateral-raise"),
          move("rope-face-pull", 2, "12–15 次", "reverse-pec-deck", "dumbbell-rear-delt-fly"),
          move("hammer-curl", 2, "10–15 次", "cable-curl", "incline-dumbbell-curl"),
        ]),
        day(5, "下肢 B", "臀腿、小腿、核心", cardio("固定单车", "10–15 分钟"), [
          move("bulgarian-split-squat", 3, "每侧 8–12 次", "dumbbell-step-up", "dumbbell-reverse-lunge"),
          move("dumbbell-glute-bridge", 3, "10–15 次", "barbell-deadlift", "dumbbell-rdl"),
          move("leg-extension", 3, "12–15 次", "leg-press", "goblet-squat"),
          move("seated-leg-curl", 2, "10–15 次", "dumbbell-rdl", "bodyweight-glute-bridge"),
          move("standing-calf-raise", 3, "12–20 次"),
          move("side-plank", 2, "每侧 20–35 秒", "forearm-plank", "dead-bug"),
        ]),
      ],
    },
    {
      id: "gym-barbell-strength",
      name: "杠铃力量三练",
      setting: "杠铃、杠铃架与卧推凳",
      fit: "已经熟悉杠铃深蹲、卧推和硬拉，想把训练重点放在力量。",
      rationale: "把相对较重的复合动作放在训练前段。主动作从已经能稳定完成的重量起步，安排充分组间休息。",
      days: [
        day(0, "力量 A", "深蹲、卧推、上背", cardio("轻松坡走", "10–15 分钟", "保持轻松，给下次力量训练留出恢复时间。"), [
          move("barbell-back-squat", 3, "4–6 次", "leg-press", "goblet-squat"),
          move("barbell-bench-press", 3, "4–6 次", "flat-dumbbell-press", "machine-chest-press"),
          move("barbell-row", 3, "6–8 次", "wide-chest-supported-row", "close-grip-cable-row"),
          move("dumbbell-rdl", 2, "8–10 次", "seated-leg-curl", "dumbbell-glute-bridge"),
          move("forearm-plank", 2, "30–45 秒", "bird-dog", "side-plank"),
        ]),
        day(2, "力量 B", "硬拉、肩推、背阔肌", cardio("缓速骑行", "10–15 分钟", "选择轻阻力，保持自然呼吸。"), [
          move("barbell-deadlift", 3, "3–5 次", "dumbbell-rdl", "dumbbell-glute-bridge"),
          move("standing-dumbbell-press", 3, "6–8 次", "seated-shoulder-press", "machine-chest-press"),
          move("lat-pulldown", 3, "6–10 次", "neutral-grip-pulldown", "pull-up"),
          move("dumbbell-reverse-lunge", 2, "每侧 8–10 次", "bulgarian-split-squat", "leg-press"),
          move("bird-dog", 2, "每侧 8–10 次", "dead-bug", "side-plank"),
        ]),
        day(4, "力量 C", "深蹲、卧推、上背", cardio("跑步机快走", "10–15 分钟"), [
          move("barbell-back-squat", 3, "5–7 次", "leg-press", "goblet-squat"),
          move("barbell-bench-press", 3, "5–8 次", "flat-dumbbell-press", "incline-dumbbell-press"),
          move("barbell-row", 3, "6–10 次", "wide-chest-supported-row", "single-arm-dumbbell-row"),
          move("rope-face-pull", 2, "12–15 次", "dumbbell-rear-delt-fly", "band-pull-apart"),
          move("standing-calf-raise", 2, "12–15 次"),
        ]),
      ],
    },
    {
      id: "short-two-days",
      name: "省时全身两练",
      setting: "哑铃或常见器械",
      fit: "工作或学习忙，每次想优先做少数全身动作。",
      rationale: "每次选四个动作，分别练膝主导、髋主导、推和拉。短有氧可接在力量之后，也可分到其他时段完成。",
      days: [
        day(1, "短时 A", "腿、胸、背", cardio("快走", "8–12 分钟"), [
          move("goblet-squat", 2, "8–12 次", "leg-press", "bodyweight-squat"),
          move("dumbbell-floor-press", 2, "8–12 次", "machine-chest-press", "kneeling-push-up"),
          move("bent-over-dumbbell-row", 2, "8–12 次", "close-grip-cable-row", "band-row"),
          move("dumbbell-rdl", 2, "8–12 次", "dumbbell-glute-bridge", "bodyweight-glute-bridge"),
        ]),
        day(5, "短时 B", "臀腿、胸肩、背", cardio("快走", "8–12 分钟"), [
          move("dumbbell-reverse-lunge", 2, "每侧 8–10 次", "bodyweight-reverse-lunge", "leg-press"),
          move("standing-dumbbell-press", 2, "8–12 次", "dumbbell-floor-press", "incline-push-up"),
          move("bent-over-dumbbell-row", 2, "8–12 次", "neutral-grip-pulldown", "band-row"),
          move("dumbbell-glute-bridge", 2, "10–15 次", "bodyweight-glute-bridge", "dumbbell-rdl"),
        ]),
      ],
    },
    {
      id: "general-activity",
      name: "有氧优先＋两天力量",
      setting: "快走与基础器械",
      fit: "想增加日常有氧，同时每周保留两次全身力量训练。",
      rationale: "两次全身力量后各安排 15 分钟有氧，另外三天各安排 40 分钟，合计 150 分钟。也可以把较长的一次拆成两段，并按当前体能逐步增加。",
      days: [
        day(0, "全身 A", "腿、胸、背、核心", cardio("中等强度快走", "15 分钟"), [
          move("goblet-squat", 2, "8–12 次", "leg-press", "bodyweight-squat"),
          move("dumbbell-floor-press", 2, "8–12 次", "machine-chest-press", "kneeling-push-up"),
          move("bent-over-dumbbell-row", 2, "8–12 次", "band-row", "close-grip-cable-row"),
          move("bodyweight-glute-bridge", 2, "12–15 次", "dumbbell-rdl", "dumbbell-glute-bridge"),
          move("dead-bug", 2, "每侧 8–10 次", "forearm-plank", "bird-dog"),
        ]),
        day(1, "快走", "有氧", cardio("中等强度快走", "40 分钟"), []),
        day(3, "全身 B", "臀腿、胸肩、背、核心", cardio("中等强度快走", "15 分钟"), [
          move("dumbbell-reverse-lunge", 2, "每侧 8–12 次", "bodyweight-reverse-lunge", "leg-press"),
          move("standing-dumbbell-press", 2, "8–12 次", "machine-chest-press", "kneeling-push-up"),
          move("bent-over-dumbbell-row", 2, "8–12 次", "band-row", "close-grip-cable-row"),
          move("bodyweight-glute-bridge", 2, "12–15 次", "dumbbell-glute-bridge", "seated-leg-curl"),
          move("bird-dog", 2, "每侧 8–10 次", "dead-bug", "side-plank"),
        ]),
        day(4, "骑行", "有氧", cardio("中等强度骑行或快走", "40 分钟"), []),
        day(6, "快走", "有氧", cardio("中等强度快走", "40 分钟"), []),
      ],
    },
  ];

  const standardAlternatives = {
    "flat-dumbbell-press": ["machine-chest-press", "dumbbell-floor-press"],
    "incline-dumbbell-press": ["incline-dumbbell-fly", "barbell-bench-press"],
    "seated-shoulder-press": ["standing-dumbbell-press", "pike-push-up"],
    "pec-deck": ["cable-chest-fly", "incline-dumbbell-fly"],
    "dumbbell-lateral-raise": ["cable-lateral-raise"],
    "rope-pushdown": ["lying-dumbbell-triceps", "overhead-dumbbell-triceps"],
    "lat-pulldown": ["neutral-grip-pulldown", "pull-up"],
    "close-grip-cable-row": ["band-row", "single-arm-dumbbell-row"],
    "wide-chest-supported-row": ["bent-over-dumbbell-row", "barbell-row"],
    "reverse-pec-deck": ["rope-face-pull", "dumbbell-rear-delt-fly"],
    "dumbbell-curl": ["cable-curl", "incline-dumbbell-curl"],
    "hammer-curl": ["dumbbell-curl", "cable-curl"],
    "leg-press": ["goblet-squat", "barbell-back-squat"],
    "dumbbell-rdl": ["dumbbell-glute-bridge", "barbell-deadlift"],
    "dumbbell-reverse-lunge": ["dumbbell-step-up", "bulgarian-split-squat"],
    "seated-leg-curl": ["dumbbell-rdl", "dumbbell-glute-bridge"],
    "forearm-plank": ["side-plank", "bird-dog"],
  };
  programs.push({
    id: "default-ppl",
    name: "原版推拉腿",
    setting: "健身房器械与哑铃",
    fit: "喜欢按部位分开训练，想沿用网站原来的计划。",
    rationale: "周一推、周三拉、周五腿。每次 6 个力量动作和训练后有氧，常用器械可以按需要替换。",
    days: source.days.map((entry) => ({
      ...entry,
      weekday: weekdays.indexOf(entry.weekday),
      moves: entry.moves.map((entry) => ({
        id: entry.id, sets: entry.sets, reps: entry.reps,
        alternatives: standardAlternatives[entry.id] ?? [],
      })),
    })),
  });

  function choice(programDay, index, id, lookup) {
    const slot = programDay.moves[index];
    if (slot.alternatives.includes(id)) {
      const move = lookup(id);
      if (move) return { id, sets: move.sets, reps: move.reps };
    }
    return { id: slot.id, sets: slot.sets, reps: slot.reps };
  }

  function materialize(program, selections, lookup) {
    return program.days.map((item) => ({
      id: item.id ?? `preset-${program.id}-${item.weekday}`,
      weekday: item.weekday,
      name: item.name,
      focus: item.focus,
      cardio: { ...item.cardio },
      moves: item.moves.map((_, index) => choice(item, index, selections.get(`${item.weekday}-${index}`), lookup)),
    }));
  }

  return { programs, references, choice, materialize };
})();
