// Contrato de evidencia compartido por Cypress y el verificador Node.
export const viewports = {
  pc: [1440, 900],
  tablet: [820, 1180],
  movil: [390, 844]
};
export const views = ['01-inicio', '02-catalogo', '03-detalle', '04-plan', '05-progreso'];
export const expectedScreens = Object.keys(viewports).flatMap(device => views.map(view => `${device}/${view}.png`));
