window.VigiLens = window.VigiLens || {};

// Builds a rounded-square lens frame as a true tube (real cross-sectional
// thickness, not a flat ring) instead of the sourced GLB's thin round rim.
// A thin flat ring, viewed from a steep near-edge-on angle, degenerates
// into two disconnected-looking hairline strokes (the near and far sides
// of the circle) with visible gap between them -- confirmed by isolating
// the mesh (Circle008) and watching both strokes vanish together. A
// rounded-square tube has real width/shading along its whole length, so
// it never fully collapses to a hairline from any viewing angle, and a
// flat side reads as a solid edge instead of a thin curved stroke.
VigiLens.createLensFrame = function createLensFrame({
  center = new THREE.Vector3(),
  width = 0.052,
  height = 0.048,
  cornerRadius = 0.012,
  tubeRadius = 0.0028,
  material = null,
} = {}) {
  const frameMaterial = material || new THREE.MeshStandardMaterial({
    color: 0x172338, roughness: 0.35, metalness: 0.3,
  });

  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(cornerRadius, hw, hh);

  // Rounded-rectangle outline as a closed sequence of points (straight
  // sides + arc'd corners), traced in local XY (frame faces +Z).
  const points = [];
  const segmentsPerCorner = 6;
  function addCornerArc(cx, cy, startAngle, endAngle) {
    for (let i = 0; i <= segmentsPerCorner; i++) {
      const t = startAngle + (endAngle - startAngle) * (i / segmentsPerCorner);
      points.push(new THREE.Vector3(cx + Math.cos(t) * r, cy + Math.sin(t) * r, 0));
    }
  }
  // Start at top-right straight edge, go clockwise.
  points.push(new THREE.Vector3(hw, hh - r, 0));
  addCornerArc(hw - r, hh - r, 0, Math.PI / 2);
  points.push(new THREE.Vector3(-hw + r, hh, 0));
  addCornerArc(-hw + r, hh - r, Math.PI / 2, Math.PI);
  points.push(new THREE.Vector3(-hw, -hh + r, 0));
  addCornerArc(-hw + r, -hh + r, Math.PI, Math.PI * 1.5);
  points.push(new THREE.Vector3(hw - r, -hh, 0));
  addCornerArc(hw - r, -hh + r, Math.PI * 1.5, Math.PI * 2);

  const curve = new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.1);
  const geo = new THREE.TubeGeometry(curve, 64, tubeRadius, 8, true);
  const frame = new THREE.Mesh(geo, frameMaterial);
  frame.name = 'lensFrame';
  frame.position.copy(center);

  // A faint lens pane filling the rounded-rect opening, for the glass look.
  const shape = new THREE.Shape();
  shape.moveTo(hw, hh - r);
  shape.absarc(hw - r, hh - r, r, 0, Math.PI / 2, false);
  shape.lineTo(-hw + r, hh);
  shape.absarc(-hw + r, hh - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(-hw, -hh + r);
  shape.absarc(-hw + r, -hh + r, r, Math.PI, Math.PI * 1.5, false);
  shape.lineTo(hw - r, -hh);
  shape.absarc(hw - r, -hh + r, r, Math.PI * 1.5, Math.PI * 2, false);
  const glassGeo = new THREE.ShapeGeometry(shape);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a2e3a, transparent: true, opacity: 0.22, roughness: 0.05,
    metalness: 0, transmission: 0.6, side: THREE.DoubleSide,
  });
  const glass = new THREE.Mesh(glassGeo, glassMat);
  glass.name = 'lensGlass';
  glass.position.copy(center);

  const group = new THREE.Group();
  group.name = 'lensFrameGroup';
  group.add(frame, glass);
  return group;
};

// A short straight tube bridging the inner edges of the two lens frames,
// matching the frame's own tube radius so it reads as one continuous piece.
VigiLens.createBridge = function createBridge({
  leftPoint = new THREE.Vector3(),
  rightPoint = new THREE.Vector3(),
  tubeRadius = 0.0028,
  material = null,
} = {}) {
  const frameMaterial = material || new THREE.MeshStandardMaterial({
    color: 0x172338, roughness: 0.35, metalness: 0.3,
  });
  const curve = new THREE.CatmullRomCurve3([rightPoint, leftPoint]);
  const geo = new THREE.TubeGeometry(curve, 8, tubeRadius, 8, false);
  const bridge = new THREE.Mesh(geo, frameMaterial);
  bridge.name = 'lensBridge';
  return bridge;
};
