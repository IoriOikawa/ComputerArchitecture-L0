"use strict";

(() => {
  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function button(parent, title, action, primary = false) {
    const control = element("button", title, "course-lab__button");
    control.type = "button";
    if (primary) control.dataset.primary = "true";
    control.addEventListener("click", action);
    parent.append(control);
    return control;
  }

  function select(parent, title, options, onChange) {
    const field = element("label", title, "course-lab__field");
    const control = element("select");
    for (const [key, label] of options) {
      const option = element("option", label);
      option.value = key;
      control.append(option);
    }
    control.addEventListener("change", onChange);
    field.append(control);
    parent.append(field);
    return control;
  }

  function slider(parent, title, initial, min, max, step, update) {
    const field = element("label", title, "course-lab__field");
    const control = element("input");
    const value = element("span", String(initial));
    value.setAttribute("aria-hidden", "true");
    control.type = "range";
    Object.assign(control, { min, max, step, value: initial });
    control.addEventListener("input", () => {
      value.textContent = control.value;
      update();
    });
    field.append(control, value);
    parent.append(field);
    return control;
  }

  function table(title, headings, rows, styleAt = () => undefined) {
    const container = element("div", undefined, "course-lab__scroll");
    container.tabIndex = 0;
    container.setAttribute("role", "region");
    container.setAttribute("aria-label", title);
    const grid = element("table", undefined, "course-lab__table");
    const header = element("thead");
    const headerRow = element("tr");
    for (const heading of headings) {
      const cell = element("th", heading);
      cell.scope = "col";
      headerRow.append(cell);
    }
    header.append(headerRow);
    const body = element("tbody");
    rows.forEach((values, rowIndex) => {
      const row = element("tr");
      values.forEach((value, columnIndex) => {
        const cell = element(columnIndex === 0 ? "th" : "td", value);
        if (columnIndex === 0) cell.scope = "row";
        const style = styleAt(rowIndex, columnIndex);
        if (style) cell.dataset.state = style;
        row.append(cell);
      });
      body.append(row);
    });
    grid.append(element("caption", title), header, body);
    container.append(grid);
    return container;
  }

  function tiles(items) {
    const list = element("ul", undefined, "course-lab__tiles");
    for (const [label, value, state] of items) {
      const cell = element("li");
      cell.append(element("strong", value), element("small", label));
      if (state) cell.dataset.state = state;
      list.append(cell);
    }
    return list;
  }

  function labView(root) {
    const controls = element("div", undefined, "course-lab__controls");
    const detail = element("div", undefined, "course-lab__detail");
    const status = element("p", undefined, "course-lab__status");
    status.setAttribute("role", "status");
    status.setAttribute("aria-atomic", "true");
    root.classList.add("course-lab");
    root.replaceChildren(controls, detail, status);
    return { controls, detail, status };
  }

  function stepper(view, nextLabel, length, draw) {
    let step = 0;
    function show() {
      previous.setAttribute("aria-disabled", String(step === 0));
      next.setAttribute("aria-disabled", String(step === length()));
      draw(step);
    }
    const next = button(view.controls, nextLabel, () => {
      if (step < length()) {
        step += 1;
        show();
      }
    }, true);
    const previous = button(view.controls, "Back", () => {
      if (step > 0) {
        step -= 1;
        show();
      }
    });
    const reset = () => {
      step = 0;
      show();
    };
    button(view.controls, "Reset", reset);
    reset();
    return reset;
  }

  function initAmdahl(root) {
    const view = labView(root);
    const share = slider(view.controls, "Percent sped up", 30, 0, 100, 5, draw);
    const speed = slider(view.controls, "Speedup of that part (×)", 3, 1, 20, 1, draw);

    function draw() {
      const unchanged = 100 - Number(share.value);
      const improved = Number(share.value) / Number(speed.value);
      const total = unchanged + improved;
      const bar = element("div", undefined, "course-lab__bar");
      bar.setAttribute("aria-hidden", "true");
      const fill = element("span");
      fill.style.width = total + "%";
      bar.append(fill);
      view.detail.replaceChildren(
        element("p", "Original job: 100 ms"),
        element("p", "New time: " + unchanged + " ms + " + improved.toFixed(1) + " ms"),
        bar,
      );
      view.status.textContent = "New total: " + total.toFixed(1) +
        " ms. Whole job: " + (100 / total).toFixed(2) + "× as fast.";
    }
    draw();
  }

  function initBits(root) {
    const view = labView(root);
    const letter = select(view.controls, "Compare A with", [["B", "B"], ["A", "A"], ["N", "N"]], draw);
    const bits = (character) => character.charCodeAt(0).toString(2).padStart(8, "0").split("");

    function draw() {
      const a = bits("A");
      const b = bits(letter.value);
      const xor = a.map((bit, index) => bit === b[index] ? "0" : "1");
      const differences = xor.filter((bit) => bit === "1").length;
      view.detail.replaceChildren(table("Compare one bit at a time",
        ["Byte", "7", "6", "5", "4", "3", "2", "1", "0"],
        [["A", ...a], [letter.value, ...b], ["XOR", ...xor]],
        (row, column) => column > 0 && xor[column - 1] === "1" && row === 2 ? "active" : undefined));
      view.status.textContent = differences === 0
        ? "The bytes are equal. The match signal is 1."
        : differences + " bit positions differ. The match signal is 0.";
    }
    draw();
  }

  function initRegister(root) {
    const view = labView(root);
    const letter = select(view.controls, "Input letter", [["B", "B"], ["A", "A"], ["N", "N"]], preview);
    const field = element("label", undefined, "course-lab__field");
    const enable = element("input");
    enable.type = "checkbox";
    enable.checked = true;
    enable.addEventListener("change", preview);
    field.append(enable, "Write enable");
    view.controls.append(field);

    let stored = 0;
    const binary = (number) => number.toString(2).padStart(4, "0");
    const selectedBits = () => letter.value === "A" ? (stored + 1) % 16 : stored;

    function draw(previous, selected) {
      view.detail.replaceChildren(tiles([
        ["Before clock edge", binary(previous)], ["MUX output", binary(selected)],
        ["Register contents", binary(stored), "active"],
      ]));
    }

    function preview() {
      draw(stored, selectedBits());
      view.status.textContent = "Ready for the next clock edge. Write enable is " + (enable.checked ? "on." : "off.");
    }

    button(view.controls, "Apply clock edge", () => {
      const previous = stored;
      const selected = selectedBits();
      if (enable.checked) stored = selected;
      draw(previous, selected);
      view.status.textContent = enable.checked
        ? "The register took the MUX output: " + binary(stored) + "."
        : "Writing was disabled. The register kept " + binary(stored) + ".";
    }, true);
    button(view.controls, "Reset", () => {
      stored = 0;
      letter.value = "B";
      enable.checked = true;
      preview();
    });
    preview();
  }

  const hex = (number) => "x" + number.toString(16).toUpperCase().padStart(4, "0");

  function initInstruction(root) {
    const view = labView(root);
    const input = select(view.controls, "Word at x4000", [["A", "A (x0041)"], ["zero", "Zero (x0000)"]], () => reset());
    const instructions = ["LDR R1, R3, #0", "ADD R2, R1, #0", "STR R2, R3, #1", "BRz #1"];
    const reset = stepper(view, "Step instruction", () => instructions.length, (step) => {
      const isZero = input.value === "zero";
      const word = isZero ? "x0000" : "x0041";
      const pc = 0x3000 + step + (isZero && step === 4 ? 1 : 0);
      const stored = step >= 3 ? word : (isZero ? "x0042" : "x0000");
      view.detail.replaceChildren(table("Machine state", ["Location", "Value"], [
        ["PC", hex(pc)], ["R3", "x4000"], ["R1", step >= 1 ? word : "x0000"],
        ["R2", step >= 2 ? word : "x0000"], ["M[x4001]", stored],
        ["Condition code", step === 0 ? "Set by first instruction" : (isZero ? "Z" : "P")],
      ]));
      view.status.textContent = step === 0 ? "Before the load. Predict what will go into R1."
        : "Executed " + instructions[step - 1] + ". Next PC: " + hex(pc) + ".";
    });
  }

  function initCalls(root) {
    const view = labView(root);
    const restore = select(view.controls, "Outer routine", [
      ["restore", "Restore R7"], ["skip", "Skip the restore"],
    ], () => reset());
    const reset = stepper(view, "Next checkpoint", () => 6, (step) => {
      const saved = restore.value === "restore";
      const outerReturn = saved ? 0x3004 : 0x3009;
      const finalR7 = saved ? "x3004" : "x3009";
      const trace = [
        ["Before the first JSR. Predict the return address.", 0x3003, "—", "x4000", "—", "3"],
        ["The first JSR enters TWICE_NEXT.", 0x3006, "x3004", "x4000", "—", "3"],
        ["The outer routine pushes R7.", 0x3008, "x3004", "x3FFF", "x3004", "3"],
        ["The second JSR enters INCREMENT and replaces R7.", 0x300D, "x3009", "x3FFF", "x3004", "3"],
        ["After adding one, INCREMENT returns to the outer routine.", 0x3009, "x3009", "x3FFF", "x3004", "4"],
        [saved ? "The outer routine doubles R0 and restores R7. Predict where RET will go."
          : "The outer routine doubles R0 and skips the restore. Predict where RET will go.",
        0x300C, finalR7, "x4000", "x3004", "8"],
        [saved ? "The outer RET reaches the main program's store."
          : "The outer RET reaches the doubling instruction again.",
        outerReturn, finalR7, "x4000", "x3004", "8"],
      ];
      const [message, pc, r7, stack, memory, count] = trace[step];
      view.detail.replaceChildren(tiles([
        ["Next PC", hex(pc), "active"], ["R7", r7], ["Stack pointer R6", stack],
        ["Memory x3FFF", memory], ["R0 (decimal)", count],
      ]));
      view.status.textContent = message + (step === 0 ? "" : " Next PC: " + hex(pc) + ".");
    });
  }

  const strings = [
    ["BANANA", "BANANA"],
    ["A@A", "A@A"],
    ["", "Empty string"],
  ];

  function initCount(root) {
    const view = labView(root);
    const input = select(view.controls, "Input", strings, () => reset());
    const pointer = (index) => root.dataset.position === "lc3" ? hex(0x3010 + index) : "&word[" + index + "]";
    const reset = stepper(view, "Read next character", () => input.value.length + 1, (step) => {
      const word = [...input.value, "\0"];
      const index = step - 1;
      const finished = step === word.length;
      const count = word.slice(0, step).filter((character) => character === "A").length;
      view.detail.replaceChildren(tiles(word.map((character, position) => [
        pointer(position), character === "\0" ? "\\0" : character, index === position ? "active" : undefined,
      ])));
      if (step === 0) {
        view.status.textContent = "Count 0. The first read uses " + pointer(0) + ".";
      } else if (finished) {
        view.status.textContent = "Read the zero at " + pointer(index) +
          ". Stop here. Final count: " + count + ".";
      } else {
        view.status.textContent = "Read " + word[index] + " at " + pointer(index) +
          ". Count " + count + ". The pointer moves to " + pointer(step) + ".";
      }
    });
  }

  function initPipeline(root) {
    const view = labView(root);
    const choice = select(view.controls, "Second instruction",
      [["branch", "Branch using the load's Z flag"], ["independent", "Independent ADD"]], () => reset());
    const waits = () => choice.value === "branch";
    const reset = stepper(view, "Advance one cycle", () => waits() ? 7 : 6, (cycle) => {
      const load = ["F", "D", "E", "M", "W", "—", "—"];
      const next = waits() ? ["—", "F", "D", "Wait", "E", "M", "W"] : ["—", "F", "D", "E", "M", "W"];
      const rows = next.map((stage, index) => index < cycle
        ? [index + 1, load[index], stage] : [index + 1, "·", "·"]);
      view.detail.replaceChildren(table("Pipeline stages", ["Cycle", "LDR", waits() ? "BRz" : "ADD"], rows,
        (row, column) => row + 1 === cycle ? (column === 2 && rows[row][2] === "Wait" ? "wait" : "active") : undefined));
      if (cycle === 0) {
        view.status.textContent = "Before fetch. Predict when the second instruction can execute.";
      } else if (cycle === 4 && waits()) {
        view.status.textContent = "Cycle 4: BRz waits for the Z flag from the load's memory stage.";
      } else if (cycle === next.length) {
        view.status.textContent = "Done in " + cycle + " cycles. Stall cycles: " + Number(waits()) + ".";
      } else {
        view.status.textContent = "Cycle " + cycle + ".";
      }
    });
  }

  const cacheTraces = {
    scan: [0, 1, 2, 3, 4, 5, 6],
    reuse: [0, 0, 0, 0],
    conflict: [0, 16, 0, 16, 0, 16],
    thirdBlock: [0, 16, 0, 32, 16],
  };
  const cacheLineCount = 4;
  const cacheBlockBytes = 4;

  function replayCache(addresses, ways) {
    const setCount = cacheLineCount / ways;
    const sets = Array.from({ length: setCount }, () => Array(ways).fill(null));
    const reads = addresses.map((address, readIndex) => {
      const block = Math.floor(address / cacheBlockBytes);
      const setIndex = block % setCount;
      const tag = Math.floor(block / setCount);
      const set = sets[setIndex];

      const hitWay = set.findIndex((line) => line?.tag === tag);
      const hit = hitWay !== -1;
      let way = hit ? hitWay : set.indexOf(null);
      if (way === -1) {
        way = set.reduce((oldest, line, index) => {
          return line.lastRead < set[oldest].lastRead ? index : oldest;
        }, 0);
      }

      const evicted = hit ? null : (set[way]?.block ?? null);
      set[way] = { block, tag, lastRead: readIndex };
      return { setIndex, way, hit, evicted };
    });
    return { sets, reads };
  }

  function cacheLayout(title, { sets, reads }) {
    const panel = element("div");
    const latest = reads.at(-1);
    const headings = ["Set", ...sets[0].map((_, way) => "Way " + way)];
    const rows = sets.map((set, index) => [
      index, ...set.map((line) => line ? "Block " + line.block + " · tag " + line.tag : "Empty"),
    ]);
    const hits = reads.filter((read) => read.hit).length;
    panel.append(
      table(title, headings, rows,
        (row, column) => row === latest?.setIndex && (column === 0 || column === latest.way + 1)
          ? "active" : undefined),
      element("p", "Hits " + hits + " · Misses " + (reads.length - hits), "course-cache__counts"),
    );
    return panel;
  }

  function cacheReadStatus(name, read) {
    const location = "set " + read.setIndex + ", way " + read.way + ".";
    if (read.hit) return name + " cache hits in " + location;
    const change = read.evicted === null ? "fills an empty line" : "evicts block " + read.evicted;
    return name + " cache misses and " + change + " in " + location;
  }

  function initCache(root) {
    const view = labView(root);
    view.controls.after(view.status);
    const choice = select(view.controls, "Read pattern", [
      ["scan", "Scan BANANA and its final zero"], ["reuse", "Read address 0 four times"],
      ["conflict", "Alternate addresses 0 and 16"],
      ["thirdBlock", "Read 0, 16, 0, 32, 16"],
    ], () => reset());
    const length = () => cacheTraces[choice.value].length;
    const reset = stepper(view, "Read next byte", length, (step) => {
      const addresses = cacheTraces[choice.value];
      const processed = addresses.slice(0, step);
      const direct = replayCache(processed, 1);
      const twoWay = replayCache(processed, 2);
      const layouts = element("div", undefined, "course-cache__layouts");
      layouts.append(cacheLayout("Direct-mapped", direct), cacheLayout("Two-way set-associative", twoWay));

      const outcome = (read) => read ? (read.hit ? "Hit" : "Miss") : "—";
      const rows = addresses.map((address, index) => [
        index + 1, address, outcome(direct.reads[index]), outcome(twoWay.reads[index]),
      ]);
      view.detail.replaceChildren(
        layouts,
        table("Read history", ["Read", "Address", "Direct-mapped", "Two-way"], rows,
          (row, column) => row === step - 1 ? (rows[row][column] === "Miss" ? "wait" : "active") : undefined),
      );
      view.status.textContent = step === 0
        ? "Both caches are empty. Predict what happens on the first read."
        : "Read " + step + " of " + addresses.length + " at byte address " + addresses[step - 1] + ". " +
          cacheReadStatus("Direct-mapped", direct.reads.at(-1)) + " " +
          cacheReadStatus("Two-way", twoWay.reads.at(-1));
    });
  }

  const isaModels = {
    arm: {
      pointer: "x0", count: "x1", byte: "w2",
      clear: "mov x1, #0", load: "ldrb w2, [x0]", stop: "cbz w2, .Ldone",
      compare: "cmp w2, #65", skip: "b.ne .Ladvance", add: "add x1, x1, #1",
      advance: "add x0, x0, #1", loop: "b .Lloop", result: "mov x0, x1", ret: "ret",
    },
    rv: {
      pointer: "a0", count: "a1", byte: "t0",
      clear: "addi a1, zero, 0", setTarget: "addi t1, zero, 65", load: "lbu t0, 0(a0)",
      stop: "beq t0, zero, .Ldone", skip: "bne t0, t1, .Ladvance", add: "addi a1, a1, 1",
      advance: "addi a0, a0, 1", loop: "jal zero, .Lloop", result: "addi a0, a1, 0",
      ret: "jalr zero, 0(ra)",
    },
  };

  function isaTrace(model, text) {
    const trace = [];
    const target = "A".charCodeAt(0);
    let offset = 0;
    let count = 0;
    let byte = null;
    let zFlag = null;
    let targetRegister = null;
    let result = null;
    const record = (instruction, explanation) => {
      trace.push({ instruction, explanation, offset, count, byte, zFlag, targetRegister, result });
    };
    record(model.clear, "Start the count at 0.");
    if (model.setTarget) {
      targetRegister = target;
      record(model.setTarget, "Put the ASCII code for A in t1.");
    }
    for (const character of [...text, "\0"]) {
      byte = character.charCodeAt(0);
      record(model.load, byte === 0 ? "Read the terminating zero." : "Read " + character + ".");
      record(model.stop, byte === 0 ? "The byte is zero. Jump to .Ldone." : "Keep going. The byte is nonzero.");
      if (byte === 0) {
        result = count;
        record(model.result, "Copy the count into " + model.pointer + ".");
        record(model.ret, "Return to the caller.");
        break;
      }
      const matches = byte === target;
      if (model.compare) {
        zFlag = Number(matches);
        record(model.compare, "Compare " + byte + " with " + target + ". Z becomes " + zFlag + ".");
      }
      record(model.skip, matches ? "The byte matches. Continue to the increment."
        : "The byte differs. Jump to .Ladvance and skip the increment.");
      if (matches) {
        count += 1;
        record(model.add, "Add one to the count.");
      }
      offset += 1;
      record(model.advance, "Advance by one byte.");
      record(model.loop, "Go to .Lloop.");
    }
    return trace;
  }

  function initIsa(root) {
    const view = labView(root);
    view.controls.after(view.status);
    const architecture = select(view.controls, "ISA", [["arm", "Arm AArch64"], ["rv", "RISC-V RV64I"]], () => update());
    const input = select(view.controls, "Input", strings, () => update());
    let trace = isaTrace(isaModels[architecture.value], input.value);
    function update() {
      trace = isaTrace(isaModels[architecture.value], input.value);
      reset();
    }
    const reset = stepper(view, "Execute instruction", () => trace.length, (step) => {
      const model = isaModels[architecture.value];
      const state = trace[step - 1];
      const offset = state?.result == null ? (state?.offset ?? 0) : null;
      const argument = offset === null ? "return value " + state.result : "address of byte " + offset;
      const bytes = [...input.value, "\0"].map((letter, index) => [
        "Byte " + index + (index === offset ? " (pointer)" : ""),
        letter === "\0" ? "\\0" : letter,
        index === offset ? "active" : undefined,
      ]);
      const comparison = model.compare ? [["Z flag", state?.zFlag ?? "—"]]
        : [["t1", state?.targetRegister ?? "—"], ["zero", 0]];
      view.detail.replaceChildren(
        tiles(bytes),
        table("Instruction and register trace", ["Item", "Value"], [
          ["Just executed", state?.instruction ?? "—"],
          ["Next instruction", trace[step]?.instruction ?? "Caller"],
          [model.pointer, argument], [model.count, state?.count ?? "—"],
          [model.byte, state?.byte ?? "—"], ...comparison,
        ]),
      );
      view.status.textContent = state ? "Step " + step + " of " + trace.length + ". " + state.explanation
        : "The first argument points to byte 0. Step to initialize the count.";
    });
  }

  const gpuPatterns = { grouped: "AAABNN", mixed: "BANANA" };
  const lanesPerGroup = 3;

  function gpuSteps(input) {
    const steps = [];
    for (let start = 0; start < input.length; start += lanesPerGroup) {
      for (const match of [true, false]) {
        const lanes = [...input.slice(start, start + lanesPerGroup)].map((letter) => (letter === "A") === match);
        if (lanes.some(Boolean)) steps.push({ start, match, lanes });
      }
    }
    return steps;
  }

  function initGpu(root) {
    const view = labView(root);
    view.controls.after(view.status);
    const choice = select(view.controls, "Layout", [
      ["grouped", "Grouped matches"], ["mixed", "Mixed matches"],
    ], () => update());
    let steps = gpuSteps(gpuPatterns[choice.value]);
    function update() {
      steps = gpuSteps(gpuPatterns[choice.value]);
      reset();
    }
    const reset = stepper(view, "Run next path", () => steps.length, (step) => {
      const input = gpuPatterns[choice.value];
      const current = steps[step - 1];
      const results = Array(input.length).fill(null);
      for (const { start, match, lanes } of steps.slice(0, step)) {
        lanes.forEach((active, index) => {
          if (active) results[start + index] = Number(match);
        });
      }
      const groups = [0, lanesPerGroup].map((start, groupIndex) => {
        const picked = current?.start === start;
        const label = element("p", "Group " + (groupIndex + 1));
        const lanes = tiles([...input.slice(start, start + lanesPerGroup)].map((letter, index) => [
          "Lane " + index + (picked ? (current.lanes[index] ? " active" : " idle") : ""),
          letter + " → " + (results[start + index] ?? "—"),
          picked && current.lanes[index] ? "active" : undefined,
        ]));
        return [label, lanes];
      }).flat();
      view.detail.replaceChildren(...groups);
      if (!current) {
        view.status.textContent = "Predict which lanes will work together in each group.";
        return;
      }
      const activeLanes = current.lanes.flatMap((active, index) => active ? [index] : []);
      const laneLabel = activeLanes.length === 1 ? "lane " : "lanes ";
      const groupNumber = current.start / lanesPerGroup + 1;
      view.status.textContent = "Path " + step + " of " + steps.length + ". Group " + groupNumber +
        " uses " + laneLabel + activeLanes.join(", ") + " to write " + Number(current.match) + "." +
        (step === steps.length ? " Add the lane results to get " +
          results.reduce((sum, result) => sum + result, 0) + " matches." : "");
    });
  }

  const scheduledInstructions = [
    { id: "I1", label: "Load", duration: 4, dependsOn: null },
    { id: "I2", label: "Add", duration: 1, dependsOn: "I1" },
    { id: "I3", label: "Multiply", duration: 3, dependsOn: null },
  ];
  const issuePolicies = {
    single: { width: 1, inOrder: true },
    wide: { width: 2, inOrder: true },
    out: { width: 2, inOrder: false },
  };

  function buildSchedule({ width, inOrder }) {
    const issued = new Map();
    for (let cycle = 1; issued.size < scheduledInstructions.length; cycle++) {
      let slots = width;
      for (const instruction of scheduledInstructions) {
        if (issued.has(instruction.id)) continue;
        const dependency = issued.get(instruction.dependsOn);
        const ready = instruction.dependsOn === null || dependency?.finish < cycle;
        if (!ready) {
          if (inOrder) break;
          continue;
        }
        issued.set(instruction.id, {
          ...instruction, start: cycle, finish: cycle + instruction.duration - 1,
        });
        if (--slots === 0) break;
      }
    }

    let previousCommit = 0;
    return scheduledInstructions.map(({ id }) => {
      const entry = issued.get(id);
      previousCommit = Math.max(entry.finish, previousCommit) + 1;
      return { ...entry, commit: previousCommit };
    });
  }

  function executionAt(instruction, cycle, loadFinish) {
    if (cycle > instruction.finish) return "—";
    if (cycle === instruction.finish) {
      return instruction.start === cycle ? "Starts and finishes" : "Finish";
    }
    if (cycle === instruction.start) return "Start";
    if (cycle > instruction.start) return "Run";
    if (instruction.dependsOn && cycle <= loadFinish) return "Wait for r1";
    return "Wait to issue";
  }

  function initIssue(root) {
    const view = labView(root);
    view.controls.after(view.status);
    const policy = select(view.controls, "Issue policy", [
      ["single", "Single issue, in order"], ["wide", "Dual issue, in order"],
      ["out", "Dual issue, out of order"],
    ], () => reset());
    const commitLabel = element("label", undefined, "course-lab__field");
    const showCommit = element("input");
    showCommit.type = "checkbox";
    showCommit.addEventListener("change", () => reset());
    commitLabel.append(showCommit, "Show in-order commit");
    view.controls.append(commitLabel);

    const schedules = Object.fromEntries(Object.entries(issuePolicies).map(([key, settings]) => [key, buildSchedule(settings)]));
    const length = () => Math.max(...schedules[policy.value].map(({ finish, commit }) => showCommit.checked ? commit : finish));
    const reset = stepper(view, "Advance one cycle", length, (cycle) => {
      const schedule = schedules[policy.value];
      const loadFinish = schedule[0].finish;
      const headings = ["Cycle", ...schedule.map(({ id, label }) => id + " · " + label)];
      if (showCommit.checked) headings.push("Commits");
      const rows = Array.from({ length: cycle }, (_, index) => {
        const tick = index + 1;
        const row = [tick, ...schedule.map((instruction) => executionAt(instruction, tick, loadFinish))];
        if (showCommit.checked) row.push(schedule.find(({ commit }) => commit === tick)?.id ?? "—");
        return row;
      });
      const snapshot = [table("Cycle history", headings, rows, (row, column) => {
        if (row !== cycle - 1) return undefined;
        return String(rows[row][column]).startsWith("Wait") ? "wait" : "active";
      })];
      if (showCommit.checked) {
        const results = schedule.map(({ id, finish, commit }) => [
          id, cycle >= finish ? "Ready" : "Not ready", cycle >= commit ? "Committed"
            : cycle >= finish ? "Waiting to commit" : "Pending",
        ]);
        snapshot.push(table("Results in program order", ["Instruction", "Result", "Commit status"], results,
          (row, column) => column === 2 && schedule[row].commit === cycle ? "active" : undefined));
      }
      view.detail.replaceChildren(...snapshot);

      if (cycle === 0) {
        view.status.textContent = "Before cycle 1. I2 needs r1 from I1. I3 has both inputs.";
        return;
      }
      const lastFinish = Math.max(...schedule.map(({ finish }) => finish));
      const events = ["Cycle " + cycle + "."];
      for (const { id, start, finish, commit } of schedule) {
        if (start === cycle) events.push(id + " starts.");
        if (finish === cycle) events.push(id + " finishes.");
        if (showCommit.checked && commit === cycle) events.push(id + " commits.");
      }
      if (cycle < schedule[1].start) events.push("I2 waits for r1.");
      if (cycle === lastFinish) events.push("All three instructions have finished.");
      if (showCommit.checked && schedule[2].finish <= cycle && cycle < schedule[2].commit) {
        events.push("I3 holds its result until the older instructions commit.");
      }
      view.status.textContent = events.join(" ");
    });
  }

  const hazardCases = {
    raw: {
      label: "I2 reads r1", step: "Read r1 for I2",
      record: [["Writer of r1", "I1, result pending"], ["Second input r3", "Ready"]],
      proceed: false,
      reason: "I2 needs the new r1 from I1. Wait for I1 to write it. This is read after write (RAW).",
    },
    ready: {
      label: "I3 reads its own inputs", step: "Read r5 and r6 for I3",
      record: [["Multiplier", "Reserved for I3"], ["Inputs r5 and r6", "Both ready"], ["I2", "Waiting for r1"]],
      proceed: true,
      reason: "I3 can read both inputs and start while I2 waits for r1.",
    },
    waw: {
      label: "Two writers for r1", step: "Reserve r1 for a younger add",
      record: [["Add unit", "Free"], ["Writer of r1", "I1, result pending"]],
      proceed: false,
      reason: "I1 already has the next write to r1. Wait for that write before reserving r1 again. This is write after write (WAW).",
    },
    war: {
      label: "An older reader of r5", step: "Write a younger result to r5",
      record: [["New value for r5", "Ready"], ["Older multiply", "Still needs the old r5"]],
      proceed: false,
      reason: "Wait for the older multiply to read r5 before changing it. This is write after read (WAR).",
    },
    busy: {
      label: "A busy multiplier", step: "Reserve the multiplier for another instruction",
      record: [["Multiplier", "Running I3"], ["New inputs", "Both ready"]],
      proceed: false,
      reason: "Wait until I3 frees the multiplier. This is a structural hazard.",
    },
  };

  function initScoreboard(root) {
    const view = labView(root);
    const choice = select(view.controls, "Instruction case",
      Object.entries(hazardCases).map(([key, { label }]) => [key, label]), draw);
    function draw() {
      const { step, record } = hazardCases[choice.value];
      view.detail.replaceChildren(table("Scoreboard record", ["Item", "State"], [
        ["Pending step", step], ...record,
      ]));
      view.status.textContent = "Should the pending step proceed or wait?";
    }
    function check(proceed) {
      const { proceed: correct, reason } = hazardCases[choice.value];
      view.status.textContent = (proceed === correct ? "Correct. " : "Try again. ") + reason;
    }
    button(view.controls, "Proceed", () => check(true), true);
    button(view.controls, "Wait", () => check(false));
    draw();
  }

  const labs = {
    amdahl: initAmdahl, bits: initBits, register: initRegister, instruction: initInstruction,
    calls: initCalls, count: initCount, pipeline: initPipeline, cache: initCache, isa: initIsa, gpu: initGpu,
    issue: initIssue, scoreboard: initScoreboard,
  };

  for (const root of document.querySelectorAll("[data-course-lab]")) {
    labs[root.dataset.courseLab]?.(root);
  }
})();
