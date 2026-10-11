window.VigiLens = window.VigiLens || {};

VigiLens.createLabelSystem = function createLabelSystem(overlayEl, entries) {
  const vector = new THREE.Vector3();
  const chips = entries.map((entry) => {
    const el = document.createElement('div');
    el.className = 'chip-label';
    el.textContent = entry.text;
    el.addEventListener('click', () => {
      document.getElementById('captionTitle').textContent = entry.text;
      document.getElementById('captionBody').textContent = entry.caption;
    });
    overlayEl.appendChild(el);
    return { entry, el };
  });

  // A chip's real rendered footprint (~28px tall with padding, ~150px
  // wide for the longer labels) -- used to detect genuine overlap below.
  const CHIP_HEIGHT = 32;
  const CHIP_WIDTH = 150;

  function update(camera, rendererDomElement) {
    const width = rendererDomElement.clientWidth;
    const height = rendererDomElement.clientHeight;

    // Each label's raw screen position is its component's REAL projected
    // point -- no blanket per-index offset. The previous version pushed
    // every label up by a fixed index*32px regardless of where its
    // anchor actually was on screen, which looked fine only when all 4
    // anchors happened to be clustered together, and visibly detached
    // labels from their real component (e.g. the phone, usually far
    // from the others) from any angle where that assumption broke.
    const positioned = chips.map(({ entry, el }) => {
      entry.object3D.getWorldPosition(vector);
      vector.project(camera);
      const behindCamera = vector.z > 1;
      const left = (vector.x * 0.5 + 0.5) * width;
      const top = (-vector.y * 0.5 + 0.5) * height;
      return { el, left, top, behindCamera };
    });

    // Declutter: only nudge a label down when it would genuinely overlap
    // one already placed above it (real screen-space bounding-box check),
    // not unconditionally. Sorting by vertical position first means each
    // chip only ever needs to clear the ones directly above it.
    const visible = positioned.filter((p) => !p.behindCamera).sort((a, b) => a.top - b.top);
    for (let i = 1; i < visible.length; i++) {
      const prev = visible[i - 1];
      const cur = visible[i];
      const horizontallyClose = Math.abs(cur.left - prev.left) < CHIP_WIDTH;
      const verticalGap = cur.top - prev.top;
      if (horizontallyClose && verticalGap < CHIP_HEIGHT) {
        cur.top = prev.top + CHIP_HEIGHT;
      }
    }

    positioned.forEach((p) => {
      p.el.style.display = p.behindCamera ? 'none' : 'block';
      p.el.style.left = `${p.left}px`;
      p.el.style.top = `${p.top}px`;
    });
  }

  function setVisible(on) {
    overlayEl.classList.toggle('hidden', !on);
  }

  return { update, setVisible };
};
