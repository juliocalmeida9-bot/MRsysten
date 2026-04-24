import { useEffect, useRef } from 'react';
import { useScene } from 'react-babylonjs';
import { GizmoManager } from '@babylonjs/core/Gizmos/gizmoManager';
import { PointerEventTypes } from '@babylonjs/core/Events/pointerEvents';
import { useEnvironment3D } from '../../context/Environment3DContext';

export default function SceneInteraction() {
  const scene = useScene();
  const { toolMode, setSelectedModuleId } = useEnvironment3D();
  const gmRef = useRef(null);

  useEffect(() => {
    if (!scene) return;
    console.log("SCENE_DEBUG: Inicializando Motor Interativo...");

    const gm = new GizmoManager(scene);
    // Desativamos o automático para rodar o manual
    gm.usePointerToAttachGizmos = false; 

    // Configuração da Caixa de Contorno
    if (gm.gizmos.boundingBoxGizmo) {
      gm.gizmos.boundingBoxGizmo.fixedDragMeshScreenSize = true;
      gm.gizmos.boundingBoxGizmo.includeChildBoundingBoxes = true;
    }

    // LISTENER DE EVENTOS MANUAL (Mais confiável)
    const pointerObserver = scene.onPointerObservable.add((pointerInfo) => {
      // Quando o usuário CLICA (Down)
      if (pointerInfo.type === PointerEventTypes.POINTERDOWN) {
        const pickInfo = pointerInfo.pickInfo;
        
        if (pickInfo.hit && pickInfo.pickedMesh) {
          let mesh = pickInfo.pickedMesh;
          
          // Ignorar se clicar no chão ou paredes
          const ignore = ['floor', 'ceiling', 'backWall', 'leftWall', 'rightWall'].includes(mesh.name);
          if (ignore) {
            gm.attachToMesh(null);
            setSelectedModuleId(null);
            return;
          }

          console.log("SCENE_DEBUG: Clique detectado em:", mesh.name);

          // Encontrar o PAI do móvel (Grupo)
          let root = mesh;
          while (root.parent && (
            root.parent.name.includes('Group') || 
            root.parent.name.startsWith('module-') ||
            root.parent.name.includes('fixtures')
          )) {
            root = root.parent;
          }

          // Atachar Gizmo Manualmente
          if (gm.gizmos.boundingBoxGizmo) gm.gizmos.boundingBoxGizmo.attachedNode = root;
          if (gm.gizmos.positionGizmo) gm.gizmos.positionGizmo.attachedNode = root;
          if (gm.gizmos.scaleGizmo) gm.gizmos.scaleGizmo.attachedNode = root;
          if (gm.gizmos.rotationGizmo) gm.gizmos.rotationGizmo.attachedNode = root;

          if (root.name && root.name.startsWith('module-')) {
            setSelectedModuleId(root.name.replace('module-', ''));
          }
        } else {
          // Clicou no vazio, limpa seleção
          gm.attachToMesh(null);
          setSelectedModuleId(null);
        }
      }
    });

    gmRef.current = gm;
    return () => {
      scene.onPointerObservable.remove(pointerObserver);
      gm.dispose();
    };
  }, [scene]);

  useEffect(() => {
    const gm = gmRef.current;
    if (!gm) return;

    // Reset geral
    gm.positionGizmoEnabled = false;
    gm.rotationGizmoEnabled = false;
    gm.scaleGizmoEnabled = false;
    gm.boundingBoxGizmoEnabled = false;

    // Ativa baseada na ferramenta
    if (toolMode === 'move' || toolMode === 'scale' || toolMode === 'select') {
      gm.boundingBoxGizmoEnabled = true;
    }
    
    if (toolMode === 'move')   gm.positionGizmoEnabled = true;
    if (toolMode === 'scale')  gm.scaleGizmoEnabled = true;
    if (toolMode === 'rotate') gm.rotationGizmoEnabled = true;

  }, [toolMode]);

  return null;
}
