// Three.js 씬 초기화
const scene = new THREE.Scene();

// 카메라 설정 (FOV, Aspect Ratio, Near, Far)
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

// 렌더러 설정
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

// 리사이즈 이벤트 처리
window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
});

// 조명 (태양광 역할의 PointLight, 전체적인 은은한 빛의 AmbientLight)
const ambientLight = new THREE.AmbientLight(0x333333); // 어두운 회색 빛
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xffffff, 2, 300); // 위치 (0,0,0) 즉 태양 위치
scene.add(pointLight);

// 배경 별 생성 (Points)
function createStars() {
    const starGeometry = new THREE.BufferGeometry();
    const starMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.5,
        transparent: true,
        opacity: 0.8
    });

    const starVertices = [];
    for (let i = 0; i < 1000; i++) {
        const x = (Math.random() - 0.5) * 500;
        const y = (Math.random() - 0.5) * 500;
        const z = (Math.random() - 0.5) * 500;
        starVertices.push(x, y, z);
    }
    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);
}
createStars();

// ---------------- 천체(행성) 설정 ----------------
const planetsData = [
    { name: 'Sun', radius: 10, distance: 0, speed: 0, color: 0xffcc00, isSun: true },
    { name: 'Mercury', radius: 1, distance: 20, speed: 0.02, color: 0xaaaaaa },
    { name: 'Venus', radius: 2, distance: 30, speed: 0.015, color: 0xeebb77 },
    { name: 'Earth', radius: 2.2, distance: 45, speed: 0.01, color: 0x4488ff },
    { name: 'Mars', radius: 1.5, distance: 60, speed: 0.008, color: 0xdd4422 },
    { name: 'Jupiter', radius: 6, distance: 90, speed: 0.004, color: 0xccaa88 }
];

const planets = [];

// 행성 메쉬 생성 함수
planetsData.forEach(data => {
    // 기본 구형 지오메트리
    const geometry = new THREE.SphereGeometry(data.radius, 32, 32);
    
    // 태양은 빛을 내므로 MeshBasicMaterial 사용, 나머지는 빛을 받는 MeshStandardMaterial
    let material;
    if (data.isSun) {
        material = new THREE.MeshBasicMaterial({ color: data.color });
    } else {
        material = new THREE.MeshStandardMaterial({ 
            color: data.color, 
            roughness: 0.7, 
            metalness: 0.1 
        });
    }

    const mesh = new THREE.Mesh(geometry, material);
    
    // 태양에 코로나(불꽃/후광) 추가
    if (data.isSun) {
        // 첫 번째 코로나 층 (주황색, 밝음)
        const coronaGeometry1 = new THREE.SphereGeometry(data.radius * 1.2, 32, 32);
        const coronaMaterial1 = new THREE.MeshBasicMaterial({
            color: 0xff5500,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending,
            side: THREE.BackSide
        });
        const coronaMesh1 = new THREE.Mesh(coronaGeometry1, coronaMaterial1);
        mesh.add(coronaMesh1);

        // 두 번째 코로나 층 (붉은색, 더 넓고 연함)
        const coronaGeometry2 = new THREE.SphereGeometry(data.radius * 1.5, 32, 32);
        const coronaMaterial2 = new THREE.MeshBasicMaterial({
            color: 0xff1100,
            transparent: true,
            opacity: 0.3,
            blending: THREE.AdditiveBlending,
            side: THREE.BackSide
        });
        const coronaMesh2 = new THREE.Mesh(coronaGeometry2, coronaMaterial2);
        mesh.add(coronaMesh2);
    }
    
    // 궤도 라인 그리기
    if (data.distance > 0) {
        const orbitGeometry = new THREE.RingGeometry(data.distance - 0.1, data.distance + 0.1, 64);
        const orbitMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, side: THREE.DoubleSide });
        const orbitMesh = new THREE.Mesh(orbitGeometry, orbitMaterial);
        orbitMesh.rotation.x = Math.PI / 2; // XZ 평면으로 눕힘
        scene.add(orbitMesh);
    }

    scene.add(mesh);
    planets.push({
        mesh: mesh,
        distance: data.distance,
        speed: data.speed,
        angle: Math.random() * Math.PI * 2 // 랜덤 초기 위치
    });
});

