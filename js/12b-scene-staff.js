/* 7b. Meja kerja, avatar, label, todo, fokus ke agen */
    function createWorkstation(staff) {
      const g = new THREE.Group();
      const isExec = staff.code === 'CEC';
      const deskW = isExec ? 2.25 : 1.62, deskD = isExec ? 1.00 : 0.76;
      const frontZ = isExec ? 0.40 : 0.30, legX = isExec ? 1.02 : 0.72;
      const woodMat = new THREE.MeshStandardMaterial({ color: isExec ? 0x5c3a21 : 0xd4a373, roughness: isExec ? 0.38 : 0.45 });
      const legMat = new THREE.MeshStandardMaterial({ color: isExec ? 0x0f172a : 0xcbd5e1, roughness: isExec ? 0.35 : 0.5 });

      const top = new THREE.Mesh(new THREE.BoxGeometry(deskW, isExec ? 0.09 : 0.075, deskD), woodMat);
      top.position.y = 0.76; top.castShadow = true; top.receiveShadow = true; g.add(top);

      const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(deskW - 0.18, 0.55, 0.05), legMat);
      frontPanel.position.set(0, 0.45, frontZ); g.add(frontPanel);

      if (isExec) {
        const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(deskW - 0.14, 0.04, 0.06), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.6 }));
        goldTrim.position.set(0, 0.70, frontZ + 0.005); g.add(goldTrim);
      }

      const divisionPlate = new THREE.Mesh(new THREE.PlaneGeometry(isExec ? 1.58 : 1.22, isExec ? 0.29 : 0.24), new THREE.MeshBasicMaterial({ map: createDeskDivisionPlate(staff.deskDivision) }));
      divisionPlate.position.set(0, 0.53, frontZ + 0.032); g.add(divisionPlate);
      deskPlateRefs[staff.code] = divisionPlate;

      [-legX, legX].forEach((lx) => {
        const sideLeg = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.75, deskD - 0.10), woodMat);
        sideLeg.position.set(lx, 0.375, 0); sideLeg.castShadow = true; g.add(sideLeg);
      });

      const monZ = isExec ? 0.16 : 0.13;
      const monitorStand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.10), new THREE.MeshStandardMaterial({ color: 0x334155 }));
      monitorStand.position.set(0, 0.84, monZ); g.add(monitorStand);

      const monitor = new THREE.Mesh(new THREE.BoxGeometry(isExec ? 0.88 : 0.76, isExec ? 0.50 : 0.44, 0.04), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 }));
      monitor.position.set(0, 1.12, monZ); monitor.castShadow = true; g.add(monitor);

      const screenGlow = new THREE.Mesh(new THREE.PlaneGeometry(isExec ? 0.80 : 0.68, isExec ? 0.42 : 0.36), new THREE.MeshBasicMaterial({ map: createMonitorScreenTexture(staff.screenType) }));
      screenGlow.rotation.y = Math.PI; screenGlow.position.set(0, 1.12, monZ - 0.022); g.add(screenGlow);

      const backPlaceholder = new THREE.Mesh(
        new THREE.PlaneGeometry(isExec ? 0.70 : 0.62, isExec ? 0.35 : 0.31),
        new THREE.MeshBasicMaterial({ map: createDeskBackPlaceholderTexture(staffPacks[staff.code]?.deskBadge || '') })
      );
      backPlaceholder.position.set(0, 1.12, monZ + 0.023); g.add(backPlaceholder);
      deskBackPlaceholderRefs[staff.code] = backPlaceholder;

      const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.15), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 }));
      keyboard.position.set(0, 0.81, -0.14); g.add(keyboard);
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.095, 12), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 }));
      mug.position.set(isExec ? 0.72 : 0.52, 0.85, -0.11); g.add(mug);

      const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(isExec ? 0.58 : 0.52, 0.09, 0.50), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }));
      chairSeat.position.set(0, 0.46, -0.58); chairSeat.castShadow = true; g.add(chairSeat);
      const chairBack = new THREE.Mesh(new THREE.BoxGeometry(isExec ? 0.58 : 0.51, isExec ? 0.70 : 0.60, 0.08), new THREE.MeshStandardMaterial({ color: isExec ? 0x1e3a8a : 0x0f172a, roughness: 0.6 }));
      chairBack.position.set(0, isExec ? 0.84 : 0.79, -0.82); chairBack.castShadow = true; g.add(chairBack);

      const chairMetalMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.35 });
      const chairWheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
      const chairStem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.38, 12), chairMetalMat);
      chairStem.position.set(0, 0.24, -0.58); chairStem.castShadow = true; g.add(chairStem);
      const chairHub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 12), chairMetalMat);
      chairHub.position.set(0, 0.07, -0.58); g.add(chairHub);
      for (let k = 0; k < 5; k++) {
        const ang = (k / 5) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.025, 0.24), chairMetalMat);
        spoke.position.set(Math.sin(ang) * 0.12, 0.06, -0.58 + Math.cos(ang) * 0.12); spoke.rotation.y = ang; spoke.castShadow = true;
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.024, 10), chairWheelMat);
        wheel.rotation.z = Math.PI / 2; wheel.position.set(Math.sin(ang) * 0.23, 0.025, -0.58 + Math.cos(ang) * 0.23);
        g.add(spoke, wheel);
      }

      const sideStand = new THREE.Group();
      sideStand.position.set(isExec ? 1.38 : 1.02, 0, 0.02);
      const standBody = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.62, 0.42), new THREE.MeshStandardMaterial({ color: isExec ? 0x3f2716 : 0xe2e8f0, roughness: 0.55 }));
      standBody.position.y = 0.31; standBody.castShadow = true; standBody.receiveShadow = true;
      const standTop = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.44), woodMat);
      standTop.position.y = 0.64; standTop.castShadow = true;
      sideStand.add(standBody, standTop);

      const accRef = { code: staff.code, beacon: null, extra: null };
      if (staff.code === 'CEC') {
        const trophyCup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.03, 0.14, 12), new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x78350f, emissiveIntensity: 0.25, metalness: 0.7, roughness: 0.25 }));
        trophyCup.position.set(0, 0.78, -0.05);
        const folderBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.16), new THREE.MeshStandardMaterial({ color: 0x1a73e8 }));
        folderBox.position.set(0, 0.75, 0.10);
        sideStand.add(trophyCup, folderBox); accRef.extra = trophyCup;
      } else if (staff.code === 'ADM') {
        const srv = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.22), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 })); srv.position.set(0, 0.78, 0);
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.028, 0.022), new THREE.MeshBasicMaterial({ color: 0x38bdf8 })); led.position.set(0, 0.84, 0.115);
        const led2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.022), new THREE.MeshBasicMaterial({ color: 0x22c55e })); led2.position.set(0, 0.78, 0.115);
        sideStand.add(srv, led, led2); accRef.beacon = led; accRef.extra = led2;
      } else if (staff.code === 'SOS') {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.28, 10), chairMetalMat); pole.position.set(0, 0.80, 0);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.017, 10, 24), new THREE.MeshBasicMaterial({ color: 0xe0f2fe })); ring.position.set(0, 0.98, 0);
        const phone = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 0.015), new THREE.MeshStandardMaterial({ color: 0x0f172a })); phone.position.set(0, 0.98, 0.01);
        sideStand.add(pole, ring, phone); accRef.beacon = ring;
      } else if (staff.code === 'TLS') {
        [0x1a73e8, 0x16a34a, 0xf59e0b].forEach((col, bi) => {
          const book = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.045, 0.26), new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 }));
          book.position.set(0, 0.685 + bi * 0.046, 0.03); book.rotation.y = (bi - 1) * 0.12; sideStand.add(book);
        });
        const lampDot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), new THREE.MeshBasicMaterial({ color: 0x818cf8 }));
        lampDot.position.set(0.12, 0.68, -0.14); sideStand.add(lampDot); accRef.beacon = lampDot;
      } else if (staff.code === 'ANL') {
        const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.025), new THREE.MeshStandardMaterial({ color: 0x1e293b })); tablet.position.set(0, 0.74, 0); tablet.rotation.x = -0.35;
        const chartScr = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.12), new THREE.MeshBasicMaterial({ color: 0x4ade80 })); chartScr.position.set(0, 0.745, 0.015); chartScr.rotation.x = -0.35;
        sideStand.add(tablet, chartScr); accRef.beacon = chartScr;
      } else if (staff.code === 'GBR') {
        const canvasBoard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.025), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); canvasBoard.position.set(0, 0.78, -0.04); canvasBoard.rotation.x = -0.25;
        const paintDot1 = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), new THREE.MeshBasicMaterial({ color: 0xec4899 })); paintDot1.position.set(-0.04, 0.80, -0.02);
        const paintDot2 = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), new THREE.MeshBasicMaterial({ color: 0xeab308 })); paintDot2.position.set(0.04, 0.76, -0.01);
        sideStand.add(canvasBoard, paintDot1, paintDot2); accRef.beacon = paintDot1; accRef.extra = paintDot2;
      } else if (staff.code === 'PRD') {
        const clapper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.03), new THREE.MeshStandardMaterial({ color: 0x0f172a })); clapper.position.set(0, 0.74, -0.06);
        const clapStrip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.035, 0.034), new THREE.MeshBasicMaterial({ color: 0xf8fafc })); clapStrip.position.set(0, 0.82, -0.06); clapStrip.rotation.z = 0.18;
        const spk = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.11), new THREE.MeshStandardMaterial({ color: 0x16a34a })); spk.position.set(0, 0.74, 0.10);
        sideStand.add(clapper, clapStrip, spk); accRef.extra = clapStrip; accRef.beacon = spk;
      } else {
        const crate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.24), new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 })); crate.position.set(0, 0.74, 0);
        const modLed = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.02), new THREE.MeshBasicMaterial({ color: 0xfdba74 })); modLed.position.set(0, 0.78, 0.122);
        sideStand.add(crate, modLed); accRef.beacon = modLed;
      }
      deskAccessoryRefs[staff.code] = accRef;
      g.add(sideStand);
      g.position.set(staff.deskPos.x, 0, staff.deskPos.z);
      scene.add(g);
    }

    let _sharedFabricBump = null;
    function getFabricBumpTexture() {
      if (_sharedFabricBump) return _sharedFabricBump;
      const c = document.createElement('canvas'); c.width = 128; c.height = 128;
      const ctx = c.getContext('2d'); ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, 128, 128);
      for (let y = 0; y < 128; y += 2) for (let x = 0; x < 128; x += 2) {
        const v = ((x + y) % 4 === 0) ? 148 : 108; ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, y, 2, 2);
      }
      _sharedFabricBump = new THREE.CanvasTexture(c);
      _sharedFabricBump.wrapS = THREE.RepeatWrapping; _sharedFabricBump.wrapT = THREE.RepeatWrapping; _sharedFabricBump.repeat.set(6, 6);
      return _sharedFabricBump;
    }

    let _sharedIrisTex = null;
    function getIrisTexture() {
      if (_sharedIrisTex) return _sharedIrisTex;
      const c = document.createElement('canvas'); c.width = 128; c.height = 128;
      const ctx = c.getContext('2d');
      const grad = ctx.createRadialGradient(64, 64, 14, 64, 64, 58);
      grad.addColorStop(0, '#0f172a'); grad.addColorStop(0.32, '#0f172a'); grad.addColorStop(0.38, '#451a03');
      grad.addColorStop(0.75, '#78350f'); grad.addColorStop(0.95, '#1c1917'); grad.addColorStop(1, '#ffffff');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, 128, 128);
      _sharedIrisTex = new THREE.CanvasTexture(c); _sharedIrisTex.encoding = THREE.sRGBEncoding;
      return _sharedIrisTex;
    }

    function createDetailedAvatar(staff) {
      const root = new THREE.Group();
      const fabricBump = getFabricBumpTexture();
      const isFemale = (staff.code === 'SOS' || staff.code === 'TLS' || staff.code === 'ANL');
      const hasBlazer = (staff.code === 'CEC' || staff.code === 'ADM');
      const skinMat = new THREE.MeshPhysicalMaterial({ color: staff.skinColor, roughness: 0.46, clearcoat: 0.12, clearcoatRoughness: 0.65 });
      const shirtMat = new THREE.MeshStandardMaterial({ color: staff.shirtColor, roughness: 0.72, bumpMap: fabricBump, bumpScale: 0.004 });
      const innerShirtMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55, bumpMap: fabricBump, bumpScale: 0.0025 });
      const pantsMat = new THREE.MeshStandardMaterial({ color: staff.pantsColor, roughness: 0.78, bumpMap: fabricBump, bumpScale: 0.004 });
      const hairMat = new THREE.MeshPhysicalMaterial({ color: staff.hairColor, roughness: 0.44, metalness: 0.05, clearcoat: 0.22, clearcoatRoughness: 0.5 });
      const shoeMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.28, clearcoat: 0.4, clearcoatRoughness: 0.25 });

      const activeRing = new THREE.Mesh(
        new THREE.RingGeometry(0.25, 0.32, 32),
        new THREE.MeshBasicMaterial({ color: staff.shirtColor, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
      );
      activeRing.rotation.x = -Math.PI / 2; activeRing.position.y = 0.02; root.add(activeRing);

      const bodyGroup = new THREE.Group(); bodyGroup.position.y = 0.50; root.add(bodyGroup);
      const torsoProfile = isFemale
        ? [new THREE.Vector2(0.135, 0), new THREE.Vector2(0.125, 0.14), new THREE.Vector2(0.148, 0.28), new THREE.Vector2(0.165, 0.42), new THREE.Vector2(0.085, 0.47)]
        : [new THREE.Vector2(0.145, 0), new THREE.Vector2(0.148, 0.14), new THREE.Vector2(0.175, 0.30), new THREE.Vector2(0.192, 0.43), new THREE.Vector2(0.095, 0.47)];
      const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoProfile, 24), shirtMat);
      torso.scale.set(1.1, 1, 0.72); torso.castShadow = true; bodyGroup.add(torso);

      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.095, 0.05, 18), innerShirtMat);
      collar.position.set(0, 0.475, 0.008); bodyGroup.add(collar);

      if (staff.hasTie) {
        const tieMat = new THREE.MeshStandardMaterial({ color: staff.tieColor, roughness: 0.42 });
        const tieKnot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.042, 0.028), tieMat); tieKnot.position.set(0, 0.435, 0.122);
        const tieBody = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.24, 0.018), tieMat); tieBody.position.set(0, 0.295, 0.125);
        bodyGroup.add(tieKnot, tieBody);
      }
      if (hasBlazer) {
        const lapelMat = new THREE.MeshStandardMaterial({ color: staff.code === 'CEC' ? 0x172554 : 0x0284c7, roughness: 0.65 });
        [-1, 1].forEach((side) => {
          const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.25, 0.024), lapelMat);
          lapel.position.set(side * 0.062, 0.34, 0.118); lapel.rotation.z = side * 0.24; bodyGroup.add(lapel);
        });
      }

      const neck = new THREE.Mesh(new THREE.CylinderGeometry(isFemale ? 0.044 : 0.052, isFemale ? 0.052 : 0.062, 0.09, 16), skinMat);
      neck.position.set(0, 0.52, 0.005); bodyGroup.add(neck);

      const headGroup = new THREE.Group(); headGroup.position.y = 0.545; bodyGroup.add(headGroup);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.136, 28, 28), skinMat);
      head.scale.set(0.92, 1.06, 0.96); head.position.y = 0.175; head.castShadow = true; headGroup.add(head);

      const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.102, 22, 22), skinMat);
      jaw.scale.set(isFemale ? 0.82 : 0.90, 0.95, 0.92); jaw.position.set(0, 0.112, 0.026); headGroup.add(jaw);

      const scleraMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 });
      const irisMat = new THREE.MeshBasicMaterial({ map: getIrisTexture() });
      const eyePairGroup = new THREE.Group(); eyePairGroup.position.set(0, 0.178, 0); headGroup.add(eyePairGroup);
      [-0.044, 0.044].forEach((ex) => {
        const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.021, 14, 14), scleraMat);
        sclera.scale.set(1.05, 0.82, 0.55); sclera.position.set(ex, 0, 0.122);
        const iris = new THREE.Mesh(new THREE.CircleGeometry(0.0115, 18), irisMat); iris.position.set(ex, 0, 0.135);
        eyePairGroup.add(sclera, iris);
      });

      const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 12), skinMat); noseTip.position.set(0, 0.142, 0.138); headGroup.add(noseTip);
      const smile = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0055, 10, 18, Math.PI * 0.74), new THREE.MeshStandardMaterial({ color: isFemale ? 0xbe123c : 0x9f1239, roughness: 0.38 }));
      smile.position.set(0, 0.114, 0.126); smile.rotation.z = Math.PI * 1.13; headGroup.add(smile);

      if (staff.hasGlasses) {
        const gMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25 });
        [-0.044, 0.044].forEach((gx) => {
          const rim = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.032, 0.006), gMat); rim.position.set(gx, 0.177, 0.142); headGroup.add(rim);
        });
      }

      const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.146, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
      hairCap.scale.set(0.96, 1.04, 1.01); hairCap.position.set(0, 0.182, -0.014); hairCap.rotation.x = -0.22; headGroup.add(hairCap);

      const badgeSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: createHeadNameBadge(staff.headName), transparent: true, depthTest: false }));
      badgeSprite.scale.set(1.18, 0.24, 1); badgeSprite.position.set(0, 0.62, 0); badgeSprite.visible = labelsVisible;
      headGroup.add(badgeSprite); headBadgeRefs[staff.code] = badgeSprite; allLabels.push(badgeSprite);

      const statusSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: createFloatingStatusIcon(getStaffIcon(staff.code)), transparent: true, depthTest: false }));
      statusSpriteRefs[staff.code] = statusSprite;
      statusSprite.scale.set(0.35, 0.35, 1); statusSprite.position.set(0, 0.94, 0); statusSprite.visible = statusIconsVisible;
      headGroup.add(statusSprite); allStatusSprites.push(statusSprite);

      const bubbleSprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, opacity: 0 }));
      bubbleSprite.scale.set(2.3, 0.58, 1); bubbleSprite.position.set(0, 1.32, 0); bubbleSprite.visible = false;
      headGroup.add(bubbleSprite);

      const armOffset = isFemale ? 0.195 : 0.218;
      function makeArm(x) {
        const sp = new THREE.Group(); sp.position.set(x, 0.425, 0);
        const armR = isFemale ? 0.040 : 0.046;
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(armR, armR * 0.86, 0.21, 14), shirtMat); upper.position.y = -0.105; upper.castShadow = true; sp.add(upper);
        const ep = new THREE.Group(); ep.position.set(0, -0.21, 0); sp.add(ep);
        const fore = new THREE.Mesh(new THREE.CylinderGeometry(armR * 0.84, armR * 0.68, 0.19, 14), shirtMat); fore.position.y = -0.095; fore.castShadow = true; ep.add(fore);
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 14), skinMat); hand.position.y = -0.205; ep.add(hand);
        sp.userData.elbow = ep; return sp;
      }
      function makeLeg(x) {
        const hp = new THREE.Group(); hp.position.set(x, 0.02, 0);
        const legScale = isFemale ? 0.9 : 1.0;
        const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.066 * legScale, 0.054 * legScale, 0.37, 14), pantsMat); thigh.position.y = -0.185; thigh.castShadow = true; hp.add(thigh);
        const kp = new THREE.Group(); kp.position.set(0, -0.37, 0); hp.add(kp);
        const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.052 * legScale, 0.042 * legScale, 0.36, 14), pantsMat); calf.position.y = -0.18; calf.castShadow = true; kp.add(calf);
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.054, 0.16), shoeMat); shoe.position.set(0, -0.375, 0.035); shoe.castShadow = true; kp.add(shoe);
        hp.userData.knee = kp; return hp;
      }

      const leftArm = makeArm(-armOffset), rightArm = makeArm(armOffset);
      const leftLeg = makeLeg(-0.084), rightLeg = makeLeg(0.084);
      bodyGroup.add(leftArm, rightArm, leftLeg, rightLeg);

      const handCup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.075, 12), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 }));
      handCup.position.set(0, -0.21, 0.035); handCup.visible = false; rightArm.userData.elbow.add(handCup);

      const hitBox = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.85, 0.85), new THREE.MeshBasicMaterial({ visible: false }));
      hitBox.position.y = 0.95; root.add(hitBox);

      const glbGroup = new THREE.Group(); glbGroup.visible = false; root.add(glbGroup);
      const glbLabelAnchor = new THREE.Group(); glbLabelAnchor.position.y = 1.78; root.add(glbLabelAnchor);
      scene.add(root);

      const agentObj = {
        staff, root, activeRing, bodyGroup, headGroup, glbGroup, glbLabelAnchor, handCup,
        mixer: null, glbActions: {}, activeAction: null, isGlb: false, glbBaseScale: 1, glbScaleMult: 1,
        eyePairGroup, smile, blinkTimer: 2 + Math.random() * 4, statusSprite, bubbleSprite, bubbleTimer: null,
        leftArm, rightArm, leftLeg, rightLeg, state: 'working', statusText: 'Bekerja di Meja',
        waypoints: [], targetRot: 0, nextState: 'working', walkBlend: 0,
        walkCycle: Math.random() * Math.PI * 2, phase: Math.random() * Math.PI * 2
      };
      hitBox.userData.agent = agentObj; clickableMeshes.push(hitBox);
      return agentObj;
    }

    function sayIn3D(ag, text, durationMs = 3800) {
      if (!ag) return;
      if (ag.bubbleSprite.material.map) ag.bubbleSprite.material.map.dispose();
      ag.bubbleSprite.material.map = createSpeechBubbleTexture(text);
      ag.bubbleSprite.material.opacity = 1; ag.bubbleSprite.visible = true;
      clearTimeout(ag.bubbleTimer);
      ag.bubbleTimer = setTimeout(() => { ag.bubbleSprite.visible = false; }, durationMs / simSpeed);
    }

    const agents = [];
    STAFF_CONFIG.forEach((s) => {
      createWorkstation(s);
      const ag = createDetailedAvatar(s);
      ag.root.position.set(s.deskPos.x, 0, s.deskPos.z - 0.56);
      agents.push(ag);
    });
    applyBoardAndPlaceholderScales();
    allLabels.forEach((s) => (s.visible = labelsVisible));
    allStatusSprites.forEach((s) => (s.visible = statusIconsVisible));

    function applyStaffLabel(staff) {
      const plate = deskPlateRefs[staff.code];
      if (plate) {
        if (plate.material.map) plate.material.map.dispose();
        plate.material.map = createDeskDivisionPlate(staff.deskDivision); plate.material.needsUpdate = true;
      }
      const badge = headBadgeRefs[staff.code];
      if (badge) {
        if (badge.material.map) badge.material.map.dispose();
        badge.material.map = createHeadNameBadge(staff.headName); badge.material.needsUpdate = true;
      }
    }

    function renderStaffTodos(staffCode) {
      const listEl = document.getElementById('staffTodoList'), countEl = document.getElementById('todoCountBadge');
      const items = staffTodos[staffCode] || [];
      countEl.textContent = String(items.length);
      if (items.length === 0) {
        listEl.innerHTML = '<div class="text-[11px] text-slate-400 italic py-1">Belum ada tugas tercatat.</div>';
        return;
      }
      listEl.innerHTML = items.map((item, idx) => `
        <div class="flex items-center justify-between gap-1.5 px-2 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[11px]">
          <button type="button" class="toggle-todo-btn flex items-center gap-1.5 text-left flex-1 ${item.done ? 'line-through text-slate-400' : 'text-slate-800 font-medium'}" data-idx="${idx}">
            <span>${item.done ? '✅' : '⬜'}</span><span>${escapeHtml(item.text)}</span>
          </button>
          <button type="button" class="del-todo-btn text-slate-400 hover:text-rose-600 font-bold px-1" data-idx="${idx}">×</button>
        </div>`).join('');
      listEl.querySelectorAll('.toggle-todo-btn').forEach((btn) => btn.addEventListener('click', () => {
        const i = Number(btn.dataset.idx); staffTodos[staffCode][i].done = !staffTodos[staffCode][i].done;
        saveTodos(); renderStaffTodos(staffCode); playTone(720, 0.06);
      }));
      listEl.querySelectorAll('.del-todo-btn').forEach((btn) => btn.addEventListener('click', () => {
        staffTodos[staffCode].splice(Number(btn.dataset.idx), 1); saveTodos(); renderStaffTodos(staffCode);
      }));
    }

    document.getElementById('staffTodoForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!selectedAgent) return;
      const inp = document.getElementById('staffTodoInput'), txt = inp.value.trim().slice(0, 160);
      if (!txt) return;
      const scode = selectedAgent.staff.code;
      if (!staffTodos[scode]) staffTodos[scode] = [];
      staffTodos[scode].unshift({ text: txt, done: false });
      saveTodos(); renderStaffTodos(scode); inp.value = ''; playTone(600, 0.07);
      sayIn3D(selectedAgent, 'Siap: ' + txt);
      addLog(`Catatan tugas ditambahkan untuk ${selectedAgent.staff.headName}: "${txt}"`);
    });

    function focusOnAgent(ag) {
      if (!selectedAgent) preFocusCam = (camLocked && lockedCamPreset) ? lockedCamPreset : captureCamSnapshot();
      selectedAgent = ag; camAutoFit = false;
      camState.goalTheta = 0.0; camState.goalPhi = 1.12; camState.goalRadius = 7.8;
      camState.goalTarget.set(ag.root.position.x, 1.15, ag.root.position.z + 0.4);
      syncFocusSliders();

      const pack = staffPacks[ag.staff.code] || {};
      const activeUrls = (pack.urls || []).filter((u) => u.active && u.url).length;
      const connLabel = ag.staff.hasWebhook
        ? (pack.active ? `Aktif (${activeUrls} URL siap)` : 'Mati (OFF)')
        : (runtimeConfig.aiApiKey ? `AI: ${(runtimeConfig.aiProvider || 'gemini').toUpperCase()}` : 'API Key belum diisi');

      document.getElementById('focusConnBadge').textContent = connLabel;
      document.getElementById('focusIconBadge').textContent = getStaffIcon(ag.staff.code);
      document.getElementById('focusRoleTitle').textContent = `${ag.staff.headName} — ${ag.staff.deskDivision}`;
      document.getElementById('focusStatusPill').textContent = ag.statusText;
      document.getElementById('focusTaskDesc').textContent = ag.staff.lockedRole;

      const scWrap = document.getElementById('focusShortcutWrap');
      if (pack.shortcutUrl) {
        document.getElementById('focusShortcutLink').href = pack.shortcutUrl;
        document.getElementById('focusShortcutLabel').textContent = pack.shortcutName || 'Buka Pintasan';
        scWrap.classList.remove('hidden');
      } else scWrap.classList.add('hidden');

      expandedCardCode = ag.staff.code;
      renderStaffTodos(ag.staff.code);
      openTopPanel('staffFocusCard');
      playTone(540, 0.07);
    }

    document.getElementById('closeFocusCardBtn').addEventListener('click', () => {
      selectedAgent = null;
      document.getElementById('staffFocusCard').classList.add('hidden');
      if (camLocked && lockedCamPreset) applyCamSnapshot(lockedCamPreset);
      else if (preFocusCam) applyCamSnapshot(preFocusCam);
      preFocusCam = null;
    });
