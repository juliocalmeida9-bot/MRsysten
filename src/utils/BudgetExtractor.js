/**
 * BudgetExtractor Utility
 * Extrapolates material requirements and estimating costs from AI-generated 3D scene data.
 * Used for "Estágio 6: Orçamento" in the MRsysten workflow.
 */

export const extractBudget = (sceneData, priceList = {}) => {
  if (!sceneData || !sceneData.modules) return null;

  const budget = {
    mdf: {}, // Grouped by color/thickness
    hardware: {
      hinges: 0,
      slides: 0,
      handles: 0
    },
    totalArea: 0,
    estimatedCost: 0
  };

  const DEFAULT_PRICES = {
    mdf_m2: 120.00, // Preço médio m2 MDF design
    hinge_un: 15.00,
    slide_pair: 45.00,
    handle_un: 25.00,
    ...priceList
  };

  sceneData.modules.forEach(module => {
    module.parts?.forEach(part => {
      // 1. MDF Calc
      if (part.material_type === 'mdf') {
        const [w, h, d] = part.geometry;
        // Area of the largest face (m2)
        const area = (w * h) / 1000000;
        const color = part.color || '#white';
        
        if (!budget.mdf[color]) {
          budget.mdf[color] = { area: 0, cost: 0, parts_count: 0 };
        }
        
        budget.mdf[color].area += area;
        budget.mdf[color].parts_count += 1;
        budget.mdf[color].cost += area * DEFAULT_PRICES.mdf_m2;
        budget.totalArea += area;
      }

      // 2. Hardware Estimation based on interaction type
      if (part.interactive === 'hinged_door') {
        // Estimate 2 hinges for standard doors, more for tall ones
        const hingesNeeded = part.geometry[1] > 2000 ? 4 : 3;
        budget.hardware.hinges += hingesNeeded;
      }

      if (part.interactive === 'drawer') {
        budget.hardware.slides += 1; // 1 pair per drawer
      }

      if (part.is_handle) {
        budget.hardware.handles += 1;
      }

      // Explicit accessories
      part.accessories?.forEach(acc => {
        if (acc.name?.toLowerCase().includes('puxador') || acc.is_handle) {
          budget.hardware.handles += 1;
        }
      });
    });
  });

  // Calculate final costs
  const hardwareCost = 
    (budget.hardware.hinges * DEFAULT_PRICES.hinge_un) +
    (budget.hardware.slides * DEFAULT_PRICES.slide_pair) +
    (budget.hardware.handles * DEFAULT_PRICES.handle_un);

  const mdfCost = Object.values(budget.mdf).reduce((acc, curr) => acc + curr.cost, 0);

  budget.estimatedCost = mdfCost + hardwareCost;

  return budget;
};

/**
 * Generates a Cutting List (Lista de Corte) for Stage 3 production.
 */
export const generateCutList = (sceneData) => {
  const list = [];
  sceneData.modules?.forEach(mod => {
    mod.parts?.forEach(part => {
      if (part.material_type === 'mdf') {
        list.push({
          module: mod.name,
          part: part.name,
          width: part.geometry[0],
          height: part.geometry[1],
          depth: part.geometry[2],
          color: part.color,
          material: part.material_name || 'MDF 15mm'
        });
      }
    });
  });
  return list;
};
