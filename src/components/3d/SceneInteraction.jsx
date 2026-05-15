import { useEffect, useRef } from 'react';
import { useScene } from 'react-babylonjs';
import { GizmoManager } from '@babylonjs/core/Gizmos/gizmoManager';
import { PointerEventTypes } from '@babylonjs/core/Events/pointerEvents';
import { useEnvironment3D } from '../../context/Environment3DContext';

export default function SceneInteraction() {
  const scene = useScene();
  const { toolMode, setSelectedModuleId, setSelectedPieceId } = useEnvironment3D();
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

          // Encontrar o PAI do móvel (Grupo) e a PEÇA específica
          let targetNode = mesh;
          let moduleId = null;
          let pieceId = null;

          // Se clicamos em algo com nome de peça
          if (mesh.name && mesh.name.startsWith('piece-')) {
            pieceId = mesh.name.replace('piece-', '');
          } else if (mesh.name && mesh.name.startsWith('mesh-')) {
            pieceId = mesh.name.replace('mesh-', '');
          }

          // Descobrir a qual módulo pertence
          let current = mesh;
          while (current) {
            if (current.name && current.name.startsWith('module-')) {
              moduleId = current.name.replace('module-', '');
              break;
            }
            current = current.parent;
          }

          // Se for uma peça técnica do cenário (cama, sofá), etc.
          let root = mesh;
          while (root.parent && (
            root.parent.name.includes('Group') || 
            root.parent.name.startsWith('module-') ||
            root.parent.name.startsWith('transform-') ||
            root.parent.name.includes('fixtures')
          )) {
            root = root.parent;
          }

          // Atachar Gizmo ao Node específico para permitir alterações individuais
          // O gizmo agora segue a peça clicada, permitindo mover/escalar partes separadas.
          const gizmoTarget = mesh; 
          
          if (gm.gizmos.boundingBoxGizmo) gm.gizmos.boundingBoxGizmo.attachedNode = gizmoTarget;
          if (gm.gizmos.positionGizmo)    gm.gizmos.positionGizmo.attachedNode = gizmoTarget;
          if (gm.gizmos.scaleGizmo)       gm.gizmos.scaleGizmo.attachedNode = gizmoTarget;
          if (gm.gizmos.rotationGizmo)    gm.gizmos.rotationGizmo.attachedNode = gizmoTarget;

          // Atualizar Contexto Global
          setSelectedModuleId(moduleId);
          setSelectedPieceId(pieceId);
          
          console.log(`SCENE_DEBUG: Selecionado e Gizmo atachado em: ${mesh.name} (Módulo ${moduleId})`);
        } else {
          // Clicou no vazio, limpa seleção
          gm.attachToMesh(null);
          setSelectedModuleId(null);
          setSelectedPieceId(null);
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
