window.VigiLens = window.VigiLens || {};

// Builds a detailed, curved glasses temple arm (hinge joint + optional
// bulky electronics housing + a tube that follows the head and hooks
// behind the ear) instead of a single rigid straight box, which reads as
// a floating disconnected stick from any angle but dead-on front.
VigiLens.createTempleArm = function createTempleArm({
  isRight = true,
  hingePoint = new THREE.Vector3(),
  length = 0.12,
  thickness = isRight ? 0.012 : 0.005,
  bulkyHousingLength = isRight ? 0.045 : 0,
  material = null,
  // Real measured head/ear surface points, relative to hingePoint, as
  // THREE.Vector3 (x,y,z local offsets). When provided, the arm tracks
  // this actual geometry (plus a small outward clearance already baked
  // in by the caller) instead of a guessed curve — real ears protrude
  // nearly as far out as the glasses hinge itself, so a guessed small
  // inward curl was leaving the arm floating off the head's real shape.
  surfacePoints = null,
} = {}) {
  const group = new THREE.Group();
  group.position.copy(hingePoint);

  const frameMaterial = material || new THREE.MeshStandardMaterial({
    color: 0x172338,
    roughness: 0.35,
    metalness: 0.3,
  });

  const housingLength = THREE.MathUtils.clamp(bulkyHousingLength, 0, length);

  // hingePoint now sits at the glasses' true rearmost point (world -Z is
  // backward, toward the ear — verified by direct vertex measurement, see
  // main.js). The group has no rotation, so local Z matches world Z: the
  // whole arm must extend in NEGATIVE local Z to go backward toward the
  // ear, not positive Z (which would push it forward into the face).
  if (housingLength > 0) {
    const housing = new THREE.Mesh(
      new THREE.BoxGeometry(thickness, thickness, housingLength),
      frameMaterial
    );
    housing.name = 'templeHousing';
    housing.position.z = -housingLength / 2;
    group.add(housing);
  }

  // Build the ear-hook arm's path from real measured surface points when
  // available; otherwise fall back to a modest guessed curve.
  const startZ = -housingLength;
  let pathPoints;
  if (surfacePoints && surfacePoints.length >= 2) {
    // Always anchor the curve's first point exactly at the local origin
    // (0, 0, startZ) -- the housing's far end, or the hinge pin itself
    // when there's no housing -- rather than conditionally bridging only
    // when the Z gap alone looked large. A real left/no-housing temple
    // exposed this: the first real surface sample can sit several
    // centimeters off in X/Y while only ~1mm off in Z, which the old
    // Z-only distance check let through uncaught, leaving the tube
    // starting mid-air with a visible gap back to the hinge pin. The
    // housing box on the right side happened to visually mask the same
    // gap, which is why it went unnoticed until the thinner, housing-less
    // left temple exposed it from an off-axis angle.
    const anchor = new THREE.Vector3(0, 0, startZ);
    const beyond = surfacePoints.filter((p) => p.z <= startZ + 0.001);
    pathPoints = [anchor, ...beyond];
    // The first nearest-vertex samples can jump sideways/downward while
    // their Z depth barely advances from the hinge. Keeping such a point
    // makes the tube leave the anchor in one direction, then immediately
    // reverse toward the rest of the measured head path. Drop only leading
    // samples whose two adjoining chords turn sharply; the later samples
    // still define the cheek-to-ear fit. Centripetal Catmull-Rom then gives
    // the retained path a continuous tangent at each control point.
    const maxInitialTurn = THREE.MathUtils.degToRad(55);
    while (pathPoints.length > 2) {
      const first = pathPoints[1].clone().sub(pathPoints[0]).normalize();
      const next = pathPoints[2].clone().sub(pathPoints[1]).normalize();
      const turn = Math.acos(THREE.MathUtils.clamp(first.dot(next), -1, 1));
      if (turn <= maxInitialTurn) break;
      pathPoints.splice(1, 1);
    }
    // Small downward dip right at the very tip, to tuck behind the ear lobe.
    const last = pathPoints[pathPoints.length - 1];
    pathPoints.push(new THREE.Vector3(last.x, last.y - 0.012, last.z - 0.006));
  } else {
    const inward = hingePoint.x < 0 ? 1 : -1;
    pathPoints = [
      new THREE.Vector3(0, 0, startZ),
      new THREE.Vector3(inward * 0.004, -0.001, Math.min(startZ, -length * 0.55)),
      new THREE.Vector3(inward * 0.009, -0.004, -length * 0.72),
      new THREE.Vector3(inward * 0.013, -0.015, -length * 0.87),
      new THREE.Vector3(inward * 0.015, -0.026, -length),
    ];
  }

  const curve = new THREE.CatmullRomCurve3(pathPoints);
  const arm = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 32, thickness / 2, 8, false),
    frameMaterial
  );
  arm.name = 'templeArm';
  group.add(arm);

  // CylinderGeometry's default Y axis matches the vertical hinge pin.
  const hinge = new THREE.Mesh(
    new THREE.CylinderGeometry(thickness / 2, thickness / 2, 0.008, 12),
    frameMaterial
  );
  hinge.name = 'templeHinge';
  group.add(hinge);

  return group;
};