// ---------------- 비행기(우주선) 설정 ----------------
const spaceshipGroup = new THREE.Group();

// 우주선 몸체 (원뿔)
const bodyGeometry = new THREE.ConeGeometry(1, 4, 8);
const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x00ffff, metalness: 0.8, roughness: 0.2 });
const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
bodyMesh.rotation.x = Math.PI / 2; // 앞을 바라보게 눕힘
spaceshipGroup.add(bodyMesh);

// 초기 우주선 위치
spaceshipGroup.position.set(0, 10, 120); 
scene.add(spaceshipGroup);

// 비행기 컨트롤 상태
const keys = {
    ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false,
    w: false, a: false, s: false, d: false
};

window.addEventListener('keydown', (e) => {
    if (keys.hasOwnProperty(e.key)) keys[e.key] = true;
});
window.addEventListener('keyup', (e) => {
    if (keys.hasOwnProperty(e.key)) keys[e.key] = false;
});

// 우주 미아 구조(Home) 버튼 로직
const homeButton = document.getElementById('home-button');
if (homeButton) {
    homeButton.addEventListener('click', () => {
        // 우주선의 위치, 회전, 속도를 초기 상태로 되돌림
        spaceshipGroup.position.set(0, 10, 120);
        spaceshipGroup.rotation.set(0, 0, 0);
        speed = 0;
    });
}

// 비행기 물리량
let speed = 0;
const maxSpeed = 1.0;
const acceleration = 0.02;
const friction = 0.98;
let rotationSpeed = 0.03;

// ---------------- 애니메이션 루프 ----------------
function animate() {
    requestAnimationFrame(animate);

    // 1. 행성 공전 업데이트
    planets.forEach(p => {
        if (p.distance > 0) { // 태양이 아닌 경우
            p.angle += p.speed;
            p.mesh.position.x = Math.cos(p.angle) * p.distance;
            p.mesh.position.z = Math.sin(p.angle) * p.distance;
            
            // 행성 자전 효과
            p.mesh.rotation.y += 0.01;
        }
    });

    // 2. 비행기 컨트롤 업데이트
    // Yaw (좌우 회전, Y축)
    if (keys.a) spaceshipGroup.rotation.y += rotationSpeed;
    if (keys.d) spaceshipGroup.rotation.y -= rotationSpeed;

    // Pitch (상하 회전, X축)
    if (keys.ArrowUp) spaceshipGroup.rotation.x -= rotationSpeed;
    if (keys.ArrowDown) spaceshipGroup.rotation.x += rotationSpeed;

    // Roll (기울기, Z축)
    if (keys.ArrowLeft) spaceshipGroup.rotation.z += rotationSpeed;
    if (keys.ArrowRight) spaceshipGroup.rotation.z -= rotationSpeed;

    // 가속도
    if (keys.w) speed += acceleration;
    if (keys.s) speed -= acceleration;

    // 속도 제한 및 마찰
    speed = Math.max(-maxSpeed/2, Math.min(maxSpeed, speed));
    speed *= friction;

    // 전진 (우주선이 바라보는 방향 즉 z축 음수 방향으로 이동)
    // 회전된 각도(rotation.y)를 기준으로 이동 벡터 계산
    const dir = new THREE.Vector3(0, 0, -1).applyEuler(spaceshipGroup.rotation);
    spaceshipGroup.position.addScaledVector(dir, speed);

    // 3. 3인칭 카메라 추적 로직 (우주선 바로 뒤 위에서 바라봄)
    // 우주선의 현재 위치와 회전을 기준으로 카메라 오프셋 설정
    const cameraOffset = new THREE.Vector3(0, 5, 15); // 위로 5, 뒤로 15
    cameraOffset.applyEuler(spaceshipGroup.rotation);
    
    const targetCameraPos = spaceshipGroup.position.clone().add(cameraOffset);
    
    // 카메라가 부드럽게 따라가도록 lerp(보간) 적용
    camera.position.lerp(targetCameraPos, 0.1);
    
    // 카메라는 항상 우주선을 바라봄
    camera.lookAt(spaceshipGroup.position);

    // 렌더링
    renderer.render(scene, camera);
}

animate();
