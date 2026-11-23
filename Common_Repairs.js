javascript:(function runCommonRepairs() {
  const initialDefaults = [
  "Failed Volume Test",
  "Needs Volume calibration.",
  "Failed Up Occlusion. Alarm out of range.",
  "Failed Low Down Occlusion. Alarm out of range.",
  "Failed High Down Occlusion. Alarm out of range.",
  "Needs pressure strains calibration.",
  "Needs baseline calibration.",
  "PCB replacement required.",
  "Mech replacement required.",
  "Software needs to be updated to 97-0625-010600-01. (SOLIS)",
  "Software needs to be updated to 97-0625-010600-01(M). (SOLIS)",
  "Bubbled keypad",
  "Torn up keypad",
  "Cracked door clasp.",
  "Broken door clasp.",
  "Faded SN label.",
  "Missing SN label.",
  "Cracked back panel hinges.",
  "Broken back panel hinges.",
  "Cracks on the top of the cassette bay",
  "Cracked cassette bay.",
  "Protruded threaded insert",
  "Slightly protruded threaded insert",
  "Will not power on unless connected to a charger",
  "Will not power on even when connected to a charger",
  "Cracked/broken Back Case.",
  "Cracked/broken Front Case.",
  "Broken LCD",
  "Strong smoke smell",
  "Marker stain on the door",
  "Some kind of ink stain on rubber case",
  "Outdated battery and it needs to be changed. (JOEY)",
  "Worn off keypad overlay.",
  "BT2 reading (passing range: 3.6 - 4.1 V):",
  "Needs new BT2.",
  "BT3 reading (passing range: <2.80 V):",
  "Needs new BT3.",
  "Low DSO Voltage:",
  "Error Code:",
  "SYSTEM TIMEOUT!",
  "MOTOR STALLED!",
  "MOTOR SERVICE DUE!",
  "Standby Light failure",
  "OUT OF BOX FAILURE",
  "Giving error message : Cassette not attached properly. Reattach cassette."
];

  // Map phrases that require unit values and custom placeholding (matching substring keys)
  const initialNumericConfig = {
  "Failed Volume Test": {
    "unit": "mL",
    "placeholder": "e.g. 9.632"
  },
  "Failed Low Down Occlusion": {
    "unit": "psi",
    "placeholder": "e.g. 10.5"
  },
  "Failed High Down Occlusion": {
    "unit": "psi",
    "placeholder": "e.g. 18.2"
  },
  "Failed Up Occlusion": {
    "unit": "psi",
    "placeholder": "e.g. -8.53"
  },
  "BT2 reading (passing range: 3.6 - 4.1 V):": {
    "unit": "V",
    "placeholder": "e.g. 3.85"
  },
  "BT3 reading (passing range: <2.80 V):": {
    "unit": "V",
    "placeholder": "e.g. 2.50"
  },
  "Low DSO Voltage:": {
    "unit": "V",
    "placeholder": "e.g. 1.25"
  },
  "Error Code:": {
    "unit": "",
    "placeholder": "e.g. 102"
  }
};

  // Storage Handlers for Presets
  function getStoredPresets() {
    try {
      const stored = localStorage.getItem('cr_preset_list_v1');
      if (stored) return JSON.parse(stored);
    } catch(e) {}
    localStorage.setItem('cr_preset_list_v1', JSON.stringify(initialDefaults));
    return initialDefaults;
  }

  function saveStoredPresets(list) {
    localStorage.setItem('cr_preset_list_v1', JSON.stringify(list));
  }

  // Storage Handlers for Numeric Configurations
  function getNumericConfigs() {
    try {
      const stored = localStorage.getItem('cr_numeric_config_v1');
      if (stored) {
        let parsed = JSON.parse(stored);
        let updated = false;
        for (let k in initialNumericConfig) {
          if (!parsed[k]) {
            parsed[k] = initialNumericConfig[k];
            updated = true;
          }
        }
        if (updated) {
          localStorage.setItem('cr_numeric_config_v1', JSON.stringify(parsed));
        }
        return parsed;
      }
    } catch(e) {}
    localStorage.setItem('cr_numeric_config_v1', JSON.stringify(initialNumericConfig));
    return initialNumericConfig;
  }

  function saveNumericConfigs(config) {
    localStorage.setItem('cr_numeric_config_v1', JSON.stringify(config));
  }

  // Helper to find numeric config flexibly using includes
  function getMatchingConfig(text, configs) {
    for (let key in configs) {
      if (text.includes(key)) {
        return { key, config: configs[key] };
      }
    }
    return null;
  }

  // Frequency Storage & Recording Helpers
  function getFreq() {
    try { return JSON.parse(localStorage.getItem('ot_freq_common_repairs') || '{}'); }
    catch(e) { return {}; }
  }

  function recordUsage(phrase) {
    let freq = getFreq();
    freq[phrase] = (freq[phrase] || 0) + 1;
    localStorage.setItem('ot_freq_common_repairs', JSON.stringify(freq));
  }

  // Format array into grammatically correct sentence
  function formatSelectedPhrases(phrases) {
    if (phrases.length === 0) return "";
    if (phrases.length === 1) return phrases[0] + ".";
    if (phrases.length === 2) return phrases.join(" and ") + ".";
    return phrases.slice(0, -1).join(", ") + ", and " + phrases[phrases.length - 1] + ".";
  }

  // Target Injection & Automatic Clipboard Copy
  function applyTextToDOM(text) {
    if (!text) return;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(err => {
        console.warn("Clipboard copy failed: ", err);
      });
    }

    let targetEl = document.getElementById('Description') ||
                   document.querySelector('textarea[name="Description"]') ||
                   document.getElementById('findingsTextArea') || 
                   document.querySelector('textarea[name="Finding"]') || 
                   document.querySelector('#actualFindingsAddForm textarea');

    if (!targetEl) {
      if (document.activeElement && (document.activeElement.tagName === 'TEXTAREA' || document.activeElement.tagName === 'INPUT')) {
        targetEl = document.activeElement;
      } else {
        targetEl = document.querySelector('textarea');
      }
    }

    if (targetEl) {
      targetEl.value = text;
      targetEl.dispatchEvent(new Event('input', { bubbles: true }));
      targetEl.dispatchEvent(new Event('change', { bubbles: true }));
      targetEl.focus();
    }
  }

  // Remove existing instance if open
  const existing = document.getElementById('cr-preset-modal');
  if (existing) existing.remove();

  // Create Modal Shell
  const modal = document.createElement('div');
  modal.id = 'cr-preset-modal';
  modal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.7);z-index:9999999;display:flex;align-items:center;justify-content:center;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;';

  const box = document.createElement('div');
  box.style.cssText = 'background:#1e2329;padding:20px;border-radius:10px;box-shadow:0 8px 32px rgba(0,0,0,0.5);width:480px;max-height:85vh;display:flex;flex-direction:column;color:#f1f3f5;border:1px solid #2d333b;';

  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
      <h3 style="margin:0;font-size:16px;font-weight:700;color:#fff;">🛠 Common Repairs / Descriptions</h3>
      <span id="cr_close_x" style="cursor:pointer;font-size:20px;color:#8b949e;line-height:1;">&times;</span>
    </div>

    <!-- Multi-Insert Header Action -->
    <div style="background:#262c36;padding:10px;border-radius:6px;border:1px solid #363d4a;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;">
      <span style="font-size:12px;color:#8b949e;"><strong id="cr_selected_count" style="color:#58a6ff;">0</strong> items selected</span>
      <button id="cr_insert_selected_btn" style="padding:6px 12px;background:#1f6feb;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:600;font-size:12px;">Insert Combined Selected</button>
    </div>

    <!-- Search & Add Bar -->
    <div style="display:flex;gap:6px;margin-bottom:10px;">
      <input type="text" id="cr_search" placeholder="🔍 Search common phrases..." style="flex:1;padding:8px;background:#1e2329;color:#fff;border:1px solid #363d4a;border-radius:4px;font-size:12px;box-sizing:border-box;">
      <button id="cr_add_btn" style="padding:8px 12px;background:#238636;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:600;font-size:12px;white-space:nowrap;">➕ Add Phrase</button>
    </div>

    <!-- Presets List -->
    <div id="cr_presets_list" style="overflow-y:auto;flex:1;display:flex;flex-direction:column;gap:6px;padding-right:4px;"></div>

    <!-- File Import/Export Bar -->
    <div style="display:flex;gap:6px;margin-top:10px;padding-top:10px;border-top:1px solid #2d333b;">
      <button id="cr_export_btn" style="flex:1;padding:7px;background:#316dca;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:600;font-size:11px;">📤 Export Source (.js)</button>
      <button id="cr_import_btn" style="flex:1;padding:7px;background:#6e40c9;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:600;font-size:11px;">📥 Import Preset File</button>
      <input type="file" id="cr_import_file_input" accept=".js,.json" style="display:none;">
    </div>

    <!-- Footer Controls -->
    <div style="display:flex;gap:8px;margin-top:12px;">
      <button id="cr_reset_btn" title="Reset to original list" style="padding:8px 12px;background:#484f58;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:600;font-size:12px;">↺ Reset Defaults</button>
      <button id="cr_back_btn" style="flex:1;padding:8px;background:#363d4a;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:600;font-size:12px;">← Back</button>
      <button id="cr_cancel_btn" style="flex:1;padding:8px;background:#da3633;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:600;font-size:12px;">Cancel</button>
    </div>
  `;

  modal.appendChild(box);
  document.body.appendChild(modal);

  const listContainer = document.getElementById('cr_presets_list');
  const countBadge = document.getElementById('cr_selected_count');
  let selectedMap = new Map();
  let draggedItemIndex = null;

  function updateSelectedCount() {
    countBadge.textContent = selectedMap.size;
  }

  function renderPresets(filter = "") {
    listContainer.innerHTML = "";
    const presets = getStoredPresets();
    const numericConfigs = getNumericConfigs();
    const freq = getFreq();

    presets.sort((a, b) => {
      let cleanA = a.replace(/\.$/, '').trim();
      let cleanB = b.replace(/\.$/, '').trim();
      return (freq[cleanB] || 0) - (freq[cleanA] || 0);
    });

    presets.forEach((rawText, index) => {
      const pText = rawText.replace(/\.$/, '').trim();

      if (filter && !pText.toLowerCase().includes(filter.toLowerCase())) return;

      const row = document.createElement('div');
      row.draggable = filter === "";
      row.dataset.index = index;
      row.style.cssText = 'display:flex;align-items:center;gap:6px;background:#232830;border:1px solid #30363d;border-radius:5px;padding:4px 8px;cursor:grab;user-select:none;transition:background 0.2s, border-color 0.2s;';

      const matchedConfig = getMatchingConfig(pText, numericConfigs);
      const isNumeric = !!matchedConfig;
      const config = matchedConfig ? matchedConfig.config : {};

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = selectedMap.has(pText);
      checkbox.style.cssText = 'cursor:pointer;margin:0 2px;';

      const dragHandle = document.createElement('span');
      dragHandle.textContent = '⋮⋮';
      dragHandle.title = 'Drag to reorder';
      dragHandle.style.cssText = 'color:#6e7681;font-size:14px;cursor:grab;padding-right:2px;';

      const textBtn = document.createElement('button');
      textBtn.style.cssText = 'flex:1;text-align:left;background:none;border:none;color:#e6edf3;cursor:pointer;font-size:12px;line-height:1.4;padding:5px 0;';
      textBtn.textContent = pText;

      let inputEl = null;
      if (isNumeric) {
        inputEl = document.createElement('input');
        inputEl.type = 'text';
        inputEl.placeholder = config.placeholder || "value";
        inputEl.style.cssText = 'width:85px;padding:3px 6px;background:#1e2329;color:#58a6ff;border:1px solid #363d4a;border-radius:4px;font-size:11px;box-sizing:border-box;margin-left:auto;';

        const updateNumericValue = () => {
          const val = inputEl.value.trim();
          let finalPhrase = pText;
          if (val) {
            const unitSuffix = config.unit ? ` ${config.unit}` : '';
            if (pText.endsWith(':')) {
              finalPhrase = `${pText} ${val}${unitSuffix}`;
            } else {
              finalPhrase = `${pText} (${val}${unitSuffix})`;
            }
          }
          selectedMap.set(pText, finalPhrase);
          checkbox.checked = true;
          updateSelectedCount();
        };

        inputEl.oninput = (e) => {
          e.stopPropagation();
          updateNumericValue();
        };

        inputEl.onclick = (e) => e.stopPropagation();
      }

      checkbox.onclick = (e) => {
        e.stopPropagation();
        if (checkbox.checked) {
          if (isNumeric && inputEl && inputEl.value.trim()) {
            const val = inputEl.value.trim();
            const unitSuffix = config.unit ? ` ${config.unit}` : '';
            const formatted = pText.endsWith(':') ? `${pText} ${val}${unitSuffix}` : `${pText} (${val}${unitSuffix})`;
            selectedMap.set(pText, formatted);
          } else {
            selectedMap.set(pText, pText);
          }
        } else {
          selectedMap.delete(pText);
        }
        updateSelectedCount();
      };

      textBtn.onclick = () => {
        recordUsage(pText);

        let textToUse = pText;
        if (isNumeric && inputEl && inputEl.value.trim()) {
          const val = inputEl.value.trim();
          const unitSuffix = config.unit ? ` ${config.unit}` : '';
          textToUse = pText.endsWith(':') ? `${pText} ${val}${unitSuffix}` : `${pText} (${val}${unitSuffix})`;
        }

        if (selectedMap.size > 0 && !selectedMap.has(pText)) {
          selectedMap.set(pText, textToUse);
        }

        const phrasesToInsert = selectedMap.size > 0 ? Array.from(selectedMap.values()) : [textToUse];
        applyTextToDOM(formatSelectedPhrases(phrasesToInsert));
        modal.remove();
      };

      const editBtn = document.createElement('button');
      editBtn.textContent = '✏️';
      editBtn.title = 'Edit phrase';
      editBtn.style.cssText = 'background:none;border:none;cursor:pointer;font-size:12px;padding:4px;opacity:0.8;';
      editBtn.onclick = (e) => {
        e.stopPropagation();
        const updated = prompt("Edit common repair phrase:", pText);
        if (updated !== null && updated.trim() !== "") {
          const list = getStoredPresets();
          const configs = getNumericConfigs();
          
          if (matchedConfig) {
            configs[updated.trim()] = configs[matchedConfig.key];
            delete configs[matchedConfig.key];
            saveNumericConfigs(configs);
          }

          list[index] = updated.trim();
          saveStoredPresets(list);

          if (selectedMap.has(pText)) {
            const val = selectedMap.get(pText);
            selectedMap.delete(pText);
            selectedMap.set(updated.trim(), val.replace(pText, updated.trim()));
          }
          renderPresets(document.getElementById('cr_search').value);
        }
      };

      const delBtn = document.createElement('button');
      delBtn.textContent = '🗑️';
      delBtn.title = 'Delete phrase';
      delBtn.style.cssText = 'background:none;border:none;cursor:pointer;font-size:12px;padding:4px;opacity:0.8;';
      delBtn.onclick = (e) => {
        e.stopPropagation();
        if (confirm(`Delete this phrase?\n\n"${pText}"`)) {
          const list = getStoredPresets();
          const configs = getNumericConfigs();

          list.splice(index, 1);
          if (matchedConfig) delete configs[matchedConfig.key];
          selectedMap.delete(pText);

          saveStoredPresets(list);
          saveNumericConfigs(configs);
          updateSelectedCount();
          renderPresets(document.getElementById('cr_search').value);
        }
      };

      row.ondragstart = (e) => {
        draggedItemIndex = index;
        e.dataTransfer.effectAllowed = 'move';
        row.style.opacity = '0.4';
      };

      row.ondragend = () => {
        draggedItemIndex = null;
        row.style.opacity = '1';
        Array.from(listContainer.children).forEach(child => {
          child.style.borderColor = '#30363d';
        });
      };

      row.ondragover = (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
      };

      row.ondragenter = () => {
        if (draggedItemIndex === null || draggedItemIndex === index) return;
        row.style.borderColor = '#58a6ff';
      };

      row.ondragleave = () => {
        row.style.borderColor = '#30363d';
      };

      row.ondrop = (e) => {
        e.preventDefault();
        row.style.borderColor = '#30363d';
        if (draggedItemIndex === null || draggedItemIndex === index) return;

        const list = getStoredPresets();
        const draggedItem = list.splice(draggedItemIndex, 1)[0];
        list.splice(index, 0, draggedItem);

        saveStoredPresets(list);
        renderPresets(document.getElementById('cr_search').value);
      };

      row.appendChild(checkbox);
      row.appendChild(dragHandle);
      row.appendChild(textBtn);
      if (isNumeric && inputEl) row.appendChild(inputEl);
      row.appendChild(editBtn);
      row.appendChild(delBtn);
      listContainer.appendChild(row);
    });
  }

  renderPresets();

  document.getElementById('cr_search').addEventListener('input', (e) => {
    renderPresets(e.target.value);
  });

  document.getElementById('cr_insert_selected_btn').onclick = () => {
    if (selectedMap.size === 0) {
      alert("Please select at least one item to insert.");
      return;
    }
    
    selectedMap.forEach((_, key) => recordUsage(key));

    const phrasesToInsert = Array.from(selectedMap.values());
    applyTextToDOM(formatSelectedPhrases(phrasesToInsert));
    modal.remove();
  };

  document.getElementById('cr_add_btn').onclick = () => {
    const newPhrase = prompt("Enter new common repair phrase:");
    if (newPhrase && newPhrase.trim()) {
      const list = getStoredPresets();
      list.push(newPhrase.trim());
      saveStoredPresets(list);
      renderPresets(document.getElementById('cr_search').value);
    }
  };

  document.getElementById('cr_reset_btn').onclick = () => {
    if (confirm("Reset all common repairs back to original defaults? Any customized edits, reordering, or deletions will be reset.")) {
      localStorage.removeItem('cr_numeric_config_v1'); // Clear stale cached numeric keys
      saveStoredPresets(initialDefaults);
      saveNumericConfigs(initialNumericConfig);
      selectedMap.clear();
      updateSelectedCount();
      renderPresets(document.getElementById('cr_search').value);
    }
  };

  document.getElementById('cr_export_btn').onclick = () => {
    const currentList = getStoredPresets();
    const currentConfigs = getNumericConfigs();
    
    let scriptContent = runCommonRepairs.toString();
    scriptContent = `javascript:(${scriptContent})();`;
    scriptContent = scriptContent.replace(/const initialDefaults = \[\s[\s\S]*?\];/, `const initialDefaults = ${JSON.stringify(currentList, null, 2)};`);
    scriptContent = scriptContent.replace(/const initialNumericConfig = \{\s[\s\S]*?\};/, `const initialNumericConfig = ${JSON.stringify(currentConfigs, null, 2)};`);

    const blob = new Blob([scriptContent], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Common_Repairs.js";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const fileInput = document.getElementById('cr_import_file_input');
  document.getElementById('cr_import_btn').onclick = () => fileInput.click();

  fileInput.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target.result;
        let importedDefaults = [];
        let importedConfigs = null;

        const arrayMatch = text.match(/const initialDefaults = (\[[\s\S]*?\]);/);
        const configMatch = text.match(/const initialNumericConfig = (\{[\s\S]*?\});/);

        if (arrayMatch) {
          importedDefaults = JSON.parse(arrayMatch[1]);
          if (configMatch) importedConfigs = JSON.parse(configMatch[1]);
        } else {
          importedDefaults = JSON.parse(text);
        }

        if (Array.isArray(importedDefaults) && importedDefaults.length > 0) {
          saveStoredPresets(importedDefaults);
          if (importedConfigs) saveNumericConfigs(importedConfigs);
          selectedMap.clear();
          updateSelectedCount();
          renderPresets(document.getElementById('cr_search').value);
          alert(`Successfully imported ${importedDefaults.length} presets!`);
        } else {
          throw new Error("Invalid format");
        }
      } catch (err) {
        alert("Failed to parse imported file. Please upload a valid .js or .json preset file.");
      }
    };
    reader.readAsText(file);
    fileInput.value = "";
  };

  const close = () => modal.remove();
  document.getElementById('cr_close_x').onclick = close;
  document.getElementById('cr_cancel_btn').onclick = close;
  modal.onclick = e => { if (e.target === modal) close(); };

  document.getElementById('cr_back_btn').onclick = () => {
    close();
    if (typeof window.openOneTrackToolkit === "function") {
      window.openOneTrackToolkit();
    }
  };
})();
