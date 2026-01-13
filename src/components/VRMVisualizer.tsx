import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VRMLoaderPlugin } from '@pixiv/three-vrm';

export interface VRMVisualizerRef {
    triggerTalkingAnimation: () => void;
    triggerHappyExpression: () => void;
    triggerGesture: (gesture: string) => void;
    setMouthOpen: (value: number) => void; // 0-1
}

const VRMVisualizer = forwardRef<VRMVisualizerRef>((props, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const vrmRef = useRef<any>(null);
    const clockRef = useRef(new THREE.Clock());
    const isTalkingRef = useRef(false);
    const mouthOpenRef = useRef(0); // Controla apertura de boca
    const talkingTimeoutRef = useRef<number | null>(null);
    const activeGestureRef = useRef<string | null>(null);
    const gestureTimeoutRef = useRef<number | null>(null);

    // Estado de la pose actual para el lerp (evita que vrm.update resetee el movimiento)
    const currentPoseRef = useRef({
        leftArm: { x: 0, z: Math.PI / 2.8 },
        rightArm: { x: 0, z: -Math.PI / 2.8 },
        leftForearm: { z: 0.2 },
        rightForearm: { z: -0.2, y: 0 },
        spine: { x: 0 }
    });

    // Exponer métodos al padre
    useImperativeHandle(ref, () => ({
        triggerTalkingAnimation: () => {
            isTalkingRef.current = true;
            if (talkingTimeoutRef.current) clearTimeout(talkingTimeoutRef.current);
            talkingTimeoutRef.current = setTimeout(() => {
                isTalkingRef.current = false;
            }, 3000);
        },
        triggerHappyExpression: () => {
            if (vrmRef.current) {
                vrmRef.current.expressionManager.setValue('happy', 0.8);
                setTimeout(() => {
                    if (vrmRef.current) {
                        vrmRef.current.expressionManager.setValue('happy', 0);
                    }
                }, 2000);
            }
        },
        triggerGesture: (gesture: string) => {
            activeGestureRef.current = gesture;
            if (gestureTimeoutRef.current) clearTimeout(gestureTimeoutRef.current);

            // Los gestos duran 4 segundos
            gestureTimeoutRef.current = setTimeout(() => {
                activeGestureRef.current = null;
            }, 4000);
        },
        setMouthOpen: (value: number) => {
            mouthOpenRef.current = Math.max(0, Math.min(1, value));
        }
    }));

    useEffect(() => {
        if (!containerRef.current) return;

        // Renderer
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.setClearColor(0x000000, 0);
        containerRef.current.appendChild(renderer.domElement);

        // Camera (Retrato centrado)
        const camera = new THREE.PerspectiveCamera(30.0, window.innerWidth / window.innerHeight, 0.1, 20.0);
        camera.position.set(0.0, 1.3, 1.3); // Altura de ojos aprox, distancia intima

        // Scene
        const scene = new THREE.Scene();

        // Light
        const light = new THREE.DirectionalLight(0xffffff, Math.PI);
        light.position.set(1.0, 1.0, 1.0).normalize();
        scene.add(light);

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        scene.add(ambientLight);

        // Loader
        const loader = new GLTFLoader();
        loader.register((parser) => {
            return new VRMLoaderPlugin(parser);
        });

        const loadVRM = (url: string) => {
            loader.load(
                url,
                (gltf) => {
                    const vrm = gltf.userData.vrm;

                    if (vrmRef.current) {
                        scene.remove(vrmRef.current.scene);
                    }

                    vrmRef.current = vrm;
                    scene.add(vrm.scene);

                    // Rotación inicial
                    vrm.scene.rotation.y = Math.PI;

                    // DIAGNÓSTICO: Listar expresiones disponibles
                    console.log('=== EXPRESIONES VRM DISPONIBLES ===');
                    const expressions = Object.keys(vrm.expressionManager.expressions);
                    expressions.forEach(exp => {
                        console.log(`  - ${exp}`);
                    });

                    // Listar bones importantes
                    console.log('=== BONES DISPONIBLES ===');
                    const humanBones = vrm.humanoid.humanBones;
                    Object.keys(humanBones).forEach(bone => {
                        console.log(`  - ${bone}`);
                    });

                    console.log('VRM Loaded:', vrm);
                },
                (progress) => console.log('Loading progress:', (progress.loaded / progress.total) * 100, '%'),
                (error) => console.error('Error loading VRM:', error)
            );
        };

        // URL del modelo del usuario
        loadVRM('/4705834820915235427.vrm');

        // Resize handler
        const handleResize = () => {
            renderer.setSize(window.innerWidth, window.innerHeight);
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
        };
        window.addEventListener('resize', handleResize);

        // Animation Loop
        const animate = () => {
            requestAnimationFrame(animate);
            const deltaTime = clockRef.current.getDelta();

            if (vrmRef.current) {
                const vrm = vrmRef.current;
                vrm.update(deltaTime);
                const time = Date.now() * 0.001;


                const humanBones = vrm.humanoid.humanBones;

                // === ANIMACIONES DE VIDA ===

                // 1. RESPIRACIÓN
                if (humanBones.chest) {
                    const breathCycle = Math.sin(time * 0.8) * 0.03;
                    humanBones.chest.node.rotation.x = breathCycle;
                    humanBones.chest.node.position.y = Math.sin(time * 0.8) * 0.005;
                }

                // 2. MOVIMIENTOS DE CABEZA
                if (humanBones.head) {
                    let headSwayX = Math.sin(time * 0.3) * 0.08;
                    let headSwayY = Math.sin(time * 0.4) * 0.05;

                    // Si está hablando, más movimiento
                    if (isTalkingRef.current) {
                        headSwayX += Math.sin(time * 8) * 0.05; // Más rápido
                        headSwayY += Math.cos(time * 6) * 0.03;
                    }

                    humanBones.head.node.rotation.x = headSwayX;
                    humanBones.head.node.rotation.y = headSwayY;
                }

                // 3. MOVIMIENTOS CORPORALES
                if (humanBones.spine) {
                    const bodyShift = Math.sin(time * 0.2) * 0.02;
                    humanBones.spine.node.rotation.z = bodyShift;
                }

                // 4. GESTOS Y POSTURA (AUTONOMÍA IA - SUAVIZADO LERP CORREGIDO)
                const leftArmNode = vrm.humanoid.getBoneNode('leftUpperArm') || vrm.humanoid.getBoneNode('leftShoulder');
                const rightArmNode = vrm.humanoid.getBoneNode('rightUpperArm') || vrm.humanoid.getBoneNode('rightShoulder');
                const leftForearmNode = vrm.humanoid.getBoneNode('leftLowerArm');
                const rightForearmNode = vrm.humanoid.getBoneNode('rightLowerArm');
                const spineNode = vrm.humanoid.getBoneNode('spine');

                // OBJETIVOS DE MOVIMIENTO (Targets) - Volvemos a la pose relajada por defecto
                let targetLArmZ = Math.PI / 2.8;
                let targetLArmX = 0.1;
                let targetRArmZ = -Math.PI / 2.8;
                let targetRArmX = 0.1;
                let targetLForearmZ = 0.2;
                let targetRForearmZ = -0.2;
                let targetRForearmY = 0;
                let targetSpineX = 0;

                const gesture = activeGestureRef.current;
                const talkWave = Math.sin(time * 5);
                const talkWaveSlow = Math.sin(time * 2);

                if (gesture === 'WAVE' && rightArmNode) {
                    targetRArmZ = -Math.PI / 4;
                    targetRArmX = -Math.PI / 2;
                    targetRForearmY = Math.sin(time * 10) * 0.5;
                } else if (gesture === 'HAPPY' && leftArmNode && rightArmNode) {
                    const jump = Math.abs(Math.sin(time * 10)) * 0.05;
                    vrm.scene.position.y = jump;
                    targetLArmZ = Math.PI / 3 + Math.sin(time * 10) * 0.2;
                    targetRArmZ = -Math.PI / 3 - Math.sin(time * 10) * 0.2;
                } else if (gesture === 'THINK' && rightArmNode) {
                    targetRArmX = -Math.PI / 2.5;
                    targetRArmZ = -Math.PI / 8;
                    targetRForearmZ = -Math.PI / 2;
                } else if (isTalkingRef.current) {
                    targetLArmZ = (Math.PI / 2.8) + (talkWaveSlow * 0.1);
                    targetLArmX = talkWave * 0.1;
                    targetLForearmZ = 0.2 + talkWave * 0.2;
                    targetRArmZ = (-Math.PI / 2.8) - (talkWaveSlow * 0.1);
                    targetRArmX = talkWave * 0.1;
                    targetRForearmZ = -0.2 - talkWave * 0.2;
                    targetSpineX = talkWaveSlow * 0.05;
                } else {
                    if (vrm.scene.position.y !== 0) vrm.scene.position.y = THREE.MathUtils.lerp(vrm.scene.position.y, 0, 0.1);
                }

                // Aplicar LERP al estado persistente (PoseState)
                const lerpFactor = 0.1; // Un poco más rápido para responder
                const pose = currentPoseRef.current;

                pose.leftArm.z = THREE.MathUtils.lerp(pose.leftArm.z, targetLArmZ, lerpFactor);
                pose.leftArm.x = THREE.MathUtils.lerp(pose.leftArm.x, targetLArmX, lerpFactor);
                pose.rightArm.z = THREE.MathUtils.lerp(pose.rightArm.z, targetRArmZ, lerpFactor);
                pose.rightArm.x = THREE.MathUtils.lerp(pose.rightArm.x, targetRArmX, lerpFactor);
                pose.leftForearm.z = THREE.MathUtils.lerp(pose.leftForearm.z, targetLForearmZ, lerpFactor);
                pose.rightForearm.z = THREE.MathUtils.lerp(pose.rightForearm.z, targetRForearmZ, lerpFactor);
                pose.rightForearm.y = THREE.MathUtils.lerp(pose.rightForearm.y, targetRForearmY, lerpFactor);
                pose.spine.x = THREE.MathUtils.lerp(pose.spine.x, targetSpineX, lerpFactor);

                // APLICAR POSE PERSISTENTE AL MODELO
                if (leftArmNode) {
                    leftArmNode.rotation.z = pose.leftArm.z;
                    leftArmNode.rotation.x = pose.leftArm.x;
                }
                if (rightArmNode) {
                    rightArmNode.rotation.z = pose.rightArm.z;
                    rightArmNode.rotation.x = pose.rightArm.x;
                }
                if (leftForearmNode) {
                    leftForearmNode.rotation.z = pose.leftForearm.z;
                }
                if (rightForearmNode) {
                    rightForearmNode.rotation.z = pose.rightForearm.z;
                    rightForearmNode.rotation.y = pose.rightForearm.y;
                }
                if (spineNode) {
                    spineNode.rotation.x = pose.spine.x;
                }

                // 5. EXPRESIONES FACIALES
                const blinkValue = Math.sin(Date.now() * 0.005) * 0.5 + 0.5;
                if (blinkValue > 0.9) {
                    vrm.expressionManager.setValue('blink', 1.0);
                } else {
                    vrm.expressionManager.setValue('blink', 0.0);
                }

                // Sonrisa ocasional (si no está hablando)
                if (!isTalkingRef.current) {
                    const smileChance = Math.sin(time * 0.1) * 0.5 + 0.5;
                    if (smileChance > 0.95 && vrm.expressionManager.expressions.happy) {
                        vrm.expressionManager.setValue('happy', 0.3);
                    } else {
                        vrm.expressionManager.setValue('happy', 0);
                    }
                }

                // LIP-SYNC: Controlar apertura de boca (múltiples métodos)
                const mouthValue = mouthOpenRef.current;

                // Método 1: Expresiones faciales (intentar varias)
                const mouthExpressions = ['aa', 'a', 'mouth', 'mouthOpen', 'vowelAA'];
                let expressionUsed = false;
                for (const exp of mouthExpressions) {
                    if (vrm.expressionManager.expressions[exp]) {
                        vrm.expressionManager.setValue(exp, mouthValue);
                        expressionUsed = true;
                        break;
                    }
                }

                // Método 2: Jaw bone rotation (fallback si no hay expresiones)
                if (!expressionUsed && humanBones.jaw) {
                    // Rotar la mandíbula para abrir la boca
                    humanBones.jaw.node.rotation.x = mouthValue * 0.3; // 0.3 radianes máximo
                }
            }

            renderer.render(scene, camera);
        };
        animate();

        return () => {
            window.removeEventListener('resize', handleResize);
            renderer.dispose();
            if (containerRef.current) {
                containerRef.current.removeChild(renderer.domElement);
            }
        };
    }, []);

    return <div ref={containerRef} style={{ width: '100%', height: '100vh', position: 'absolute', top: 0, left: 0, zIndex: 1 }} />;
});

VRMVisualizer.displayName = 'VRMVisualizer';

export default VRMVisualizer;
