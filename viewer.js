const viewer = (() => {
  const modal = document.getElementById('model-view');
  let current, library;

  function script(src) {
    return new Promise((resolve,reject)=>{
      const tag = document.createElement('script');
      tag.src = src;
      tag.onload = () => { resolve(); tag.remove(); };
      tag.onerror = () => { reject(new Error('Cannot load '+src)); tag.remove(); };
      document.head.append(tag);
    });
  }

  async function modelData(path) {
    const response = await fetch(path);
    if(!response.ok) throw new Error('Cannot load '+path);
    return response.arrayBuffer();
  }

  function clear() {
    if(modal.open) modal.close();
    if(!current) return;
    current.dispose?.();
    current.stage.remove();
    current = null;
  }

  function expand() {
    modal.append(current.stage);
    modal.showModal();
  }
  modal.querySelector('.close').onclick = ()=>modal.close();
  modal.onclick = e=>{ if(e.target===modal) modal.close(); };
  modal.onclose = ()=>{
    if(!current || modal.open || !modal.contains(current.stage)) return;
    if(!current.home) return clear();
    current.home.prepend(current.stage);
    current.stage.querySelector('.expand').focus({preventScroll:true});
  };

  async function mount(model,stageElement) {
    const session = current = {stage:stageElement,home:stageElement.parentElement};
    stageElement.querySelector('.expand').onclick = expand;
    try {
      library ??= script('vendor/three.min.js');
      const [, ...bytes] = await Promise.all([library, ...model.parts.map(part=>modelData(url(model,part.file)))]);
      if(current !== session) return;
      draw(session,model,bytes);
    } catch(error) {
      if(current !== session) return;
      console.warn(error);
      session.dispose?.();
      session.dispose = null;
      stageElement.insertAdjacentHTML('beforeend','<small>3D preview unavailable</small>');
    }
  }

  function draw(session,model,bytes) {
    const host = session.stage;
    const loader = new Three.STLLoader();
    const geometries = bytes.map(data=>loader.parse(data));
    const geometry = geometries[0];
    const view = model.view || {};
    geometry.computeBoundingSphere();
    const radius = view.radius ?? geometry.boundingSphere.radius;
    const center = view.center ? new Three.Vector3(...view.center) : geometry.boundingSphere.center.clone();
    const renderer = new Three.WebGLRenderer({alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    const canvas = renderer.domElement;
    canvas.tabIndex = 0;
    canvas.setAttribute('aria-label',model.title+' in 3D. Drag to rotate, shift-drag to pan, scroll to zoom. Arrow keys pan. Home resets.');
    const scene = new Three.Scene();
    const camera = new Three.PerspectiveCamera(40,1,0.02,50);
    camera.position.z = 3.8;
    scene.add(camera);
    const material = new Three.MeshStandardMaterial({color:view.color ?? 0xff6315,roughness:0.56});
    const mesh = new Three.Mesh(geometry,material);
    mesh.scale.setScalar(1/radius);
    if(view.rotation) mesh.rotation.set(...view.rotation);
    else {
      mesh.rotation.set(-0.83,0,0.19);
      mesh.rotateOnWorldAxis(new Three.Vector3(0,0,1),0.44);
    }

    // Keep all pieces in the same millimetre coordinate system.
    const pieces = geometries.map((shape,i)=>{
      const part = model.parts[i];
      if(part.rotateY) shape.rotateY(part.rotateY);
      if(part.position) shape.translate(...part.position);
      const piece = i===0 ? mesh : new Three.Mesh(shape,material);
      if(i) mesh.add(piece);
      piece.castShadow = piece.receiveShadow = true;
      return piece;
    });
    const slide = document.createElement('button');
    slide.className = 'slide-part';
    const travel = model.parts.map(part=>new Three.Vector3(...(part.slide || [0,0,0])));
    const closedCenter = geometry.boundingSphere.center.clone();
    let opened = true;
    function positionParts(open) {
      opened = open;
      const pivot = open ? center : closedCenter;
      mesh.position.copy(pivot).multiplyScalar(-1/radius).applyQuaternion(mesh.quaternion);
      pieces.slice(1).forEach((piece,i)=>piece.position.copy(travel[i+1]).multiplyScalar(open ? 1 : 0));
      slide.textContent = open ? 'Close lid' : 'Open lid';
    }
    positionParts(true);
    if(model.parts.some(part=>part.slide)) {
      slide.onclick = ()=>{ positionParts(!opened); render(); };
      host.append(slide);
    }
    scene.add(mesh);
    // Studio lights stay relative to the camera as the part turns.
    scene.add(new Three.AmbientLight(0xffffff,0.48));
    function light(x,y,z,intensity) {
      const lamp = new Three.DirectionalLight(0xffffff,intensity);
      lamp.position.set(x,y,z);
      camera.add(lamp,lamp.target);
      lamp.target.position.z = -3.8;
      return lamp;
    }
    const key = light(-4,6,1,1.2);
    const softbox = new Three.PointLight(0xfff0e6,10);
    softbox.position.set(0.65,1.65,-2.2);
    camera.add(softbox);
    light(3,2,-6,1.2);
    light(4,-2,-2,0.65);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = Three.PCFSoftShadowMap;
    key.castShadow = true;
    Object.assign(key.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:0.1,far:30});
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.mapSize.set(1024,1024);
    key.shadow.normalBias = 0.004;

    const controls = new Three.OrbitControls(camera,canvas);
    controls.minDistance = 1.2;
    controls.maxDistance = 10;
    controls.maxTargetRadius = 1.4;
    controls.listenToKeyEvents(canvas);
    controls.saveState();
    const reset = document.createElement('button');
    reset.className = 'reset';
    reset.title = 'Reset view';
    reset.setAttribute('aria-label',reset.title);
    reset.innerHTML = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/></svg>';
    reset.onclick = canvas.ondblclick = ()=>{ positionParts(true); controls.reset(); };
    canvas.onkeydown = e=>{if(e.key==='Home'){e.preventDefault();reset.click()}};
    const hint = document.createElement('small');
    hint.textContent = matchMedia('(pointer:coarse)').matches
      ? 'Two fingers to pan or zoom'
      : 'Drag to rotate · Shift + drag to pan · Scroll to zoom';
    host.prepend(canvas);
    host.append(reset,hint);

    const origin = new Three.Vector3();
    const axes = [new Three.Vector3(1,0,0),new Three.Vector3(0,1,0),new Three.Vector3(0,0,1)];
    const labels = host.querySelectorAll('.axis text');
    const direction = new Three.Vector3();
    function updateAxes() {
      const path = axes.map((v,i)=>{
        direction.copy(v).applyQuaternion(mesh.quaternion).transformDirection(camera.matrixWorldInverse);
        const label = labels[2-i];
        label.setAttribute('x',30+25*direction.x);
        label.setAttribute('y',28-24*direction.y);
        return 'M30 28l'+19*direction.x+' '+(-19*direction.y);
      });
      host.querySelector('.axis path').setAttribute('d',path.join(''));
    }
    function render() {
      renderer.render(scene,camera);
      updateAxes();
      origin.set(0,0,0).project(camera);
      host.style.setProperty('--pan-x',origin.x*host.clientWidth/2+'px');
      host.style.setProperty('--pan-y',-origin.y*host.clientHeight/2+'px');
      host.style.setProperty('--scale',3.8/controls.getDistance());
    }
    function resize() {
      const w = host.clientWidth, h = host.clientHeight;
      if(!w || !h) return;
      renderer.setSize(w,h,false);
      camera.aspect = w/h;
      camera.fov = 2*Math.atan(Math.tan(Math.PI/9)/Math.min(1,camera.aspect))*180/Math.PI;
      camera.updateProjectionMatrix();
      render();
      host.classList.add('ready');
    }
    controls.addEventListener('change',render);
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    session.dispose = ()=>{
      observer.disconnect();
      controls.dispose();
      key.shadow.dispose();
      geometries.forEach(shape=>shape.dispose());
      slide.remove();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      reset.remove();
      hint.remove();
      host.classList.remove('ready');
    };
    resize();
  }
  function open(model) {
    const template = document.createElement('template');
    template.innerHTML = stage(model,true);
    const element = template.content.firstElementChild;
    mount(model,element);
    expand();
  }
  return {mount,open,clear};
})();
