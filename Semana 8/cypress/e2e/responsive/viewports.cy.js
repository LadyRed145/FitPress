import { viewports } from '../../support/matrix.js';
import { control, exactButton, nav, detail, complete, bounds, stableLayout, capture, start } from '../../support/flows.js';
describe('FitPress · navegador real y responsive', () => {
  for (const [label, [width, height]] of Object.entries(viewports)) {
    it(`09 · ${label} ${width}x${height}: cinco vistas, controles y transiciones`, () => {
      cy.viewport(width, height);
      start();
      capture(`${label}/01-inicio`);
      nav('catalog');
      control('workout-level').click();
      stableLayout();
      bounds('.fp-level-options');
      cy.get('.fp-level-options').contains('button', /^Todos$/).click();
      capture(`${label}/02-catalogo`);
      detail();
      cy.get('.fp-date-trigger').click();
      stableLayout();
      bounds('.fp-date-panel');
      exactButton('Cerrar calendario').click();
      capture(`${label}/03-detalle`);
      cy.intercept('POST', '/api/plan').as('register');
      control('add-workout').click();
      cy.wait('@register').its('response.statusCode').should('eq', 201);
      control('add-workout').should('be.disabled');
      nav('plan');
      cy.get('.fp-date-trigger').click();
      stableLayout();
      bounds('.fp-date-panel');
      exactButton('Cerrar calendario').click();
      bounds('.fp-week-days');
      capture(`${label}/04-plan`);
      complete('strength-total');
      nav('progress');
      capture(`${label}/05-progreso`);
      nav('home');
      cy.get('.fp-metric-grid--dashboard').should('contain.text', '45 min');
    });
  }
});
