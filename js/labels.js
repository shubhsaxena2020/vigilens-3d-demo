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

  function update(camera, rendererDomElement) {
    const width = rendererDomElement.clientWidth;
    const height = rendererDomElement.clientHeight;
    chips.forEach(({ entry, el }, index) => {
      entry.object3D.getWorldPosition(vector);
      vector.project(camera);
      const behindCamera = vector.z > 1;
      el.style.display = behindCamera ? 'none' : 'block';
      el.style.left = `${(vector.x * 0.5 + 0.5) * width}px`;
      // Stagger labels vertically by index so nearby anchor points (IR pod,
      // temple, vibration motor all sit close together on the head) don't
      // render as an unreadable pile of overlapping chips. 32px clears a
      // chip's real rendered height (~28px with its padding) plus a margin;
      // 22px was tried first and still left an 12px overlap in testing.
      el.style.top = `${(-vector.y * 0.5 + 0.5) * height - index * 32}px`;
    });
  }

  function setVisible(on) {
    overlayEl.classList.toggle('hidden', !on);
  }

  return { update, setVisible };
};
