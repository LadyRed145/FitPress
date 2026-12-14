import { shiftDay, weekDays } from '../../../shared/dates.js';
import { control, saved, button, exactButton, openView, nav, detail, register, complete, start, today, tomorrow } from '../../support/flows.js';
describe('FitPress · flujos reales REST / GraphQL', () => {
  beforeEach(() => {
    start();
    nav('catalog');
  });
  it('01 · combina búsqueda, categoría y nivel; recupera el estado vacío', () => {
    control('workout-card').should('have.length', 12);
    exactButton('Cardio').click();
    control('workout-card').should('have.length', 3);
    control('workout-level').click();
    cy.get('.fp-level-options').contains('button', /^Principiante$/).click();
    control('workout-card').should('have.length', 1).and('contain.text', 'Running Boost');
    control('workout-search').type('inexistente');
    cy.contains('Sin coincidencias').should('be.visible');
    exactButton('Limpiar filtros').click();
    control('workout-card').should('have.length', 12);
    control('workout-search').type('fuerza total');
    control('workout-card').should('have.length', 1).and('contain.text', 'Fuerza Total');
  });
  it('02 · verifica GraphQL, ejercicios, pestañas, músculos y nutrición', () => {
    detail();
    cy.contains('h1', 'Fuerza Total').should('be.visible');
    cy.contains('Sentadillas goblet').should('be.visible');
    cy.get('.fp-nutrition').should('contain.text', 'Energía y recuperación muscular').and('contain.text', 'huevo, pollo o tofu');
    exactButton('Descripción').click();
    cy.contains('Trabaja todo tu cuerpo').should('be.visible');
    exactButton('Beneficios').click();
    cy.contains('Mejora la postura y la estabilidad').should('be.visible');
    exactButton('Músculos').click();
    cy.get('.fp-detail-grid').should('contain.text', 'Pecho');
    openView('catalog', () => button('Volver al catálogo').click());
  });
  it('11 · reutiliza detalle validado al volver desde el catálogo', () => {
    cy.intercept('POST', '/graphql').as('cachedDetail');
    openView('detail', () => control('detail-strength-total').click());
    cy.wait('@cachedDetail').its('response.statusCode').should('eq', 200);
    cy.contains('Sentadillas goblet').should('be.visible');
    openView('catalog', () => button('Volver al catálogo').click());
    openView('detail', () => control('detail-strength-total').click());
    cy.contains('Sentadillas goblet').should('be.visible');
    cy.get('@cachedDetail.all').should('have.length', 1);
  });
  it('03 · elige fecha, registra y comprueba sesión en el día correcto', () => {
    register('strength-total', tomorrow);
    nav('plan');
    cy.contains('Día libre').should('be.visible');
    control(`day-${tomorrow}`).click();
    cy.contains('h3', 'Fuerza Total').should('be.visible');
    control('complete-strength-total').should('not.be.checked');
    saved().should('have.length', 1);
  });
  it('04 · reprograma, completa, recarga, revierte y elimina', () => {
    register();
    nav('plan');
    cy.intercept('PATCH', '/api/plan/strength-total').as('reschedule');
    cy.get('.fp-date-trigger').click();
    control(`pick-date-${tomorrow}`).click();
    cy.wait('@reschedule').then(({
      request,
      response
    }) => {
      expect(request.body).to.deep.equal({
        completed: false,
        date: tomorrow
      });
      expect(response.statusCode).to.equal(200);
      expect(response.body.date).to.equal(tomorrow);
    });
    cy.contains('Día libre').should('be.visible');
    control(`day-${tomorrow}`).click();
    complete('strength-total');
    cy.reload();
    cy.wait('@catalog');
    nav('plan');
    control(`day-${tomorrow}`).click();
    control('complete-strength-total').should('be.checked');
    cy.intercept('PATCH', '/api/plan/strength-total').as('undo');
    control('complete-strength-total').uncheck();
    cy.wait('@undo').then(({
      request,
      response
    }) => {
      expect(request.body.completed).to.equal(false);
      expect(response.statusCode).to.equal(200);
    });
    control('complete-strength-total').should('not.be.checked').and('not.be.disabled');
    saved().should(items => expect(items[0]).to.include({
      completed: false,
      completedOn: null,
      date: tomorrow
    }));
    cy.intercept('DELETE', '/api/plan/strength-total').as('remove');
    exactButton('Eliminar').click();
    cy.wait('@remove').its('response.statusCode').should('eq', 200);
    control('plan-nav').should('contain.text', '(0)');
    saved().should('deep.equal', []);
  });
  it('05 · un rechazo de escritura no pierde el plan y permite reintentar', () => {
    register();
    nav('catalog');
    detail('hiit-express');
    saved().then(before => {
      cy.intercept({
        method: 'POST',
        url: '/api/plan',
        times: 1
      }, {
        statusCode: 503,
        body: {
          message: 'Fallo inducido para QA'
        }
      }).as('failure');
      control('add-workout').click();
      cy.wait('@failure').its('response.statusCode').should('eq', 503);
      cy.get('[role="alert"]').should('contain.text', 'Tu plan sigue intacto');
      saved().should('deep.equal', before);
      control('plan-nav').should('contain.text', '(1)');
      cy.intercept('POST', '/api/plan').as('retry');
      exactButton('Reintentar cambio').click();
      cy.wait('@retry').its('response.statusCode').should('eq', 201);
      control('plan-nav').should('contain.text', '(2)');
      saved().should('have.length', 2);
      cy.get('[role="alert"]').should('not.exist');
    });
  });
  it('06 · calcula 730 kcal, 75 minutos y dos sesiones sin inventar datos', () => {
    register();
    nav('catalog');
    register('hiit-express');
    nav('plan');
    complete('strength-total');
    complete('hiit-express');
    nav('progress');
    exactButton('7 días').click();
    cy.get('.fp-progress-metrics .fp-metric').should($values => {
      expect([...$values].map(el => el.textContent)).to.deep.equal(['730', '75 min', '2', '100%']);
    });
    cy.get('.fp-streak-panel').should('contain.text', '1 día');
    cy.get('.fp-distribution-row').should($rows => expect([...$rows].map(el => el.textContent)).to.deep.equal(['Fuerza50%', 'Cardio0%', 'Flexibilidad0%', 'HIIT50%']));
    cy.contains('summary', 'Ver datos del gráfico').click();
    cy.get('.fp-chart-data tbody tr').should('have.length', 7);
    cy.get('.fp-chart-data tbody td').should($cells => expect([...$cells].map(el => Number(el.textContent))).to.deep.equal([0, 0, 0, 0, 0, 0, 2]));
    exactButton('90 días').click();
    cy.get('.fp-chart-data tbody tr').should('have.length', 90);
  });
  it('07 · bloquea el registro duplicado incluso después de recargar', () => {
    register();
    cy.reload();
    cy.wait('@catalog');
    nav('catalog');
    detail();
    control('add-workout').should('be.disabled').and('contain.text', 'En tu plan');
    control('plan-nav').should('contain.text', '(1)');
    saved().should('have.length', 1);
  });
  it('08 · navegación de teclado, foco y Escape en ambos desplegables', () => {
    cy.get('main').should('have.focus');
    control('workout-search').focus();
    cy.press(Cypress.Keyboard.Keys.TAB);
    control('workout-level').should('have.focus');
    cy.press(Cypress.Keyboard.Keys.ENTER);
    cy.get('.fp-level-options').should('be.visible');
    cy.press(Cypress.Keyboard.Keys.TAB);
    cy.get('.fp-level-options').contains('button', /^Todos$/).should('have.focus');
    cy.press(Cypress.Keyboard.Keys.ESC);
    cy.get('.fp-level-options').should('not.exist');
    control('workout-level').should('have.focus');
    detail();
    cy.get('.fp-date-trigger').focus();
    cy.press(Cypress.Keyboard.Keys.ENTER);
    cy.get('.fp-date-panel').should('be.visible');
    cy.press(Cypress.Keyboard.Keys.ESC);
    cy.get('.fp-date-panel').should('not.exist');
    cy.get('.fp-date-trigger').should('have.focus');
  });
});
describe('FitPress · calendario entre períodos', () => {
  it('10 · cruza semanas y meses sin perder la fecha seleccionada', () => {
    start();
    nav('catalog');
    detail();
    cy.get('.fp-date-trigger').click();
    cy.get('[aria-label="Mes siguiente"]').click();
    control('pick-date-2027-01-15').should('be.visible').click();
    cy.intercept('POST', '/api/plan').as('future');
    control('add-workout').click();
    cy.wait('@future').then(({
      request,
      response
    }) => {
      expect(request.body.date).to.equal('2027-01-15');
      expect(response.statusCode).to.equal(201);
    });
    control('add-workout').should('be.disabled');
    nav('plan');
    const first = weekDays(today)[0];
    cy.get('[aria-label="Semana siguiente"]').click();
    control(`day-${shiftDay(first, 7)}`).should('exist');
    cy.get('[aria-label="Semana anterior"]').click();
    control(`day-${today}`).should('have.attr', 'aria-pressed', 'true');
    saved().should(items => expect(items[0].date).to.equal('2027-01-15'));
  });
});
