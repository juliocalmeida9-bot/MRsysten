/**
 * Demo Scene Data - Funcional Carpentry Detail
 * Integrated with Clothes, Folded Items and Advanced Internals.
 */

export const demoSceneData = {
  room: {
    name: "Quarto Design - Marcenaria Funcional",
    width: 4200,
    depth: 5200,
    height: 2700,
    floor_color: "#e2d1c3", 
    wall_color: "#f5f5f7",  
    ceiling_color: "#ffffff",
    window: { wall: "left", x: 1800, y: 1000, width: 1400, height: 1200 },
    door: { wall: "top", x: 600, y: 0, width: 900, height: 2100 }
  },
  modules: [
    // --- GUARDA-ROUPA L-SHAPE (Lado Direito) ---
    {
      id: "wardrobe_advanced",
      name: "Roupeiro L Premium",
      position: { x: 2100, y: 0, z: 5200 }, 
      rotation: { x: 0, y: 180, z: 0 },
      parts: [
        // 1. EXTERIOR / ENVOLTÓRIO (Mocca) - Marcado como 'shell' para facilitar o Raio-X
        { id: "gr_frame", name: "Envoltório Mocca", geometry: [3200, 2600, 650], position: { x: 0, y: 1300, z: 325 }, color: "#8b7d72", material_type: "mdf", is_shell: true },
        
        // 2. CAIXARIA BRANCA INTERNA
        { id: "gr_box_l", name: "Caixa Esq", geometry: [1000, 2500, 600], position: { x: -1050, y: 1250, z: 300 }, color: "#ffffff", material_type: "mdf" },
        { id: "gr_box_m", name: "Caixa Meio", geometry: [1000, 2500, 600], position: { x: 0, y: 1250, z: 300 }, color: "#ffffff", material_type: "mdf" },
        { id: "gr_box_r", name: "Caixa Dir", geometry: [1000, 2500, 600], position: { x: 1050, y: 1250, z: 300 }, color: "#ffffff", material_type: "mdf" },

        // --- MÓDULO 1 (ESQUERDA): Maleiro, Cabideiro, Gaveteiro ---
        { id: "m1_maleiro", name: "M1 Maleiro", geometry: [1000, 20, 600], position: { x: -1050, y: 2100, z: 300 }, color: "#ffffff" },
        { id: "m1_rod", name: "M1 Cabideiro", geometry: [980, 20, 0], position: { x: -1050, y: 1950, z: 300 }, material_type: "metal" },
        
        // --- ROUPAS PENDURADAS M1 ---
        { id: "m1_cloth_1", name: "Camisa Pendurada", geometry: [400, 800, 20], position: { x: -1250, y: 1550, z: 300 }, color: "#e2e8f0", material_type: "fabric" },
        { id: "m1_cloth_2", name: "Camisa Pendurada", geometry: [400, 800, 20], position: { x: -1050, y: 1550, z: 300 }, color: "#64748b", material_type: "fabric" },
        { id: "m1_cloth_3", name: "Camisa Pendurada", geometry: [400, 800, 20], position: { x: -850, y: 1550, z: 300 }, color: "#475569", material_type: "fabric" },

        { id: "m1_base_gav", name: "Base Gaveteiro", geometry: [1000, 20, 600], position: { x: -1050, y: 800, z: 300 }, color: "#ffffff" },
        // Visual drawers (static inside for now)
        { id: "m1_g1", name: "Gaveta 1", geometry: [950, 150, 500], position: { x: -1050, y: 700, z: 300 }, color: "#ffffff" },
        { id: "m1_g2", name: "Gaveta 2", geometry: [950, 150, 500], position: { x: -1050, y: 540, z: 300 }, color: "#ffffff" },

        // --- MÓDULO 2 (MEIO): Maleiro, Divisória Central, Nichos, Calceiro, Vestidos ---
        { id: "m2_maleiro", name: "M2 Maleiro", geometry: [1000, 20, 600], position: { x: 0, y: 2100, z: 300 }, color: "#ffffff" },
        { id: "m2_divider", name: "Divisória Central M2", geometry: [20, 2100, 600], position: { x: 0, y: 1050, z: 300 }, color: "#ffffff" },
        
        // Meio Esquerda: Nichos e Calceiro
        { id: "m2_n1", name: "Nicho 1", geometry: [480, 20, 600], position: { x: -250, y: 1800, z: 300 }, color: "#ffffff" },
        // Roupas dobradas no nicho
        { id: "shirt_pile_1", name: "Pilha de Camisetas", geometry: [350, 120, 450], position: { x: -250, y: 1870, z: 300 }, color: "#ffffff", material_type: "fabric" },
        
        { id: "m2_n2", name: "Nicho 2", geometry: [480, 20, 600], position: { x: -250, y: 1500, z: 300 }, color: "#ffffff" },
        { id: "shirt_pile_2", name: "Pilha de Roupas", geometry: [350, 150, 450], position: { x: -250, y: 1580, z: 300 }, color: "#cbd5e1", material_type: "fabric" },

        { id: "m2_n3", name: "Nicho 3", geometry: [480, 20, 600], position: { x: -250, y: 1200, z: 300 }, color: "#ffffff" },
        { id: "m2_rod_pants", name: "Calceiro", geometry: [480, 20, 0], position: { x: -250, y: 900, z: 300 }, material_type: "metal" },
        // Calças no calceiro
        { id: "pants_1", name: "Calça Jeans", geometry: [400, 20, 500], position: { x: -250, y: 880, z: 300 }, color: "#1e3a8a", material_type: "fabric" },
        { id: "pants_2", name: "Calça Sarja", geometry: [400, 20, 500], position: { x: -280, y: 870, z: 300 }, color: "#b45309", material_type: "fabric" },

        // Meio Direita: Vestidos Longos
        { id: "m2_rod_long", name: "Cabideiro Vestidos", geometry: [480, 20, 0], position: { x: 250, y: 1950, z: 300 }, material_type: "metal" },
        { id: "dress_1", name: "Vestido Longo", geometry: [100, 1500, 400], position: { x: 300, y: 1200, z: 320 }, color: "#be185d", material_type: "fabric" },
        { id: "dress_2", name: "Vestido Gala", geometry: [100, 1600, 400], position: { x: 150, y: 1150, z: 320 }, color: "#111827", material_type: "fabric" },

        // --- MÓDULO 3 (DIREITA): Maleiro, Cabideiro, Gaveteiro ---
        { id: "m3_maleiro", name: "M3 Maleiro", geometry: [1000, 20, 600], position: { x: 1050, y: 2100, z: 300 }, color: "#ffffff" },
        { id: "m3_rod", name: "M3 Cabideiro", geometry: [980, 20, 0], position: { x: 1050, y: 1950, z: 300 }, material_type: "metal" },
        // Mais roupas penduradas
        { id: "m3_cloth_1", name: "Jaqueta", geometry: [500, 900, 50], position: { x: 1050, y: 1500, z: 300 }, color: "#8b7d72", material_type: "fabric" },

        { id: "m3_base_gav", name: "Base Gaveteiro Dir", geometry: [1000, 20, 600], position: { x: 1050, y: 800, z: 300 }, color: "#ffffff" },

        // --- PORTAS (Marcadas como 'door' para o Raio-X) ---
        { 
          id: "gr_door_L", name: "Porta Mocca Esq", is_door: true,
          geometry: [1050, 2450, 20], position: { x: -1050, y: 1250, z: 660 }, 
          color: "#8b7d72", material_type: "mdf",
          interactive: "sliding_door", slide_axis: "x", slide_amount: 1000,
          accessories: [
            { id: "h1", name: "Puxador Perfil", geometry: [20, 1200, 20], position: { x: 500, y: 0, z: 15 }, color: "#333333" }
          ]
        },
        { 
          id: "gr_door_M", name: "Porta Espelho Meio", is_door: true,
          geometry: [1050, 2450, 5], position: { x: 0, y: 1250, z: 675 }, 
          color: "#c0c0c0", material_type: "mirror",
          interactive: "sliding_door", slide_axis: "x", slide_amount: -1000,
          accessories: [
            { id: "h2", name: "Puxador Perfil", geometry: [20, 1200, 20], position: { x: -500, y: 0, z: 15 }, color: "#333333" }
          ]
        },
        { 
          id: "gr_door_R", name: "Porta Mocca Dir", is_door: true,
          geometry: [1050, 2450, 20], position: { x: 1050, y: 1250, z: 660 }, 
          color: "#8b7d72", material_type: "mdf",
          interactive: "sliding_door", slide_axis: "x", slide_amount: -1000,
          accessories: [
            { id: "h3", name: "Puxador Perfil", geometry: [20, 1200, 20], position: { x: -500, y: 0, z: 15 }, color: "#333333" }
          ]
        }
      ]
    },
    // --- L-SHAPE SAPATEIRA ---
    {
      id: "shoe_rack_L",
      name: "Sapateira L",
      position: { x: 3800, y: 0, z: 4100 }, 
      rotation: { x: 0, y: -90, z: 0 },
      parts: [
        { id: "sr_frame", name: "Envoltório Sapateira", is_shell: true, geometry: [1100, 2600, 550], position: { x: 0, y: 1300, z: 275 }, color: "#8b7d72", material_type: "mdf" },
        { id: "sr_box", name: "Caixa Sapateira", geometry: [1000, 2500, 500], position: { x: 0, y: 1250, z: 250 }, color: "#ffffff", material_type: "mdf" },
        // Shelves 
        { id: "sh_1", name: "Prat. Sapato 1", geometry: [980, 20, 480], position: { x: 0, y: 2200, z: 250 }, color: "#ffffff" },
        { id: "sh_2", name: "Prat. Sapato 2", geometry: [980, 20, 480], position: { x: 0, y: 1950, z: 250 }, color: "#ffffff" },
        { id: "sh_3", name: "Prat. Sapato 3", geometry: [980, 20, 480], position: { x: 0, y: 1700, z: 250 }, color: "#ffffff" },
        { id: "sh_4", name: "Prat. Sapato 4", geometry: [980, 20, 480], position: { x: 0, y: 1450, z: 250 }, color: "#ffffff" },
        { id: "sr_door_L", name: "Porta Sap. Esq", is_door: true, geometry: [495, 2500, 20], position: { x: -250, y: 1250, z: 510 }, color: "#8b7d72", interactive: "hinged_door", hinge_side: "left" },
        { id: "sr_door_R", name: "Porta Sap. Dir", is_door: true, geometry: [495, 2500, 20], position: { x: 250, y: 1250, z: 510 }, color: "#8b7d72", interactive: "hinged_door", hinge_side: "right" }
      ]
    },
    // --- CAMA E PENTEADEIRA ---
    {
      id: "vanity_recon",
      name: "Penteadeira",
      position: { x: 3000, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      parts: [
        { id: "pt_base", name: "Móvel Penteadeira", geometry: [1800, 600, 500], position: { x: 0, y: 300, z: 250 }, color: "#8b7d72" },
        { id: "pt_top", name: "Tampo", geometry: [1800, 30, 500], position: { x: 0, y: 615, z: 250 }, color: "#8b7d72" },
        { id: "pt_mirror", name: "Espelho", geometry: [1700, 1000, 5], position: { x: 0, y: 1150, z: 10 }, color: "#c0c0c0", material_type: "mirror" },
        // Drawers
        { id: "pt_d1", name: "Gaveta 1", is_door: true, geometry: [550, 180, 480], position: { x: -600, y: 480, z: 510 }, color: "#8b7d72", interactive: "drawer", slide_axis: "z", slide_amount: 400 },
        { id: "pt_d2", name: "Gaveta 2", is_door: true, geometry: [550, 180, 480], position: { x: 600, y: 480, z: 510 }, color: "#8b7d72", interactive: "drawer", slide_axis: "z", slide_amount: 400 }
      ]
    }
  ],
  decorations: [
    { id: "rug", name: "Tapete", type: "rug", geometry: [3200, 10, 2400], position: { x: 2100, y: 5, z: 2600 }, color: "#d9d2cb" }
  ]
};
